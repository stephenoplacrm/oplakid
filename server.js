'use strict';
/*
 * OplaKid: máy chủ web.
 * - Tài khoản phụ huynh: đăng ký, đăng nhập, đăng xuất, quên mật khẩu, đổi mật khẩu, xoá tài khoản.
 * - Lưu hồ sơ bé và tiến độ học theo từng tài khoản (SQLite).
 * - WebSocket /ws: ai đang online, phòng đua với bạn.
 */
const fs = require('fs');
const path = require('path');
const http = require('http');
const crypto = require('crypto');
const { promisify } = require('util');
const express = require('express');
const proxyaddr = require('proxy-addr');
const { WebSocketServer } = require('ws');
const Database = require('better-sqlite3');
const { RaceManager, cleanNick } = require('./races');
const { ChessManager } = require('./chessgames');

const scrypt = promisify(crypto.scrypt);

/* ---------------- Cấu hình ---------------- */
const PORT = Number(process.env.PORT) || 3000;
const APP_ORIGIN = (process.env.APP_ORIGIN || `http://localhost:${PORT}`).replace(/\/+$/, '');
const COOKIE_SECURE = process.env.COOKIE_SECURE ? process.env.COOKIE_SECURE === 'true' : APP_ORIGIN.startsWith('https://');
const DB_PATH = process.env.DATABASE_PATH || path.join(__dirname, 'data', 'be-go-phim.sqlite');
const SESSION_DAYS = 30;
const COOKIE = 'bgp_sid';
const MAX_DOC_BYTES = 250 * 1024;
const MAX_DOCS_PER_USER = 60;
const MAX_SOCKETS_PER_USER = 12;

/* ---------------- Cơ sở dữ liệu ---------------- */
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
db.exec(`
CREATE TABLE IF NOT EXISTS users(
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  pw TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  consent_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions(
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);
CREATE TABLE IF NOT EXISTS resets(
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS admin_log(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  admin_email TEXT NOT NULL,
  action TEXT NOT NULL,
  target_email TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS feedback(
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL DEFAULT 'other',
  rating INTEGER NOT NULL DEFAULT 0,
  message TEXT NOT NULL,
  contact_ok INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS feedback_time ON feedback(created_at);
CREATE TABLE IF NOT EXISTS docs(
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  data TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY(user_id, name)
);
`);
/* Hồ sơ công khai của bé (biệt danh, con vật, cấp độ ở các game, lần online gần nhất) để các bạn bấm vào xem. Mỗi bé một dòng; xoá khi ba mẹ xoá tài khoản hoặc sau 60 ngày không online. */
db.exec(`
CREATE TABLE IF NOT EXISTS kid_profiles(
  k TEXT PRIMARY KEY, hid TEXT NOT NULL, nick TEXT NOT NULL, av TEXT NOT NULL DEFAULT '',
  elo INTEGER NOT NULL DEFAULT 500, lv INTEGER NOT NULL DEFAULT 1, done INTEGER NOT NULL DEFAULT 0,
  cw INTEGER NOT NULL DEFAULT 0, cl INTEGER NOT NULL DEFAULT 0, cd INTEGER NOT NULL DEFAULT 0,
  qb INTEGER NOT NULL DEFAULT 0, xb INTEGER NOT NULL DEFAULT 0, seen INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS kid_profiles_seen ON kid_profiles(seen);
DELETE FROM kid_profiles WHERE seen < ${Date.now() - 60 * 864e5};
`);
/* Kết bạn giữa các bé: a gửi lời mời cho b (state 0), b đồng ý thì state 1. Xoá khi ba mẹ xoá tài khoản. */
db.exec(`
CREATE TABLE IF NOT EXISTS kid_friends(a TEXT NOT NULL, b TEXT NOT NULL, state INTEGER NOT NULL DEFAULT 0, at INTEGER NOT NULL, PRIMARY KEY(a, b));
CREATE INDEX IF NOT EXISTS kid_friends_b ON kid_friends(b);
DELETE FROM kid_friends WHERE a NOT IN (SELECT k FROM kid_profiles) OR b NOT IN (SELECT k FROM kid_profiles);
`);
/* Nhà bé xây trong game Xây nhà (dạng nén), để bạn bè vào thăm; và lượt thích của bạn bè. Xoá khi ba mẹ xoá tài khoản. */
db.exec(`
CREATE TABLE IF NOT EXISTS kid_houses(k TEXT PRIMARY KEY, rle TEXT NOT NULL, at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS kid_house_likes(k TEXT NOT NULL, liker TEXT NOT NULL, PRIMARY KEY(k, liker));
CREATE TABLE IF NOT EXISTS session_info(
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  ip TEXT NOT NULL,
  ua TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  seen_at INTEGER NOT NULL,
  seen_ip TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS session_info_user ON session_info(user_id, seen_at);
DELETE FROM kid_houses WHERE k NOT IN (SELECT k FROM kid_profiles);
DELETE FROM kid_house_likes WHERE k NOT IN (SELECT k FROM kid_profiles) OR liker NOT IN (SELECT k FROM kid_profiles);
`);

/* Thêm cột mới cho bảng users (có giá trị mặc định, không đổi hay xoá cột cũ) */
{
  const cols = db.prepare('PRAGMA table_info(users)').all().map(c => c.name);
  if (!cols.includes('disabled')) db.exec('ALTER TABLE users ADD COLUMN disabled INTEGER NOT NULL DEFAULT 0');
  if (!cols.includes('last_login')) db.exec('ALTER TABLE users ADD COLUMN last_login INTEGER NOT NULL DEFAULT 0');
}

const q = {
  userDisabled: db.prepare('SELECT disabled FROM users WHERE id = ?'),
  userByEmailOrId: db.prepare('SELECT id, email FROM users WHERE id = ?'),
  touchLogin: db.prepare('UPDATE users SET last_login = ? WHERE id = ?'),
  setDisabled: db.prepare('UPDATE users SET disabled = ? WHERE id = ?'),
  insertAdminLog: db.prepare('INSERT INTO admin_log(admin_email, action, target_email, created_at) VALUES(?, ?, ?, ?)'),
  listAdminLog: db.prepare('SELECT admin_email, action, target_email, created_at FROM admin_log ORDER BY id DESC LIMIT 20'),
  adminUsers: db.prepare(`SELECT u.id, u.email, u.created_at, u.last_login, u.disabled,
    (SELECT MAX(updated_at) FROM docs d WHERE d.user_id = u.id) AS last_active,
    (SELECT data FROM docs d WHERE d.user_id = u.id AND d.name = 'profiles') AS profiles,
    (SELECT COUNT(*) FROM feedback f WHERE f.user_id = u.id) AS fb
    FROM users u WHERE u.email LIKE ? ESCAPE '\\' ORDER BY u.created_at DESC LIMIT ? OFFSET ?`),
  adminUserCount: db.prepare("SELECT COUNT(*) AS n FROM users WHERE email LIKE ? ESCAPE '\\'"),
  userByEmail: db.prepare('SELECT * FROM users WHERE email = ?'),
  userById: db.prepare('SELECT id, email, created_at FROM users WHERE id = ?'),
  userPwById: db.prepare('SELECT pw FROM users WHERE id = ?'),
  insertUser: db.prepare('INSERT INTO users(id, email, pw, created_at, consent_at) VALUES(?, ?, ?, ?, ?)'),
  updatePw: db.prepare('UPDATE users SET pw = ? WHERE id = ?'),
  deleteUser: db.prepare('DELETE FROM users WHERE id = ?'),
  deleteHouses: db.prepare("DELETE FROM kid_houses WHERE k LIKE ? ESCAPE '\\'"),
  deleteHouseLikes: db.prepare("DELETE FROM kid_house_likes WHERE k LIKE ? ESCAPE '\\' OR liker LIKE ? ESCAPE '\\'"),
  deleteFriends: db.prepare("DELETE FROM kid_friends WHERE a LIKE ? ESCAPE '\\' OR b LIKE ? ESCAPE '\\'"),
  deleteKids: db.prepare("DELETE FROM kid_profiles WHERE k LIKE ? ESCAPE '\\'"),
  insertFeedback: db.prepare('INSERT INTO feedback(id, user_id, kind, rating, message, contact_ok, created_at) VALUES(?, ?, ?, ?, ?, ?, ?)'),
  listFeedback: db.prepare('SELECT f.id, f.kind, f.rating, f.message, f.contact_ok, f.created_at, u.email FROM feedback f JOIN users u ON u.id = f.user_id ORDER BY f.created_at DESC LIMIT 200'),
  deleteFeedback: db.prepare('DELETE FROM feedback WHERE id = ?'),
  insertSession: db.prepare('INSERT INTO sessions(token_hash, user_id, expires_at) VALUES(?, ?, ?)'),
  sessionUser: db.prepare('SELECT u.id, u.email FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ? AND u.disabled = 0'),
  deleteSession: db.prepare('DELETE FROM sessions WHERE token_hash = ?'),
  deleteUserSessions: db.prepare('DELETE FROM sessions WHERE user_id = ?'),
  deleteOtherSessions: db.prepare('DELETE FROM sessions WHERE user_id = ? AND token_hash <> ?'),
  purgeSessions: db.prepare('DELETE FROM sessions WHERE expires_at <= ?'),
  insertSessionInfo: db.prepare('INSERT OR REPLACE INTO session_info(token_hash, user_id, ip, ua, created_at, seen_at, seen_ip) VALUES(?, ?, ?, ?, ?, ?, ?)'),
  touchSessionInfo: db.prepare('UPDATE session_info SET seen_at = ?, seen_ip = ? WHERE token_hash = ? AND (seen_at < ? OR seen_ip <> ?)'),
  purgeSessionInfo: db.prepare('DELETE FROM session_info WHERE seen_at < ?'),
  userSessionInfo: db.prepare(`SELECT i.ip, i.ua, i.created_at, i.seen_at, i.seen_ip, (s.token_hash IS NOT NULL AND s.expires_at > ?) AS active
    FROM session_info i LEFT JOIN sessions s ON s.token_hash = i.token_hash WHERE i.user_id = ? ORDER BY i.seen_at DESC LIMIT 50`),
  insertReset: db.prepare('INSERT INTO resets(token_hash, user_id, expires_at) VALUES(?, ?, ?)'),
  resetUser: db.prepare('SELECT user_id FROM resets WHERE token_hash = ? AND expires_at > ?'),
  deleteResets: db.prepare('DELETE FROM resets WHERE user_id = ?'),
  purgeResets: db.prepare('DELETE FROM resets WHERE expires_at <= ?'),
  getDoc: db.prepare('SELECT data, updated_at FROM docs WHERE user_id = ? AND name = ?'),
  countDocs: db.prepare('SELECT COUNT(*) AS n FROM docs WHERE user_id = ?'),
  upsertDoc: db.prepare(`INSERT INTO docs(user_id, name, data, updated_at) VALUES(?, ?, ?, ?)
    ON CONFLICT(user_id, name) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at`),
  deleteDoc: db.prepare('DELETE FROM docs WHERE user_id = ? AND name = ?')
};

