/* Cờ tướng cho OplaKid: luật chơi, máy chơi cờ và ghi nước đi.
 * Dùng chung cho trình duyệt (window.OplaXiangqi) và Node (require) để kiểm tra bằng node tests/xiangqi.test.js.
 * Quân cờ: 1 tốt, 2 pháo, 3 xe, 4 mã, 5 tượng, 6 sĩ, 7 tướng. Quân đỏ là số dương (đi trước, ở phía dưới), quân đen là số âm (ở phía trên).
 * Bàn cờ 9 cột × 10 hàng: ô số = hàng * 9 + cột; hàng 0 là hàng trên cùng của quân đen, hàng 9 là hàng dưới cùng của quân đỏ.
 * Sông nằm giữa hàng 4 và hàng 5. Cung của đen: hàng 0 đến 2, cột 3 đến 5. Cung của đỏ: hàng 7 đến 9, cột 3 đến 5.
 * Luật đã làm: nước đi của từng quân (mã bị cản chân, tượng bị chặn mắt, pháo ăn phải nhảy qua đúng một quân), tốt qua sông được đi ngang,
 * tướng và sĩ chỉ ở trong cung, hai tướng không được đối mặt, chiếu, chiếu bí và hết nước đi (bên đến lượt mà không còn nước đi hợp lệ là thua).
 * Đơn giản hoá cho trẻ em: hoà khi lặp lại thế cờ 3 lần, khi 60 nước mỗi bên không ai ăn quân, hoặc khi hai bên đều không còn xe, pháo, mã, tốt.
 * Chưa làm luật "chiếu liên tục" và "đuổi liên tục" của cờ tướng thi đấu. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.OplaXiangqi = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const P = 1, C = 2, R = 3, H = 4, E = 5, A = 6, K = 7;
  const COLS = 9, ROWS = 10, N = 90;
  const START_FEN = 'rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/9/RNBAKABNR w - - 0 1';
  const LETTER = ' pcrnbak';
  const NAME = [' ', 'Tốt', 'Pháo', 'Xe', 'Mã', 'Tượng', 'Sĩ', 'Tướng'];
  const HAN = { 1: [' ', '兵', '炮', '俥', '傌', '相', '仕', '帥'], '-1': [' ', '卒', '砲', '車', '馬', '象', '士', '將'] };
  const ORTHO = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const DIAG = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  const HORSE = [[-2, -1, -1, 0], [-2, 1, -1, 0], [2, -1, 1, 0], [2, 1, 1, 0], [-1, -2, 0, -1], [1, -2, 0, -1], [-1, 2, 0, 1], [1, 2, 0, 1]];   // dr, dc, chân mã (dr, dc)
  const inPalace = (r, c, col) => c >= 3 && c <= 5 && (col === 1 ? r >= 7 && r <= 9 : r >= 0 && r <= 2);
  const ownHalf = (r, col) => (col === 1 ? r >= 5 : r <= 4);
  const crossed = (r, col) => (col === 1 ? r <= 4 : r >= 5);

  /* số ngẫu nhiên cố định để băm thế cờ (kiểm tra lặp lại) */
  const ZOB = (() => { let s = 0x9E3779B9; const a = new Int32Array(15 * N); for (let i = 0; i < a.length; i++) { s = (Math.imul(s ^ (s >>> 15), 0x2C1B3C6D) + 0x297A2D39) | 0; a[i] = s ^ (s >>> 13); } return a; })();
  const ZTURN = 0x5bd1e995;

  class Pos {
    constructor() { this.b = new Int8Array(N); this.turn = 1; this.half = 0; this.hash = 0; this.stack = []; this.keys = []; }
    static start() { return Pos.fromFEN(START_FEN); }
    static fromFEN(fen) {
      const p = new Pos(), parts = String(fen).trim().split(/\s+/), rows = parts[0].split('/');
      if (rows.length !== ROWS) throw new Error('FEN sai');
      rows.forEach((row, r) => {
        let c = 0;
        for (const ch of row) {
          if (/\d/.test(ch)) c += +ch;
          else { const t = LETTER.indexOf(ch.toLowerCase()); if (t < 1 || c >= COLS) throw new Error('FEN sai'); p.b[r * COLS + c++] = ch === ch.toLowerCase() ? -t : t; }
        }
        if (c !== COLS) throw new Error('FEN sai');
      });
      p.turn = parts[1] === 'b' ? -1 : 1; p.half = +parts[4] || 0;
      p.hash = p.computeHash(); p.keys = [p.hash];
      return p;
    }
    fen() {
      const rows = [];
      for (let r = 0; r < ROWS; r++) {
        let s = '', e = 0;
        for (let c = 0; c < COLS; c++) {
          const v = this.b[r * COLS + c];
          if (!v) { e++; continue; }
          if (e) { s += e; e = 0; }
          const l = LETTER[Math.abs(v)]; s += v > 0 ? l.toUpperCase() : l;
        }
        if (e) s += e; rows.push(s);
      }
      return rows.join('/') + ' ' + (this.turn === 1 ? 'w' : 'b') + ' - - ' + this.half + ' 1';
    }
    computeHash() { let h = this.turn === -1 ? ZTURN : 0; for (let i = 0; i < N; i++) if (this.b[i]) h ^= ZOB[(this.b[i] + 7) * N + i]; return h; }
    kingSq(color) { const k = color * K; for (let i = 0; i < N; i++) if (this.b[i] === k) return i; return -1; }

    /* quân của bên "by" (1 hoặc -1) có đang tấn công ô sq không (tính cả hai tướng đối mặt) */
    attacked(sq, by) {
      const b = this.b, r = (sq / COLS) | 0, c = sq % COLS;
      for (let d = 0; d < 4; d++) {
        const dr = ORTHO[d][0], dc = ORTHO[d][1];
        let rr = r + dr, cc = c + dc, screens = 0;
        while (rr >= 0 && rr < ROWS && cc >= 0 && cc < COLS) {
          const v = b[rr * COLS + cc];
          if (v) {
            if (screens === 0) { if (v === by * R || (dc === 0 && v === by * K)) return true; screens = 1; }
            else { if (v === by * C) return true; break; }
          }
          rr += dr; cc += dc;
        }
      }
      for (const j of HORSE) {
        const hr = r - j[0], hc = c - j[1];            // chỗ con mã đứng nếu nó nhảy tới sq
        if (hr < 0 || hr >= ROWS || hc < 0 || hc >= COLS || b[hr * COLS + hc] !== by * H) continue;
        if (!b[(hr + j[2]) * COLS + (hc + j[3])]) return true;   // chân mã không bị cản
      }
      const fwd = by === 1 ? -1 : 1, pr = r - fwd;         // tốt của "by" đứng ngay phía sau sq (theo hướng nó tiến)
      if (pr >= 0 && pr < ROWS && b[pr * COLS + c] === by * P) return true;
      for (const dc of [-1, 1]) { const pc = c + dc; if (pc >= 0 && pc < COLS && b[r * COLS + pc] === by * P && crossed(r, by)) return true; }
      return false;
    }
    inCheck(color) { color = color || this.turn; const k = this.kingSq(color); return k >= 0 && this.attacked(k, -color); }

    /* các nước đi chưa kiểm tra chiếu. capturesOnly: chỉ nước ăn quân */
    pseudo(capturesOnly) {
      const b = this.b, col = this.turn, out = [];
      const add = (f, t) => { const v = b[t]; if (v && (v > 0 ? 1 : -1) === col) return; if (capturesOnly && !v) return; out.push({ f, t, cap: v ? Math.abs(v) : 0 }); };
      for (let s = 0; s < N; s++) {
        const v = b[s]; if (!v || (v > 0 ? 1 : -1) !== col) continue;
        const t = Math.abs(v), r = (s / COLS) | 0, c = s % COLS;
        if (t === P) {
          const fr = r + (col === 1 ? -1 : 1);
          if (fr >= 0 && fr < ROWS) add(s, fr * COLS + c);
          if (crossed(r, col)) { if (c > 0) add(s, s - 1); if (c < COLS - 1) add(s, s + 1); }
        } else if (t === R || t === C) {
          for (let d = 0; d < 4; d++) {
            const dr = ORTHO[d][0], dc = ORTHO[d][1];
            let rr = r + dr, cc = c + dc, screen = false;
            while (rr >= 0 && rr < ROWS && cc >= 0 && cc < COLS) {
              const to = rr * COLS + cc, w = b[to];
              if (t === R) { if (!w) add(s, to); else { add(s, to); break; } }
              else if (!screen) { if (!w) add(s, to); else screen = true; }
              else if (w) { add(s, to); break; }
              rr += dr; cc += dc;
            }
          }
        } else if (t === H) {
          for (const j of HORSE) {
            const rr = r + j[0], cc = c + j[1];
            if (rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS) continue;
            if (b[(r + j[2]) * COLS + (c + j[3])]) continue;
            add(s, rr * COLS + cc);
          }
        } else if (t === E) {
          for (const d of DIAG) {
            const rr = r + d[0] * 2, cc = c + d[1] * 2;
            if (rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS || !ownHalf(rr, col)) continue;
            if (b[(r + d[0]) * COLS + (c + d[1])]) continue;
            add(s, rr * COLS + cc);
          }
        } else if (t === A) {
          for (const d of DIAG) { const rr = r + d[0], cc = c + d[1]; if (inPalace(rr, cc, col)) add(s, rr * COLS + cc); }
        } else {
          for (const d of ORTHO) { const rr = r + d[0], cc = c + d[1]; if (inPalace(rr, cc, col)) add(s, rr * COLS + cc); }
        }
      }
      return out;
    }
    legal(capturesOnly) {
      const col = this.turn, out = [];
      for (const m of this.pseudo(capturesOnly)) {
        this.make(m);
        const k = this.kingSq(col);
        if (k >= 0 && !this.attacked(k, -col)) out.push(m);
        this.undo();
      }
      return out;
    }
    make(m) {
      const b = this.b, mv = b[m.f], cp = b[m.t];
      this.stack.push({ m, cp, half: this.half, hash: this.hash });
      this.hash ^= ZOB[(mv + 7) * N + m.f] ^ ZOB[(mv + 7) * N + m.t] ^ ZTURN;
      if (cp) this.hash ^= ZOB[(cp + 7) * N + m.t];
      b[m.t] = mv; b[m.f] = 0; this.turn = -this.turn; this.half = cp ? 0 : this.half + 1;
      this.keys.push(this.hash);
    }
    undo() {
      const s = this.stack.pop(), b = this.b;
      b[s.m.f] = b[s.m.t]; b[s.m.t] = s.cp; this.turn = -this.turn; this.half = s.half; this.hash = s.hash; this.keys.pop();
    }
    repetitions() { let n = 0; const h = this.hash; for (let i = this.keys.length - 1; i >= 0; i -= 2) if (this.keys[i] === h) n++; return n; }
    hasAttackers() {
      let red = false, black = false;
      for (let i = 0; i < N; i++) { const v = this.b[i], t = Math.abs(v); if (t >= P && t <= H) { if (v > 0) red = true; else black = true; } }
      return red || black;
    }
    /* 'checkmate' (bị chiếu bí), 'stalemate' (hết nước đi, cũng thua), 'repetition', 'fifty', 'insufficient' hoặc null */
    status() {
      if (!this.legal().length) return this.inCheck() ? 'checkmate' : 'stalemate';
      if (this.repetitions() >= 3) return 'repetition';
      if (this.half >= 120) return 'fifty';
      if (!this.hasAttackers()) return 'insufficient';
      return null;
    }
    find(f, t) { return this.legal().find(m => m.f === f && m.t === t) || null; }
    /* ghi nước đi kiểu cờ tướng: "Pháo 2 bình 5", "Mã 8 tiến 7". Gọi trước khi đi nước đó. */
    text(m) {
      const v = this.b[m.f], col = v > 0 ? 1 : -1, t = Math.abs(v);
      const fr = (m.f / COLS) | 0, fc = m.f % COLS, tr = (m.t / COLS) | 0, tc = m.t % COLS;
      const num = c => (col === 1 ? COLS - c : c + 1);
      const fwd = col === 1 ? fr - tr : tr - fr;
      let s = NAME[t] + ' ' + num(fc) + ' ';
      if (fr === tr) s += 'bình ' + num(tc);
      else s += (fwd > 0 ? 'tiến ' : 'thoái ') + (t === H || t === E || t === A ? num(tc) : Math.abs(fr - tr));
      return s;
    }
  }

  /* ---------------- máy chơi cờ ---------------- */
  const VAL = [0, 100, 450, 900, 400, 200, 200, 0];
  function evaluate(pos) {       // điểm theo bên đang đi (dương là tốt cho bên đang đi)
    let s = 0;
    for (let i = 0; i < N; i++) {
      const v = pos.b[i]; if (!v) continue;
      const col = v > 0 ? 1 : -1, t = Math.abs(v), r = (i / COLS) | 0, c = i % COLS;
      let x = VAL[t];
      if (t === P) {
        if (crossed(r, col)) { x += 100; const adv = col === 1 ? 4 - r : r - 5; x += adv * 12; if (c >= 3 && c <= 5) x += 20; }
      } else if (t === H) { x += 20 - Math.abs(c - 4) * 4 - Math.abs(r - 4.5) * 2; }
      else if (t === R) { x += (c >= 3 && c <= 5 ? 10 : 0); }
      else if (t === C) { x += (c === 4 ? 25 : 0); }
      s += col * x;
    }
    return pos.turn === 1 ? s : -s;
  }
  const LEVELS = { 1: { depth: 1, noise: 120, blunder: .3 }, 2: { depth: 2, noise: 25, blunder: 0 }, 3: { depth: 4, noise: 4, blunder: 0, q: true } };
  const order = ms => ms.sort((a, b) => b.cap - a.cap);

  /* chọn nước đi cho bên đang đi. level 1 đến 3. Trả về nước đi (hoặc null nếu hết nước). */
  function bestMove(pos, level, opts) {
    opts = opts || {};
    const cfg = LEVELS[level] || LEVELS[2], rnd = opts.random || Math.random;
    const root = order(pos.legal());
    if (!root.length) return null;
    if (root.length === 1) return root[0];
    let nodes = 0, abort = false;
    const NODE_CAP = opts.nodeCap || (level === 3 ? 250000 : 40000);
    function quiesce(alpha, beta, ply) {
      if (++nodes > NODE_CAP) { abort = true; return 0; }
      const stand = evaluate(pos);
      if (stand >= beta) return beta;
      if (stand > alpha) alpha = stand;
      if (ply > 4) return alpha;
      for (const m of order(pos.legal(true))) {
        pos.make(m);
        const sc = -quiesce(-beta, -alpha, ply + 1);
        pos.undo();
        if (abort) return 0;
        if (sc >= beta) return beta;
        if (sc > alpha) alpha = sc;
      }
      return alpha;
    }
    function search(depth, alpha, beta, ply) {
      if (++nodes > NODE_CAP) { abort = true; return 0; }
      if (pos.half >= 120 || pos.repetitions() >= 2) return 0;
      const ms = pos.legal();
      if (!ms.length) return -30000 + ply;      // hết nước đi hoặc bị chiếu bí là thua
      if (depth <= 0) return cfg.q ? quiesce(alpha, beta, 0) : evaluate(pos);
      for (const m of order(ms)) {
        pos.make(m);
        const sc = -search(depth - 1, -beta, -alpha, ply + 1);
        pos.undo();
        if (abort) return 0;
        if (sc >= beta) return beta;
        if (sc > alpha) alpha = sc;
      }
      return alpha;
    }
    let scored = root.map(m => [m, 0]);
    for (let d = 1; d <= cfg.depth; d++) {
      const cur = []; let alpha = -Infinity;
      for (const [m] of scored) {
        pos.make(m);
        const sc = -search(d - 1, -Infinity, Infinity, 1);
        pos.undo();
        if (abort) break;
        cur.push([m, sc]);
      }
      if (abort) break;
      cur.sort((a, b) => b[1] - a[1]);
      scored = cur; alpha = scored[0][1]; void alpha;
    }
    const noisy = scored.map(([m, s]) => [m, s + (rnd() - .5) * 2 * cfg.noise]).sort((a, b) => b[1] - a[1]);
    if (cfg.blunder && rnd() < cfg.blunder) return noisy[Math.min(noisy.length - 1, 1 + Math.floor(rnd() * 3))][0];
    return noisy[0][0];
  }

  const REASONS = { checkmate: 'chiếu bí', stalemate: 'hết nước đi', repetition: 'lặp lại thế cờ 3 lần', fifty: '60 nước không ai ăn quân', insufficient: 'hai bên không còn quân tấn công', resign: 'đầu hàng', timeout: 'hết giờ' };
  const sqName = i => 'cột ' + ((i % COLS) + 1) + ', hàng ' + (((i / COLS) | 0) + 1);
  return { Pos, bestMove, evaluate, START_FEN, REASONS, NAME, HAN, COLS, ROWS, sqName, PIECES: { P, C, R, H, E, A, K }, inPalace, ownHalf, crossed };
});