/* ---------------- Tiện ích bảo mật ---------------- */
const sha256 = s => crypto.createHash('sha256').update(s).digest('hex');
const newToken = () => crypto.randomBytes(32).toString('base64url');
const SCRYPT = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

async function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  const hash = await scrypt(pw, salt, 64, SCRYPT);
  return ['scrypt', SCRYPT.N, SCRYPT.r, SCRYPT.p, salt.toString('base64'), hash.toString('base64')].join('$');
}
async function verifyPassword(pw, stored) {
  const parts = String(stored).split('$');
  if (parts.length !== 6 || parts[0] !== 'scrypt') return false;
  const [, N, r, p, salt, hash] = parts;
  const expected = Buffer.from(hash, 'base64');
  const got = await scrypt(pw, Buffer.from(salt, 'base64'), expected.length, { N: +N, r: +r, p: +p, maxmem: SCRYPT.maxmem });
  return crypto.timingSafeEqual(expected, got);
}
let DUMMY_HASH = null;
hashPassword(crypto.randomBytes(12).toString('hex')).then(h => { DUMMY_HASH = h; });

function parseCookies(header) {
  const out = {};
  String(header || '').split(';').forEach(part => {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  });
  return out;
}
function userFromRequest(req) {
  const token = parseCookies(req.headers.cookie)[COOKIE];
  if (!token || token.length > 100) return null;
  const row = q.sessionUser.get(sha256(token), Date.now());
  return row ? { id: row.id, email: row.email, tokenHash: sha256(token) } : null;
}
/* Lịch sử đăng nhập: mỗi phiên lưu IP, trình duyệt, lúc đăng nhập và lúc online gần nhất; KHÔNG lưu mã cookie (chỉ khoá theo bản băm như bảng sessions). Tự xoá sau 90 ngày. */
const SESSION_INFO_DAYS = 90;
const clientIp = req => String((process.env.RENDER && req.headers['cf-connecting-ip']) || proxyaddr(req, app.get('trust proxy fn')) || 'unknown').replace(/^::ffff:/, '').slice(0, 64);
const clientUa = req => String(req.headers['user-agent'] || '').slice(0, 300);
function touchSession(tokenHash, ipAddr) {
  const now = Date.now();
  q.touchSessionInfo.run(now, ipAddr, tokenHash, now - 300_000, ipAddr);
}
function startSession(res, userId, req) {
  const token = newToken();
  const expires = Date.now() + SESSION_DAYS * 864e5;
  q.insertSession.run(sha256(token), userId, expires);
  if (req) { const now = Date.now(), a = clientIp(req); q.insertSessionInfo.run(sha256(token), userId, a, clientUa(req), now, now, a); }
  q.touchLogin.run(Date.now(), userId);
  res.setHeader('Set-Cookie', `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}${COOKIE_SECURE ? '; Secure' : ''}`);
}
function clearCookie(res) {
  res.setHeader('Set-Cookie', `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${COOKIE_SECURE ? '; Secure' : ''}`);
}

/* Giới hạn số lần thử (chống dò mật khẩu) */
const buckets = new Map();
function rateLimited(key, max, windowMs) {
  const now = Date.now();
  let b = buckets.get(key);
  if (!b || b.reset <= now) { b = { n: 0, reset: now + windowMs }; buckets.set(key, b); }
  b.n += 1;
  return b.n > max;
}
setInterval(() => { const now = Date.now(); for (const [k, b] of buckets) if (b.reset <= now) buckets.delete(k); }, 60_000).unref();
setInterval(() => { const now = Date.now(); q.purgeSessions.run(now); q.purgeResets.run(now); q.purgeSessionInfo.run(now - SESSION_INFO_DAYS * 864e5); }, 3_600_000).unref();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const normEmail = e => String(e || '').trim().toLowerCase();
const validEmail = e => e.length <= 254 && EMAIL_RE.test(e);
const validPassword = p => typeof p === 'string' && p.length >= 1 && p.length <= 128;

/* ---------------- Gửi email ---------------- */
let mailer = null;
if (process.env.SMTP_URL) {
  try { mailer = require('nodemailer').createTransport(process.env.SMTP_URL); }
  catch (e) { console.error('Không khởi tạo được SMTP:', e.message); }
}
async function sendResetEmail(to, link) {
  if (!mailer) {
    console.log(`[quên mật khẩu] Chưa cấu hình SMTP_URL. Link đặt lại cho ${to}: ${link}`);
    return;
  }
  await mailer.sendMail({
    from: process.env.MAIL_FROM || 'OplaKid <no-reply@localhost>',
    to,
    subject: 'Đặt lại mật khẩu OplaKid',
    text: `Chào bạn,\n\nBấm vào link dưới đây để đặt mật khẩu mới (link có hiệu lực trong 1 giờ):\n${link}\n\nNếu bạn không yêu cầu, hãy bỏ qua email này.\n\nOplaKid`
  });
}

/* ---------------- Ứng dụng web ---------------- */
const app = express();
app.disable('x-powered-by');
const TP = process.env.TRUST_PROXY;
app.set('trust proxy', !TP ? 'loopback' : /^\d+$/.test(TP) ? Number(TP) : TP === 'true' ? true : TP);

const wsOrigin = APP_ORIGIN.replace(/^http/, 'ws');
app.use((req, res, next) => {
  res.setHeader('Content-Security-Policy', [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data:",
    `connect-src 'self' ${wsOrigin}`,
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'"
  ].join('; '));
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'same-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  if (COOKIE_SECURE) res.setHeader('Strict-Transport-Security', 'max-age=31536000');
  next();
});

/* Chống CSRF: yêu cầu thay đổi dữ liệu phải đến từ chính trang web */
function sameOrigin(req) {
  const origin = req.headers.origin;
  if (origin) return origin === APP_ORIGIN;
  const site = req.headers['sec-fetch-site'];
  return !site || site === 'same-origin' || site === 'none';
}
/* Thước đo hiệu năng cho trang quản trị: thời gian xử lý /api/* gần nhất, số lỗi 5xx, độ trễ vòng lặp sự kiện */
const { monitorEventLoopDelay } = require('perf_hooks');
const eld = monitorEventLoopDelay({ resolution: 20 }); eld.enable();
const METRICS = { reqs: 0, err5xx: 0, dur: [] };
app.use('/api', (req, res, next) => {
  const t0 = process.hrtime.bigint();
  res.on('finish', () => {
    METRICS.reqs++; if (res.statusCode >= 500) METRICS.err5xx++;
    METRICS.dur.push(Number(process.hrtime.bigint() - t0) / 1e6); if (METRICS.dur.length > 1000) METRICS.dur.shift();
  });
  next();
});
app.use('/api', (req, res, next) => {
  if (req.method !== 'GET' && !sameOrigin(req)) return res.status(403).json({ error: 'Yêu cầu không hợp lệ.' });
  next();
});
app.use('/api', express.json({ limit: '300kb' }));

function requireUser(req, res, next) {
  const u = userFromRequest(req);
  if (!u) return res.status(401).json({ error: 'Bạn cần đăng nhập.' });
  req.user = u;
  touchSession(u.tokenHash, clientIp(req));
  next();
}
const ip = req => req.ip || 'unknown';
const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const ADMIN_EMAILS = new Set((process.env.ADMIN_EMAILS || '').split(',').map(normEmail).filter(Boolean));
const isAdmin = u => !!u && ADMIN_EMAILS.has(u.email);
const publicUser = u => ({ id: u.id, email: u.email, admin: isAdmin(u) });

app.get('/api/auth/me', (req, res) => {
  const u = userFromRequest(req);
  if (!u) return res.status(401).json({ error: 'Chưa đăng nhập.' });
  touchSession(u.tokenHash, clientIp(req));
  res.json({ user: publicUser(u) });
});

app.post('/api/auth/register', wrap(async (req, res) => {
  const email = normEmail(req.body.email);
  const { password, consent } = req.body;
  if (rateLimited('reg:' + ip(req), 10, 3_600_000)) return res.status(429).json({ error: 'Bạn thử quá nhiều lần. Đợi một lát rồi thử lại.' });
  if (!validEmail(email)) return res.status(400).json({ error: 'Email chưa đúng định dạng.' });
  if (!validPassword(password)) return res.status(400).json({ error: 'Hãy nhập mật khẩu (tối đa 128 ký tự).' });
  if (consent !== true) return res.status(400).json({ error: 'Bạn cần xác nhận là ba mẹ hoặc người giám hộ và đồng ý với chính sách quyền riêng tư.' });
  if (q.userByEmail.get(email)) return res.status(409).json({ error: 'Email này đã có tài khoản. Bạn hãy đăng nhập, hoặc dùng “Quên mật khẩu”.' });
  const id = crypto.randomUUID();
  const now = Date.now();
  q.insertUser.run(id, email, await hashPassword(password), now, now);
  startSession(res, id, req);
  res.status(201).json({ user: publicUser({ id, email }) });
}));

app.post('/api/auth/login', wrap(async (req, res) => {
  const email = normEmail(req.body.email);
  const password = String(req.body.password || '');
  if (rateLimited('login:' + ip(req), 30, 900_000) || rateLimited('login:' + email, 10, 900_000)) {
    return res.status(429).json({ error: 'Bạn thử quá nhiều lần. Đợi 15 phút rồi thử lại.' });
  }
  const row = q.userByEmail.get(email);
  const ok = row ? await verifyPassword(password, row.pw) : (DUMMY_HASH && await verifyPassword(password, DUMMY_HASH), false);
  if (!ok) return res.status(401).json({ error: 'Email hoặc mật khẩu chưa đúng.' });
  if (row.disabled) return res.status(403).json({ error: 'Tài khoản này đang bị khoá. Ba mẹ hãy liên hệ OplaKid nhé.' });
  startSession(res, row.id, req);
  res.json({ user: publicUser(row) });
}));

/* ---------------- Đăng nhập bằng Google (chuyển hướng phía máy chủ, không cần script ngoài) ---------------- */
const GOOGLE_ID = process.env.GOOGLE_CLIENT_ID || '';
const GOOGLE_SECRET = process.env.GOOGLE_CLIENT_SECRET || '';
const GOOGLE_ON = !!(GOOGLE_ID && GOOGLE_SECRET);
const GOOGLE_CB = APP_ORIGIN + '/auth/google/callback';
const OAUTH_COOKIE = 'bgp_oauth';
const authFail = (res, code) => { res.setHeader('Set-Cookie', `${OAUTH_COOKIE}=; Path=/auth; HttpOnly; SameSite=Lax; Max-Age=0${COOKIE_SECURE ? '; Secure' : ''}`); res.redirect('/?auth_err=' + code); };

app.get('/api/auth/providers', (req, res) => res.json({ google: GOOGLE_ON }));

app.get('/auth/google/start', (req, res) => {
  if (!GOOGLE_ON) return authFail(res, 'off');
  if (rateLimited('gstart:' + ip(req), 30, 900_000)) return authFail(res, 'many');
  const register = req.query.mode === 'register';
  if (register && req.query.consent !== '1') return authFail(res, 'consent');
  const state = newToken();
  res.setHeader('Set-Cookie', `${OAUTH_COOKIE}=${state}.${register ? 'r' : 'l'}; Path=/auth; HttpOnly; SameSite=Lax; Max-Age=600${COOKIE_SECURE ? '; Secure' : ''}`);
  const qs = new URLSearchParams({ client_id: GOOGLE_ID, redirect_uri: GOOGLE_CB, response_type: 'code', scope: 'openid email', state, prompt: 'select_account' });
  res.redirect('https://accounts.google.com/o/oauth2/v2/auth?' + qs);
});

app.get('/auth/google/callback', wrap(async (req, res) => {
  if (!GOOGLE_ON) return authFail(res, 'off');
  const [state, mode] = String(parseCookies(req.headers.cookie)[OAUTH_COOKIE] || '').split('.');
  if (!state || req.query.state !== state || typeof req.query.code !== 'string') return authFail(res, 'google');
  let email;
  try {
    const tr = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ code: req.query.code, client_id: GOOGLE_ID, client_secret: GOOGLE_SECRET, redirect_uri: GOOGLE_CB, grant_type: 'authorization_code' }),
      signal: AbortSignal.timeout(10_000)
    });
    const tok = await tr.json();
    if (!tr.ok || !tok.access_token) throw new Error('token');
    const ur = await fetch('https://openidconnect.googleapis.com/v1/userinfo', { headers: { Authorization: 'Bearer ' + tok.access_token }, signal: AbortSignal.timeout(10_000) });
    const info = await ur.json();
    if (!ur.ok || info.email_verified !== true) throw new Error('email');
    email = normEmail(info.email);
    if (!validEmail(email)) throw new Error('email');
  } catch (e) { console.error('Đăng nhập Google thất bại:', e.message); return authFail(res, 'google'); }
  let row = q.userByEmail.get(email);
  if (!row) {
    if (mode !== 'r') return authFail(res, 'nouser'); // chưa có tài khoản: phải đăng ký (có tick đồng ý) trước
    const id = crypto.randomUUID(), now = Date.now();
    q.insertUser.run(id, email, await hashPassword(crypto.randomBytes(24).toString('hex')), now, now); // mật khẩu ngẫu nhiên, đăng nhập bằng Google hoặc “Quên mật khẩu”
    row = { id };
  }
  if (row.disabled) return authFail(res, 'locked');
  startSession(res, row.id, req);
  res.append('Set-Cookie', `${OAUTH_COOKIE}=; Path=/auth; HttpOnly; SameSite=Lax; Max-Age=0${COOKIE_SECURE ? '; Secure' : ''}`);
  res.redirect('/');
}));

app.post('/api/auth/logout', (req, res) => {
  const u = userFromRequest(req);
  if (u) q.deleteSession.run(u.tokenHash);
  clearCookie(res);
  res.json({ ok: true });
});

app.post('/api/auth/forgot', wrap(async (req, res) => {
  const email = normEmail(req.body.email);
  if (rateLimited('forgot:' + ip(req), 10, 3_600_000) || rateLimited('forgot:' + email, 3, 3_600_000)) {
    return res.status(429).json({ error: 'Bạn yêu cầu quá nhiều lần. Đợi một lát rồi thử lại.' });
  }
  const row = validEmail(email) ? q.userByEmail.get(email) : null;
  if (row) {
    const token = newToken();
    q.insertReset.run(sha256(token), row.id, Date.now() + 3_600_000);
    try { await sendResetEmail(row.email, `${APP_ORIGIN}/?reset=${token}`); }
    catch (e) { console.error('Gửi email thất bại:', e.message); }
  }
  res.json({ ok: true });
}));

app.post('/api/auth/reset', wrap(async (req, res) => {
  const token = String(req.body.token || '');
  const { password } = req.body;
  if (rateLimited('reset:' + ip(req), 20, 3_600_000)) return res.status(429).json({ error: 'Bạn thử quá nhiều lần.' });
  if (!validPassword(password)) return res.status(400).json({ error: 'Hãy nhập mật khẩu (tối đa 128 ký tự).' });
  const row = token ? q.resetUser.get(sha256(token), Date.now()) : null;
  if (!row) return res.status(400).json({ error: 'Link đặt lại đã hết hạn hoặc đã dùng rồi. Bạn hãy yêu cầu link mới.' });
  if (q.userDisabled.get(row.user_id)?.disabled) return res.status(403).json({ error: 'Tài khoản này đang bị khoá. Ba mẹ hãy liên hệ OplaKid nhé.' });
  q.updatePw.run(await hashPassword(password), row.user_id);
  q.deleteResets.run(row.user_id);
  q.deleteUserSessions.run(row.user_id);
  startSession(res, row.user_id, req);
  const u = q.userById.get(row.user_id);
  res.json({ user: publicUser(u) });
}));

app.post('/api/auth/password', requireUser, wrap(async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  if (rateLimited('pw:' + req.user.id, 10, 900_000)) return res.status(429).json({ error: 'Bạn thử quá nhiều lần.' });
  if (!validPassword(newPassword)) return res.status(400).json({ error: 'Hãy nhập mật khẩu mới (tối đa 128 ký tự).' });
  const row = q.userPwById.get(req.user.id);
  if (!row || !(await verifyPassword(String(oldPassword || ''), row.pw))) return res.status(401).json({ error: 'Mật khẩu hiện tại chưa đúng.' });
  q.updatePw.run(await hashPassword(newPassword), req.user.id);
  q.deleteOtherSessions.run(req.user.id, req.user.tokenHash);
  res.json({ ok: true });
}));

app.post('/api/account/delete', requireUser, wrap(async (req, res) => {
  if (rateLimited('del:' + req.user.id, 5, 900_000)) return res.status(429).json({ error: 'Bạn thử quá nhiều lần.' });
  const row = q.userPwById.get(req.user.id);
  if (!row || !(await verifyPassword(String(req.body.password || ''), row.pw))) return res.status(401).json({ error: 'Mật khẩu chưa đúng.' });
  q.deleteHouseLikes.run(req.user.id + ':%', req.user.id + ':%');
  q.deleteHouses.run(req.user.id + ':%');
  q.deleteFriends.run(req.user.id + ':%', req.user.id + ':%');
  q.deleteKids.run(req.user.id + ':%');
  q.deleteUser.run(req.user.id);
  disconnectUser(req.user.id);
  clearCookie(res);
  res.json({ ok: true });
}));

/* Góp ý và đóng góp cải tiến: chỉ ba mẹ (tài khoản đã đăng nhập) được gửi; chỉ quản trị viên (ADMIN_EMAILS) được xem.
 * Không hiển thị cho các bé hay người dùng khác. Email chỉ lộ cho quản trị viên khi ba mẹ tick đồng ý liên hệ. */
const FB_KINDS = new Set(['idea', 'bug', 'praise', 'other']);
const FB_KIND_NAME = { idea: 'Ý tưởng cải tiến', bug: 'Báo lỗi', praise: 'Điều em thích', other: 'Khác' };
const FB_CLEAN = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g;
app.post('/api/feedback', requireUser, wrap(async (req, res) => {
  if (rateLimited('fb:' + req.user.id, 5, 3_600_000) || rateLimited('fbip:' + ip(req), 20, 3_600_000)) {
    return res.status(429).json({ error: 'Ba mẹ gửi nhiều quá. Đợi một lát rồi gửi tiếp nhé.' });
  }
  const b = req.body || {};
  const kind = FB_KINDS.has(b.kind) ? b.kind : 'other';
  const rating = Number.isInteger(b.rating) && b.rating >= 0 && b.rating <= 5 ? b.rating : 0;
  const message = typeof b.message === 'string' ? b.message.replace(FB_CLEAN, '').trim().slice(0, 1000) : '';
  if (message.length < 5) return res.status(400).json({ error: 'Ba mẹ viết thêm một chút nhé (ít nhất 5 chữ).' });
  const contact = b.contact === true ? 1 : 0;
  q.insertFeedback.run(crypto.randomUUID(), req.user.id, kind, rating, message, contact, Date.now());
  if (mailer && process.env.FEEDBACK_EMAIL) {
    mailer.sendMail({
      from: process.env.MAIL_FROM || 'OplaKid <no-reply@localhost>', to: process.env.FEEDBACK_EMAIL,
      subject: '[OplaKid] Góp ý mới: ' + FB_KIND_NAME[kind],
      text: `Loại: ${FB_KIND_NAME[kind]}\nĐánh giá: ${rating ? rating + '/5' : 'không chấm'}\nLiên hệ lại: ${contact ? req.user.email : 'ba mẹ không đồng ý'}\n\n${message}`
    }).catch(e => console.error('Gửi email góp ý thất bại:', e.message));
  }
  res.status(201).json({ ok: true });
}));
app.get('/api/feedback', requireUser, (req, res) => {
  if (!isAdmin(req.user)) return res.status(403).json({ error: 'Chỉ quản trị viên được xem.' });
  res.json({ items: q.listFeedback.all().map(r => ({ id: r.id, kind: r.kind, rating: r.rating, message: r.message, createdAt: r.created_at, email: r.contact_ok ? r.email : null })) });
});
app.delete('/api/feedback/:id', requireUser, (req, res) => {
  if (!isAdmin(req.user)) return res.status(403).json({ error: 'Chỉ quản trị viên được xoá.' });
  q.deleteFeedback.run(String(req.params.id).slice(0, 64));
  res.json({ ok: true });
});

/* Kho dữ liệu riêng của từng tài khoản: danh sách hồ sơ bé và tiến độ từng bé */
const DOC_RE = /^(profiles|p-[a-z0-9]{4,32})$/;
app.get('/api/docs/:name', requireUser, (req, res) => {
  if (!DOC_RE.test(req.params.name)) return res.status(400).json({ error: 'Tên không hợp lệ.' });
  const row = q.getDoc.get(req.user.id, req.params.name);
  if (!row) return res.json({ exists: false });
  res.json({ exists: true, data: { json: row.data, updatedAt: row.updated_at } });
});
app.put('/api/docs/:name', requireUser, (req, res) => {
  const name = req.params.name;
  if (!DOC_RE.test(name)) return res.status(400).json({ error: 'Tên không hợp lệ.' });
  const { json, updatedAt } = req.body || {};
  if (typeof json !== 'string' || Buffer.byteLength(json) > MAX_DOC_BYTES) return res.status(413).json({ error: 'Dữ liệu quá lớn.' });
  try { JSON.parse(json); } catch { return res.status(400).json({ error: 'Dữ liệu không hợp lệ.' }); }
  if (!q.getDoc.get(req.user.id, name) && q.countDocs.get(req.user.id).n >= MAX_DOCS_PER_USER) {
    return res.status(409).json({ error: 'Tài khoản đã có quá nhiều hồ sơ.' });
  }
  q.upsertDoc.run(req.user.id, name, json, Number.isFinite(updatedAt) ? Math.floor(updatedAt) : Date.now());
  res.json({ ok: true });
});
app.delete('/api/docs/:name', requireUser, (req, res) => {
  if (!DOC_RE.test(req.params.name) || req.params.name === 'profiles') return res.status(400).json({ error: 'Tên không hợp lệ.' });
  q.deleteDoc.run(req.user.id, req.params.name);
  res.json({ ok: true });
});

/* ---------------- Trang quản trị (chỉ email trong ADMIN_EMAILS) ---------------- */
const requireAdmin = (req, res, next) => isAdmin(req.user) ? next() : res.status(403).json({ error: 'Chỉ quản trị viên được dùng.' });
const adminOnly = [requireUser, requireAdmin];
const dayKey = t => new Date(t).toISOString().slice(0, 10);
const pct = (arr, p) => { if (!arr.length) return 0; const a = arr.slice().sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.floor(a.length * p))]; };
const countProfiles = data => { try { const l = JSON.parse(data).list; return Array.isArray(l) ? l.length : 0; } catch { return 0; } };

app.get('/api/admin/stats', adminOnly, (req, res) => {
  const now = Date.now(), DAY = 864e5, n = (sql, ...a) => db.prepare(sql).get(...a).n;
  const signupRows = db.prepare('SELECT created_at FROM users WHERE created_at >= ?').all(now - 14 * DAY);
  const signups = []; for (let i = 13; i >= 0; i--) signups.push({ day: dayKey(now - i * DAY), n: 0 });
  signupRows.forEach(r => { const d = signups.find(x => x.day === dayKey(r.created_at)); if (d) d.n++; });
  let kids = 0; for (const r of db.prepare("SELECT data FROM docs WHERE name = 'profiles' LIMIT 20000").all()) kids += countProfiles(r.data);
  const online = new Set(); for (const p of peers.values()) online.add(p.userId);
  let dbBytes = 0; for (const f of [DB_PATH, DB_PATH + '-wal']) { try { dbBytes += fs.statSync(f).size; } catch {} }
  const mem = process.memoryUsage();
  res.json({
    users: {
      total: n('SELECT COUNT(*) AS n FROM users'), new24h: n('SELECT COUNT(*) AS n FROM users WHERE created_at >= ?', now - DAY),
      new7d: n('SELECT COUNT(*) AS n FROM users WHERE created_at >= ?', now - 7 * DAY), new30d: n('SELECT COUNT(*) AS n FROM users WHERE created_at >= ?', now - 30 * DAY),
      disabled: n('SELECT COUNT(*) AS n FROM users WHERE disabled = 1'),
      active24h: n('SELECT COUNT(DISTINCT user_id) AS n FROM docs WHERE updated_at >= ?', now - DAY),
      active7d: n('SELECT COUNT(DISTINCT user_id) AS n FROM docs WHERE updated_at >= ?', now - 7 * DAY),
      login7d: n('SELECT COUNT(*) AS n FROM users WHERE last_login >= ?', now - 7 * DAY), kids
    },
    online: { users: online.size, sockets: peers.size, races: races.races.size },
    feedback: { total: n('SELECT COUNT(*) AS n FROM feedback'), new7d: n('SELECT COUNT(*) AS n FROM feedback WHERE created_at >= ?', now - 7 * DAY) },
    signups,
    server: {
      uptimeSec: Math.round(process.uptime()), node: process.version, rssMB: Math.round(mem.rss / 1048576), heapMB: Math.round(mem.heapUsed / 1048576), dbMB: Math.round(dbBytes / 1048576 * 10) / 10,
      reqs: METRICS.reqs, err5xx: METRICS.err5xx, avgMs: Math.round(METRICS.dur.reduce((a, b) => a + b, 0) / Math.max(1, METRICS.dur.length) * 10) / 10,
      p95Ms: Math.round(pct(METRICS.dur, .95) * 10) / 10, maxMs: Math.round(Math.max(0, ...METRICS.dur) * 10) / 10, loopP99Ms: Math.round(eld.percentile(99) / 1e5) / 10
    },
    log: q.listAdminLog.all().map(r => ({ admin: r.admin_email, action: r.action, target: r.target_email, at: r.created_at }))
  });
});

app.get('/api/admin/users', adminOnly, (req, res) => {
  const term = String(req.query.q || '').trim().toLowerCase().slice(0, 100).replace(/[\\%_]/g, c => '\\' + c);
  const size = 25, page = Math.max(0, Math.min(10000, parseInt(req.query.page, 10) || 0)), like = '%' + term + '%';
  const rows = q.adminUsers.all(like, size, page * size);
  res.json({
    total: q.adminUserCount.get(like).n, page, size,
    items: rows.map(r => ({ id: r.id, email: r.email, createdAt: r.created_at, lastLogin: r.last_login || null, lastActive: r.last_active || null,
      disabled: !!r.disabled, kids: r.profiles ? countProfiles(r.profiles) : 0, feedback: r.fb, admin: ADMIN_EMAILS.has(r.email) }))
  });
});

function adminTarget(req, res) {
  const t = q.userByEmailOrId.get(String(req.params.id).slice(0, 64));
  if (!t) { res.status(404).json({ error: 'Không tìm thấy tài khoản.' }); return null; }
  if (t.id === req.user.id) { res.status(400).json({ error: 'Không thao tác trên chính tài khoản đang đăng nhập.' }); return null; }
  if (ADMIN_EMAILS.has(t.email)) { res.status(400).json({ error: 'Không thao tác trên tài khoản quản trị khác.' }); return null; }
  return t;
}
const adminLog = (req, action, target) => q.insertAdminLog.run(req.user.email, action, target.email, Date.now());

app.post('/api/admin/users/:id/disable', adminOnly, (req, res) => {
  const t = adminTarget(req, res); if (!t) return;
  const off = req.body && req.body.disabled === true;
  q.setDisabled.run(off ? 1 : 0, t.id);
  if (off) { q.deleteUserSessions.run(t.id); disconnectUser(t.id); }
  adminLog(req, off ? 'khoá tài khoản' : 'mở khoá tài khoản', t);
  res.json({ ok: true, disabled: off });
});
app.post('/api/admin/users/:id/logout', adminOnly, (req, res) => {
  const t = adminTarget(req, res); if (!t) return;
  q.deleteUserSessions.run(t.id); disconnectUser(t.id);
  adminLog(req, 'đăng xuất mọi thiết bị', t);
  res.json({ ok: true });
});
app.get('/api/admin/users/:id/sessions', adminOnly, (req, res) => {
  const t = adminTarget(req, res); if (!t) return;
  adminLog(req, 'xem IP và thiết bị đăng nhập', t);
  res.json({ days: SESSION_INFO_DAYS, items: q.userSessionInfo.all(Date.now(), t.id).map(r => ({ ip: r.ip, lastIp: r.seen_ip, ua: r.ua, createdAt: r.created_at, seenAt: r.seen_at, active: !!r.active })) });
});
app.post('/api/admin/users/:id/reset-link', adminOnly, (req, res) => {
  const t = adminTarget(req, res); if (!t) return;
  if (rateLimited('adminreset:' + req.user.id, 30, 3_600_000)) return res.status(429).json({ error: 'Tạo quá nhiều link.' });
  const token = newToken();
  q.insertReset.run(sha256(token), t.id, Date.now() + 3_600_000);
  adminLog(req, 'tạo link đặt lại mật khẩu', t);
  res.json({ link: `${APP_ORIGIN}/?reset=${token}`, expiresInMin: 60 });
});
app.delete('/api/admin/users/:id', adminOnly, (req, res) => {
  const t = adminTarget(req, res); if (!t) return;
  if (!req.body || normEmail(req.body.confirm) !== t.email) return res.status(400).json({ error: 'Email xác nhận chưa đúng.' });
  adminLog(req, 'xoá tài khoản', t);
  q.deleteUser.run(t.id); disconnectUser(t.id);
  res.json({ ok: true });
});

app.get('/.well-known/security.txt', (req, res) => {
  res.type('text/plain; charset=utf-8').send(
    `Contact: mailto:namnguyen.opla@gmail.com\nExpires: 2027-11-03T00:00:00.000Z\nPreferred-Languages: vi, en\nCanonical: ${APP_ORIGIN}/.well-known/security.txt\nPolicy: ${APP_ORIGIN}/privacy\n`);
});
app.use('/api', (req, res) => res.status(404).json({ error: 'Không tìm thấy.' }));
app.use('/vendor/three.min.js', (req, res) => {
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.sendFile(require.resolve('three/build/three.min.js'));
});
/* Trang, mã JS và CSS luôn hỏi lại máy chủ (có ETag nên chỉ tải lại khi đã đổi), để bé không bị kẹt bản cũ sau khi cập nhật; ảnh và phông giữ trong bộ nhớ đệm 1 giờ. */
app.use(express.static(path.join(__dirname, 'public'), {
  extensions: ['html'], maxAge: '1h',
  setHeaders: (res, p) => { if (/\.(js|css|html)$/.test(p)) res.setHeader('Cache-Control', 'no-cache'); }
}));
app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);
  res.status(err.status === 400 || err.type === 'entity.parse.failed' ? 400 : 500).json({ error: 'Có lỗi xảy ra, bạn thử lại nhé.' });
});

/* ---------------- WebSocket: ai đang online và phòng đua ---------------- */
const server = http.createServer(app);
const wss = new WebSocketServer({ noServer: true, maxPayload: 64 * 1024 });
const peers = new Map(); // peerId -> { ws, userId, presence, updatedAt, tokens, last }

server.on('upgrade', (req, socket, head) => {
  const url = new URL(req.url, APP_ORIGIN);
  if (url.pathname !== '/ws' || req.headers.origin !== APP_ORIGIN) { socket.write('HTTP/1.1 403 Forbidden\r\n\r\n'); socket.destroy(); return; }
  const user = userFromRequest(req);
  if (!user) { socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n'); socket.destroy(); return; }
  let count = 0;
  for (const p of peers.values()) if (p.userId === user.id) count++;
  if (count >= MAX_SOCKETS_PER_USER) { socket.write('HTTP/1.1 429 Too Many Requests\r\n\r\n'); socket.destroy(); return; }
  const ipAddr = clientIp(req);
  touchSession(user.tokenHash, ipAddr);
  wss.handleUpgrade(req, socket, head, ws => { ws.user = user; ws.ipAddr = ipAddr; wss.emit('connection', ws); });
});

const AVATARS = new Set(['🐯', '🐰', '🐼', '🦊', '🐸', '🐱', '🐶', '🐻', '🐨', '🐵', '🦁', '🐮', '🐷', '🐹', '🐭', '🐔', '🐧', '🐦', '🦉', '🦄', '🐲', '🐙', '🦋', '🐢', '🐬', '🐳', '🦖', '🦒', '🐘', '🦓', '🐝', '🐞', '🦀', '🐥', '🦔']);
const STAGES = new Set(['bo', 'di', 'chay', 'l4', 'l5', 'l6', 'l7', 'l8', 'l9', 'l10']);
const PHASES = new Set(['lobby', 'countdown', 'racing', 'done']);
const KINDS = new Set(['sent', 'long', 'words', 'home', 'keys']);
const ACTS = new Set(['race', 'learn', 'yard', 'parent', 'chess', 'quiz', 'build', 'xq', 'math', 'space', 'bio', 'sci', 'code']);
const WHERE = new Set(['home', 'hub', 'chess', 'play', 'game', 'results', 'parent', 'online', 'login', 'world', 'auth', 'cert']);
const BAD_CHARS = /[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g;
const num = (v, lo, hi) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : undefined);

function cleanPatch(patch) {
  const out = {};
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) return out;
  for (const [k, v] of Object.entries(patch)) {
    if (v === null) { out[k] = null; continue; }
    switch (k) {
      case 'nick': if (typeof v === 'string') out.nick = cleanNick(v); break;
      case 'av': if (AVATARS.has(v)) out.av = v; break;
      case 'stage': if (STAGES.has(v)) out.stage = v; break;
      case 'where': if (WHERE.has(v)) out.where = v; break;
      case 'look': if (Array.isArray(v) && v.length === 10 && v.every(n => Number.isInteger(n) && n >= 0 && n <= 15)) out.look = v; break;
      case 'act': if (ACTS.has(v)) out.act = v; break;
      case 'pid': if (typeof v === 'string' && /^[a-z0-9]{3,24}$/.test(v)) out.pid = v; break;
      case 'stats': if (v && typeof v === 'object' && !Array.isArray(v)) {
        const st = {};
        for (const [kk, lim] of Object.entries({ lv: 10, done: 262, cw: 99999, cl: 99999, cd: 99999, qb: 10, xb: 3 })) { const n = num(v[kk], 0, lim); if (n !== undefined) st[kk] = Math.round(n); }
        out.stats = st;
      } break;
      case 'elo': { const n = num(v, 100, 3500); if (n !== undefined) out.elo = Math.round(n); break; }
      case 'race': if (typeof v === 'string' && /^[a-z0-9]{5}$/.test(v)) out.race = v; break;
      case 'host': if (typeof v === 'boolean') out.host = v; break;
      case 'phase': if (PHASES.has(v)) out.phase = v; break;
      case 'kind': if (KINDS.has(v)) out.kind = v; break;
      case 'round': { const n = num(v, 0, 1e6); if (n !== undefined) out.round = Math.floor(n); break; }
      case 'prog': { const n = num(v, 0, 1); if (n !== undefined) out.prog = n; break; }
      case 'wpm': { const n = num(v, 0, 500); if (n !== undefined) out.wpm = Math.round(n); break; }
      case 'ms': { const n = num(v, 0, 3.6e6); if (n !== undefined) out.ms = Math.round(n); break; }
      case 'acc': { const n = num(v, 0, 100); if (n !== undefined) out.acc = Math.round(n); break; }
      case 'text': if (typeof v === 'string') out.text = v.replace(BAD_CHARS, '').slice(0, 400); break;
      default: break;
    }
  }
  return out;
}

/* Trò chuyện nhanh trong Khu vui chơi: chỉ chọn câu có sẵn (CHAT_GROUPS), tuyệt đối không có ô gõ chữ.
 * Máy chủ chỉ nhận số thứ tự câu, tự ghép biệt danh (đã qua cleanNick) và con vật của người gửi rồi phát cho mọi bạn. */
const CHAT_GROUPS = [
  { name: 'Chào', items: ['Chào các bạn! 👋', 'Mình mới vào nè!', 'Tạm biệt, mai chơi tiếp nha! 👋'] },
  { name: 'Rủ chơi', items: ['Ai chơi cờ vua không? ♞', 'Ai đua gõ phím không? 🏁', 'Mình mở phòng rồi, vào đi! 🚪'] },
  { name: 'Trả lời', items: ['Ok, mình vào liền! 👍', 'Chờ mình xíu nha ⏳', 'Để hôm khác nha 🙏'] },
  { name: 'Chơi xong', items: ['Bạn giỏi quá! 👍', 'Chơi ván nữa không? 🔁', 'Cảm ơn bạn! 💖'] }
];
const CHAT_LIST = CHAT_GROUPS.flatMap(g => g.items);
const ROOM_STAGES = new Set(['bo', 'di', 'chay', 'l4', 'l5', 'l6', 'l7', 'l8', 'l9', 'l10']);
const chatLog = [];   // 30 câu gần nhất (trong bộ nhớ), gửi cho bạn mới vào
/* Khi một bạn mở phòng đua riêng, máy chủ tự gửi một lời mời vào khung trò chuyện (không có chữ do bé gõ, chỉ có nút bấm để vào).
 * Bạn nào bấm vào lời mời thì mới vào được phòng. */
function announceRoom(peerId, room) {
  const peer = peers.get(peerId);
  if (!peer || (room.game !== 'chess' && !ROOM_STAGES.has(room.stage))) return;
  const now = Date.now();
  peer.roomTimes = (peer.roomTimes || []).filter(t => now - t < 60_000);
  if (peer.roomTimes.length >= 3) return;
  peer.roomTimes.push(now);
  const m = { t: 'chat', kind: 'room', from: peerId, nick: cleanNick(peer.presence.nick || '') || 'Một bạn', av: peer.presence.av || '🙂',
    rid: room.id, ...(room.game === 'chess' ? { game: 'chess', tc: room.tc, elo: Number.isInteger(room.elo) ? room.elo : undefined } : { stage: room.stage }), at: now };
  chatLog.push(m); if (chatLog.length > 30) chatLog.shift();
  const s = JSON.stringify(m);
  for (const p of peers.values()) if (p.ws.readyState === 1) p.ws.send(s);
}
function handleChat(peer, id, msg, now) {
  const idx = Number.isInteger(msg.id) ? msg.id : -1;
  if (idx < 0 || idx >= CHAT_LIST.length || !peer.presence.stage) return;
  peer.chatTimes = (peer.chatTimes || []).filter(t => now - t < 60_000);
  if (now - (peer.lastChat || 0) < 1500 || peer.chatTimes.length >= 15) return;   // tối đa 1 câu mỗi 1,5 giây và 15 câu mỗi phút
  peer.lastChat = now; peer.chatTimes.push(now);
  const m = { t: 'chat', from: id, nick: cleanNick(peer.presence.nick || '') || 'Một bạn', av: peer.presence.av || '🙂', id: idx, at: now };
  chatLog.push(m); if (chatLog.length > 30) chatLog.shift();
  const s = JSON.stringify(m);
  for (const p of peers.values()) if (p.ws.readyState === 1) p.ws.send(s);
}

/* Mọi bạn đang online thấy con vật, biệt danh (đã qua cleanNick), cấp độ và đang làm gì của nhau.
 * Mã phòng và dữ liệu cuộc đua chỉ hiện cho người cùng tài khoản phụ huynh hoặc cùng phòng đua. */
const RACE_KEYS = ['race', 'host', 'round', 'phase', 'kind', 'prog', 'wpm', 'ms', 'acc', 'text'];
function visiblePresence(p, viewer) {
  const pr = p.presence;
  if (p === viewer || p.userId === viewer.userId) return pr;
  const sameRace = pr.race && viewer.presence.race && pr.race === viewer.presence.race;
  const out = { av: pr.av, nick: pr.nick, stage: pr.stage, where: pr.where, act: pr.act, look: pr.look, elo: pr.elo };
  if (sameRace) { for (const k of RACE_KEYS) if (pr[k] !== undefined) out[k] = pr[k]; }
  return out;
}

let broadcastTimer = null;
function scheduleBroadcast() {
  if (broadcastTimer) return;
  broadcastTimer = setTimeout(() => {
    broadcastTimer = null;
    const list = [...peers.entries()];
    for (const [id, viewer] of list) {
      if (viewer.ws.readyState !== 1) continue;
      const payload = list
        .filter(([, p]) => p.presence.stage)
        .map(([pid, p]) => ({ peer: pid, presence: visiblePresence(p, viewer), updatedAt: p.updatedAt }));
      viewer.ws.send(JSON.stringify({ t: 'peers', peers: payload }));
    }
  }, 60);
}
const races = new RaceManager(
  (peerId, msg) => { const p = peers.get(peerId); if (p && p.ws.readyState === 1) p.ws.send(JSON.stringify(msg)); },
  msg => { const s = JSON.stringify(msg); for (const p of peers.values()) if (p.ws.readyState === 1) p.ws.send(s); },
  announceRoom
);
const chess = new ChessManager(
  (peerId, msg) => { const p = peers.get(peerId); if (p && p.ws.readyState === 1) p.ws.send(JSON.stringify(msg)); },
  announceRoom,
  peerId => { const p = peers.get(peerId); return { nick: cleanNick((p && p.presence.nick) || ''), av: (p && AVATARS.has(p.presence.av)) ? p.presence.av : '🐯' }; },
  msg => { const s = JSON.stringify(msg); for (const p of peers.values()) if (p.ws.readyState === 1) p.ws.send(s); }
);
/* Phiên bản của mã giao diện đang chạy: gửi cho trình duyệt khi kết nối, trình duyệt thấy khác bản mình đang chạy thì mời bé tải lại trang. */
const BUILD_VER = crypto.createHash('sha1').update(['app.js', 'app.css', 'index.html', 'chess.js'].map(f => { try { return fs.readFileSync(path.join(__dirname, 'public', f)); } catch { return ''; } }).join('|')).digest('hex').slice(0, 10);
/* ---------- hồ sơ công khai của bé ---------- */
const upsertKid = db.prepare(`INSERT INTO kid_profiles(k,hid,nick,av,elo,lv,done,cw,cl,cd,qb,xb,seen) VALUES(@k,@hid,@nick,@av,@elo,@lv,@done,@cw,@cl,@cd,@qb,@xb,@seen)
  ON CONFLICT(k) DO UPDATE SET nick=@nick,av=@av,elo=@elo,lv=@lv,done=@done,cw=@cw,cl=@cl,cd=@cd,qb=@qb,xb=@xb,seen=@seen`);
const kidByHid = db.prepare('SELECT * FROM kid_profiles WHERE hid = ?');
const kidsRecent = db.prepare('SELECT hid, nick, av, seen FROM kid_profiles WHERE seen > ? ORDER BY seen DESC LIMIT 40');
const kidKey = peer => (peer.presence.pid ? peer.userId + ':' + peer.presence.pid : null);
const hidOf = pk => crypto.createHash('sha1').update(pk).digest('hex').slice(0, 12);
function saveKid(peer, now) {
  const pk = kidKey(peer), pr = peer.presence;
  if (!pk || !pr.nick || !pr.stage) return null;
  // Trình duyệt cũ chưa báo tiến độ lên: ghi -1 (chưa biết) thay vì 0 để không hiện sai "0 bài"; cấp độ tạm lấy theo khu đang ở
  const st = pr.stats, hid = hidOf(pk), stageLv = Math.max(1, ['bo', 'di', 'chay', 'l4', 'l5', 'l6', 'l7', 'l8', 'l9', 'l10'].indexOf(pr.stage) + 1);
  const n = (v, d) => (st && Number.isFinite(v) ? v : d);
  upsertKid.run({ k: pk, hid, nick: cleanNick(pr.nick), av: AVATARS.has(pr.av) ? pr.av : '🐯', elo: Number.isFinite(pr.elo) ? pr.elo : -1,
    lv: st ? Math.max(1, n(st.lv, stageLv)) : stageLv, done: n(st && st.done, -1), cw: n(st && st.cw, -1), cl: n(st && st.cl, -1), cd: n(st && st.cd, -1), qb: n(st && st.qb, -1), xb: n(st && st.xb, -1), seen: now });
  peer.savedAt = now;
  return hid;
}
function profileMsg(row, online, act) {
  return { t: 'profile', hid: row.hid, nick: row.nick, av: row.av, elo: row.elo, lv: row.lv, done: row.done, cw: row.cw, cl: row.cl, cd: row.cd, qb: row.qb, xb: row.xb,
    seen: row.seen, online: !!online, act: online ? act || null : null, noPid: !!row.noPid };
}
function handleProfile(peer, msg) {
  const now = Date.now();
  if (msg.t === 'profile.get') {
    let row = null, online = false, act = null;
    if (typeof msg.peer === 'string') {
      const target = peers.get(msg.peer);
      if (!target || !target.presence.stage) { peer.ws.send(JSON.stringify({ t: 'profile', missing: true })); return; }
      const hid = saveKid(target, now);
      row = hid ? kidByHid.get(hid) : null; online = true; act = target.presence.act;
      if (!row) row = { hid: '', noPid: true, nick: cleanNick(target.presence.nick || ''), av: target.presence.av || '🐯', elo: Number.isFinite(target.presence.elo) ? target.presence.elo : -1, lv: Math.max(1, ['bo', 'di', 'chay', 'l4', 'l5', 'l6', 'l7', 'l8', 'l9', 'l10'].indexOf(target.presence.stage) + 1), done: -1, cw: -1, cl: -1, cd: -1, qb: -1, xb: -1, seen: now };
    } else if (typeof msg.hid === 'string' && /^[a-f0-9]{12}$/.test(msg.hid)) {
      row = kidByHid.get(msg.hid);
      for (const p of peers.values()) { const pk = kidKey(p); if (pk && hidOf(pk) === msg.hid) { online = true; act = p.presence.act; row = kidByHid.get(msg.hid) || row; } }
    }
    peer.ws.send(JSON.stringify(row ? profileMsg(row, online, act) : { t: 'profile', missing: true }));
  } else if (msg.t === 'profile.recent') {
    const onlineHids = new Set();
    for (const p of peers.values()) { const pk = kidKey(p); if (pk) onlineHids.add(hidOf(pk)); }
    const list = kidsRecent.all(now - 7 * 864e5).filter(r => !onlineHids.has(r.hid)).slice(0, 12);
    peer.ws.send(JSON.stringify({ t: 'profile.recent', list }));
  }
}
/* ---------- kết bạn ---------- */
const fGet = db.prepare('SELECT state FROM kid_friends WHERE a = ? AND b = ?');
const fSet = db.prepare('INSERT INTO kid_friends(a,b,state,at) VALUES(?,?,?,?) ON CONFLICT(a,b) DO UPDATE SET state=excluded.state, at=excluded.at');
const fDel = db.prepare('DELETE FROM kid_friends WHERE (a = ? AND b = ?) OR (a = ? AND b = ?)');
const fFriends = db.prepare('SELECT p.k, p.hid, p.nick, p.av, p.seen FROM kid_friends f JOIN kid_profiles p ON p.k = CASE WHEN f.a = @k THEN f.b ELSE f.a END WHERE f.state = 1 AND (f.a = @k OR f.b = @k) ORDER BY p.seen DESC');
const fIncoming = db.prepare('SELECT p.hid, p.nick, p.av FROM kid_friends f JOIN kid_profiles p ON p.k = f.a WHERE f.b = ? AND f.state = 0');
const fOutgoing = db.prepare('SELECT p.hid FROM kid_friends f JOIN kid_profiles p ON p.k = f.b WHERE f.a = ? AND f.state = 0');
const fCount = db.prepare('SELECT COUNT(*) AS n FROM kid_friends WHERE state = 1 AND (a = ? OR b = ?)');
const fPending = db.prepare('SELECT COUNT(*) AS n FROM kid_friends WHERE state = 0 AND a = ?');
const MAX_FRIENDS = 50, MAX_PENDING = 20;
function peersOfKid(pk) { const out = []; for (const p of peers.values()) if (kidKey(p) === pk) out.push(p); return out; }
function friendList(pk) {
  const on = new Map();
  for (const p of peers.values()) { const k = kidKey(p); if (k) on.set(k, p); }
  return {
    me: hidOf(pk),
    friends: fFriends.all({ k: pk }).map(r => ({ hid: r.hid, nick: r.nick, av: r.av, seen: r.seen, online: on.has(r.k), act: on.has(r.k) ? on.get(r.k).presence.act || null : null })),
    incoming: fIncoming.all(pk), outgoing: fOutgoing.all(pk).map(r => r.hid)
  };
}
function pushFriends(pk) {
  const m = JSON.stringify({ t: 'friend.list', ...friendList(pk) });
  for (const p of peersOfKid(pk)) if (p.ws.readyState === 1) p.ws.send(m);
}
function notifyFriendsOf(pk) {   // bạn vào hoặc ra: cập nhật danh sách bạn bè của các bạn đang online
  for (const r of fFriends.all({ k: pk })) if (peersOfKid(r.k).length) pushFriends(r.k);
}
function handleFriend(peer, id, msg) {
  const pk = kidKey(peer), now = Date.now();
  if (!pk || !peer.presence.nick || !peer.presence.stage) return;
  if (!peer.savedAt) saveKid(peer, now);
  if (msg.t === 'friend.list') { peer.ws.send(JSON.stringify({ t: 'friend.list', ...friendList(pk) })); return; }
  const target = typeof msg.hid === 'string' && /^[a-f0-9]{12}$/.test(msg.hid) ? kidByHid.get(msg.hid) : null;
  if (!target || target.k === pk) return;
  const mine = fGet.get(pk, target.k), theirs = fGet.get(target.k, pk);
  const friends = (mine && mine.state === 1) || (theirs && theirs.state === 1);
  if (msg.t === 'friend.req') {
    if (friends || mine) return;
    if (theirs && theirs.state === 0) fSet.run(target.k, pk, 1, now);   // hai bên cùng gửi thì thành bạn luôn
    else {
      if (fCount.get(pk, pk).n >= MAX_FRIENDS || fPending.get(pk).n >= MAX_PENDING) { peer.ws.send(JSON.stringify({ t: 'friend.error', text: 'Em có quá nhiều bạn hoặc lời mời đang chờ rồi.' })); return; }
      fSet.run(pk, target.k, 0, now);
    }
  } else if (msg.t === 'friend.ok') {
    if (theirs && theirs.state === 0) { if (fCount.get(pk, pk).n >= MAX_FRIENDS) return; fSet.run(target.k, pk, 1, now); } else return;
  } else if (msg.t === 'friend.no') {
    fDel.run(pk, target.k, target.k, pk);
  } else if (msg.t === 'friend.invite') {
    if (!friends) return;
    const targets = peersOfKid(target.k).filter(p => p.ws.readyState === 1);
    if (!targets.length) { peer.ws.send(JSON.stringify({ t: 'friend.invite.fail', why: 'offline' })); return; }
    const g = chess.invite(id, msg);
    if (!g) { peer.ws.send(JSON.stringify({ t: 'friend.error', text: 'Em đang chơi một ván cờ rồi.' })); return; }
    const from = { hid: hidOf(pk), nick: cleanNick(peer.presence.nick), av: AVATARS.has(peer.presence.av) ? peer.presence.av : '🐯' };
    const m = JSON.stringify({ t: 'friend.invite', game: 'chess', rid: g.id, tc: g.tc, from });
    for (const p of targets) p.ws.send(m);
    return;
  }
  pushFriends(pk); pushFriends(target.k);
}
/* ---------- thăm nhà bạn bè (chỉ bạn bè mới xem được) ---------- */
const HOUSE_N = 32 * 32 * 16, HOUSE_MAX_ID = 22;
function validHouse(rle) {
  if (typeof rle !== 'string' || rle.length < 3 || rle.length > 60000 || !/^\d{1,2}:\d{1,5}(,\d{1,2}:\d{1,5})*$/.test(rle)) return false;
  let sum = 0;
  for (const part of rle.split(',')) { const [t, n] = part.split(':').map(Number); if (t > HOUSE_MAX_ID) return false; sum += n; }
  return sum === HOUSE_N;
}
const hSave = db.prepare('INSERT INTO kid_houses(k, rle, at) VALUES(?,?,?) ON CONFLICT(k) DO UPDATE SET rle = excluded.rle, at = excluded.at');
const hGet = db.prepare('SELECT rle, at FROM kid_houses WHERE k = ?');
const hLikes = db.prepare('SELECT COUNT(*) AS n FROM kid_house_likes WHERE k = ?');
const hLiked = db.prepare('SELECT 1 FROM kid_house_likes WHERE k = ? AND liker = ?');
const hLike = db.prepare('INSERT OR IGNORE INTO kid_house_likes(k, liker) VALUES(?, ?)');
function houseMsg(ownerRow, viewerPk, own) {
  const h = hGet.get(ownerRow.k);
  return { t: 'house', own, hid: ownerRow.hid, nick: ownerRow.nick, av: ownerRow.av, rle: h ? h.rle : null, empty: !h, at: h ? h.at : 0,
    likes: hLikes.get(ownerRow.k).n, liked: !!hLiked.get(ownerRow.k, viewerPk) };
}
function handleHouse(peer, msg) {
  const pk = kidKey(peer), now = Date.now();
  if (!pk || !peer.presence.nick || !peer.presence.stage) return;
  if (!peer.savedAt) saveKid(peer, now);
  if (msg.t === 'house.save') {
    if (!validHouse(msg.rle) || now - (peer.houseAt || 0) < 3000) return;
    peer.houseAt = now; hSave.run(pk, msg.rle, now);
    return;
  }
  const mine = kidByHid.get(hidOf(pk));
  const target = typeof msg.hid === 'string' && /^[a-f0-9]{12}$/.test(msg.hid) ? kidByHid.get(msg.hid) : mine;
  if (!target || !mine) return;
  const own = target.k === pk;
  if (!own) {
    const a = fGet.get(pk, target.k), b = fGet.get(target.k, pk);
    if (!((a && a.state === 1) || (b && b.state === 1))) { peer.ws.send(JSON.stringify({ t: 'house', error: 'friends' })); return; }
  }
  if (msg.t === 'house.like') {
    if (own || !hGet.get(target.k)) return;
    hLike.run(target.k, pk);
  }
  peer.ws.send(JSON.stringify(houseMsg(target, pk, own)));
}
/* ---------- xây chung: tối đa 4 bạn bè cùng xây nhà của một bạn (máy chủ giữ bản chính) ---------- */
const coops = new Map();   // pk chủ nhà -> { world, snap, members:Set(pk), logs:Map(pk -> [lô]), saveT }
const CO_MAX = 4;
function coRle(w) { const out = []; let last = w[0], n = 0; for (let i = 0; i < HOUSE_N; i++) { if (w[i] === last) n++; else { out.push(last + ':' + n); last = w[i]; n = 1; } } out.push(last + ':' + n); return out.join(','); }
function coFromRle(rle) { const a = new Uint8Array(HOUSE_N); let i = 0; for (const p of rle.split(',')) { const [t, n] = p.split(':').map(Number); a.fill(t, i, i + n); i += n; } return a; }
function coOf(pk) { for (const [o, c] of coops) if (c.members.has(pk)) return [o, c]; return null; }
function coInfo(k) { const r = kidByHid.get(hidOf(k)); return { hid: hidOf(k), nick: cleanNick(r ? r.nick : ''), av: r && AVATARS.has(r.av) ? r.av : '🐯' }; }
function coSend(c, m, except) {
  const s = JSON.stringify(m);
  for (const k of c.members) for (const p of peersOfKid(k)) if (p !== except && p.ws.readyState === 1) p.ws.send(s);
}
function coMembers(o, c) { return { owner: hidOf(o), members: [...c.members].map(coInfo) }; }
function coPersist(o, c) {
  clearTimeout(c.saveT);
  c.saveT = setTimeout(() => { const rle = coRle(c.world); if (rle.length <= 60000) hSave.run(o, rle, Date.now()); }, 1500);
}
function coRemove(o, c, k, why) {
  if (k === o) {
    clearTimeout(c.saveT); const rle = coRle(c.world); if (rle.length <= 60000) hSave.run(o, rle, Date.now());
    coSend(c, { t: 'co.end', why: 'closed' }); coops.delete(o); return;
  }
  c.members.delete(k); c.logs.delete(k);
  for (const p of peersOfKid(k)) if (p.ws.readyState === 1) p.ws.send(JSON.stringify({ t: 'co.end', why }));
  coSend(c, { t: 'co.members', ...coMembers(o, c) });
}
function coLeaveKid(pk) { const f = coOf(pk); if (f) coRemove(f[0], f[1], pk, 'left'); }
function handleCoop(peer, msg) {
  const pk = kidKey(peer);
  if (!pk || !peer.presence.nick || !peer.presence.stage) return;
  if (msg.t === 'co.open') {
    if (!validHouse(msg.rle)) return;
    coLeaveKid(pk);
    const w = coFromRle(msg.rle), c = { world: w, snap: w.slice(), members: new Set([pk]), logs: new Map(), saveT: 0 };
    coops.set(pk, c);
    peer.ws.send(JSON.stringify({ t: 'co.state', role: 'owner', rle: msg.rle, ...coMembers(pk, c) }));
    return;
  }
  if (msg.t === 'co.invite') {
    const c = coops.get(pk); if (!c || c.members.size >= CO_MAX) return;
    const target = typeof msg.hid === 'string' && /^[a-f0-9]{12}$/.test(msg.hid) ? kidByHid.get(msg.hid) : null;
    if (!target || target.k === pk) return;
    const a = fGet.get(pk, target.k), b = fGet.get(target.k, pk);
    if (!((a && a.state === 1) || (b && b.state === 1))) return;
    const ts = peersOfKid(target.k).filter(p => p.ws.readyState === 1);
    if (!ts.length) { peer.ws.send(JSON.stringify({ t: 'co.fail', why: 'offline' })); return; }
    const m = JSON.stringify({ t: 'co.invite', from: coInfo(pk) });
    for (const p of ts) p.ws.send(m);
    return;
  }
  if (msg.t === 'co.join') {
    const owner = typeof msg.hid === 'string' && /^[a-f0-9]{12}$/.test(msg.hid) ? kidByHid.get(msg.hid) : null;
    const c = owner && coops.get(owner.k);
    if (!c || owner.k === pk) { peer.ws.send(JSON.stringify({ t: 'co.fail', why: 'gone' })); return; }
    const a = fGet.get(pk, owner.k), b = fGet.get(owner.k, pk);
    if (!((a && a.state === 1) || (b && b.state === 1))) { peer.ws.send(JSON.stringify({ t: 'co.fail', why: 'friends' })); return; }
    if (!c.members.has(pk)) {
      if (c.members.size >= CO_MAX) { peer.ws.send(JSON.stringify({ t: 'co.fail', why: 'full' })); return; }
      coLeaveKid(pk); c.members.add(pk);
    }
    peer.ws.send(JSON.stringify({ t: 'co.state', role: 'guest', rle: coRle(c.world), ...coMembers(owner.k, c) }));
    coSend(c, { t: 'co.members', ...coMembers(owner.k, c) }, peer);
    return;
  }
  const f = coOf(pk); if (!f) return;
  const [o, c] = f;
  if (msg.t === 'co.leave') { coRemove(o, c, pk, 'left'); return; }
  if (msg.t === 'co.kick') {
    if (pk !== o) return;
    const t = typeof msg.hid === 'string' ? [...c.members].find(k => k !== o && hidOf(k) === msg.hid) : null;
    if (t) coRemove(o, c, t, 'kick');
    return;
  }
  if (msg.t === 'co.reset') {
    if (pk !== o) return;
    c.world.set(c.snap); c.logs.clear(); coPersist(o, c);
    coSend(c, { t: 'co.sync', rle: coRle(c.world) });
    return;
  }
  if (msg.t === 'co.undo') {
    const log = c.logs.get(pk); const batch = log && log.pop(); if (!batch) return;
    const ops = [];
    for (let j = batch.length - 1; j >= 0; j--) { const [i, old, nw] = batch[j]; if (c.world[i] === nw) { c.world[i] = old; ops.push([i, old]); } }
    if (ops.length) { coPersist(o, c); coSend(c, { t: 'co.op', ops, by: hidOf(pk) }); }
    return;
  }
  if (msg.t === 'co.set') {
    if (!Array.isArray(msg.ops) || !msg.ops.length || msg.ops.length > 800) return;
    const applied = [], ops = [];
    for (const op of msg.ops) {
      if (!Array.isArray(op) || op.length !== 2) continue;
      const [i, t] = op;
      if (!Number.isInteger(i) || i < 0 || i >= HOUSE_N || !Number.isInteger(t) || t < 0 || t > HOUSE_MAX_ID) continue;
      if (i < 32 * 32 && t === 0) continue;   // không đào mất mặt đất (tầng 0)
      const old = c.world[i]; if (old === t) continue;
      c.world[i] = t; applied.push([i, old, t]); ops.push([i, t]);
    }
    if (!ops.length) { peer.ws.send(JSON.stringify({ t: 'co.sync', rle: coRle(c.world) })); return; }
    let log = c.logs.get(pk); if (!log) { log = []; c.logs.set(pk, log); }
    log.push(applied); if (log.length > 30) log.shift();
    coPersist(o, c);
    coSend(c, { t: 'co.op', ops, by: hidOf(pk) }, peer);
  }
}
function disconnectUser(userId) {
  for (const p of peers.values()) if (p.userId === userId) p.ws.close(4001, 'account deleted');
}

wss.on('connection', ws => {
  const id = crypto.randomBytes(8).toString('hex');
  const peer = { ws, userId: ws.user.id, presence: {}, updatedAt: Date.now(), tokens: 40, last: Date.now() };
  peers.set(id, peer);
  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });
  ws.send(JSON.stringify({ t: 'hello', you: id, ver: BUILD_VER }));
  ws.send(JSON.stringify({ t: 'chat.init', groups: CHAT_GROUPS, history: chatLog.filter(m => m.kind !== 'room' || (m.game === 'chess' ? chess.isOpen(m.rid) : races.isOpen(m.rid))) }));
  ws.send(JSON.stringify({ t: 'races', list: races.listFor() }));
  ws.send(JSON.stringify({ t: 'chess.open', list: chess.openList() }));
  scheduleBroadcast();
  ws.on('message', raw => {
    const now = Date.now();
    peer.tokens = Math.min(40, peer.tokens + (now - peer.last) / 1000 * 20);
    peer.last = now;
    if (peer.tokens < 1) return;
    peer.tokens -= 1;
    let msg;
    try { msg = JSON.parse(raw.toString()); } catch { return; }
    if (msg && msg.t === 'presence') {
      const patch = cleanPatch(msg.patch);
      const next = { ...peer.presence };
      for (const [k, v] of Object.entries(patch)) { if (v === null) delete next[k]; else next[k] = v; }
      peer.presence = next;
      peer.updatedAt = now;
      if (!peer.savedAt || now - peer.savedAt > 20_000) { const first = !peer.savedAt; saveKid(peer, now); if (first) { const pk = kidKey(peer); if (pk) notifyFriendsOf(pk); } }
      scheduleBroadcast();
    } else if (msg && msg.t === 'chat') {
      handleChat(peer, id, msg, now);
    } else if (msg && typeof msg.t === 'string' && msg.t.startsWith('race.')) {
      races.handle(id, msg);
    } else if (msg && typeof msg.t === 'string' && /^friend\.(list|req|ok|no|invite)$/.test(msg.t)) {
      handleFriend(peer, id, msg);
    } else if (msg && typeof msg.t === 'string' && /^house\.(save|get|like)$/.test(msg.t)) {
      handleHouse(peer, msg);
    } else if (msg && typeof msg.t === 'string' && /^co\.(open|invite|join|leave|kick|reset|undo|set)$/.test(msg.t)) {
      handleCoop(peer, msg);
    } else if (msg && (msg.t === 'profile.get' || msg.t === 'profile.recent')) {
      handleProfile(peer, msg);
    } else if (msg && typeof msg.t === 'string' && msg.t.startsWith('chess.')) {
      chess.handle(id, msg);
    }
  });
  ws.on('close', () => { saveKid(peer, Date.now()); races.leave(id, true); chess.leave(id); peers.delete(id); { const ck = kidKey(peer); if (ck && !peersOfKid(ck).length) coLeaveKid(ck); } scheduleBroadcast(); const pk = kidKey(peer); if (pk) notifyFriendsOf(pk); });
  ws.on('error', () => {});
});
setInterval(() => {
  for (const p of peers.values()) {
    if (!p.ws.isAlive) { p.ws.terminate(); continue; }
    p.ws.isAlive = false;
    p.ws.ping();
    if (p.ws.user && p.ws.ipAddr) touchSession(p.ws.user.tokenHash, p.ws.ipAddr);
  }
}, 30_000).unref();

server.listen(PORT, () => {
  console.log(`OplaKid đang chạy tại ${APP_ORIGIN} (cổng ${PORT})`);
  if (!mailer) console.log('Chưa cấu hình SMTP_URL: link “Quên mật khẩu” sẽ được in ra log thay vì gửi email.');
});
