/* Chế độ "Sáng tạo" của Lớp Lập trình: sân khấu có nhiều nhân vật (hình emoji), mỗi nhân vật có các đoạn lệnh riêng làm từ khối lệnh.
 * Dùng chung cho trình duyệt (window.OplaStudio) và Node (require) để kiểm tra bằng node tests/studio.test.js.
 * Đây là bộ chạy khối lệnh tự viết, không dùng mã, tên hay hình của phần mềm nào khác.
 *
 * Dự án: { v:1, bg:'sky', vars:['điểm'], sprites:[ { id, name, emoji, x, y, dir, size, scripts:[ { hat:{t:'flag'|'key'|'click', key?}, body:[khối...] } ] } ] }
 * Sân khấu rộng 400, cao 300, tâm ở (0, 0), y hướng lên. Hướng (dir) tính theo độ như la bàn: 0 lên trên, 90 sang phải, 180 xuống, 270 sang trái.
 * Khối lệnh: { t:'move', n } { t:'turnr', n } { t:'turnl', n } { t:'turnrand', a, b } { t:'setdir', n } { t:'goto', x, y } { t:'gotorand' } { t:'toward', with }
 *   { t:'bounce' } { t:'say', text, secs } { t:'sayval', a } { t:'size', n } { t:'grow', n } { t:'costume', emoji } { t:'show' } { t:'hide' }
 *   { t:'sound', s } { t:'note', n, beats } { t:'repeat', n, body } { t:'forever', body } { t:'wait', secs } { t:'if', c, body, else } { t:'stopall' }
 *   { t:'setvar', name, op:'set'|'add'|'sub'|'mul'|'rand', a, b } { t:'changevar', name, a }
 * Giá trị a, b: { n: số } hoặc { v: 'tên biến' }. Điều kiện c: { k:'edge' } { k:'touch', with:idNhânVật } { k:'key', key } { k:'cmp', op:'gt'|'lt'|'eq', a, b }. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.OplaStudio = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const STAGE = { w: 400, h: 300 };
  const LIM = { sprites: 5, scripts: 8, blocks: 400, depth: 4, repeat: 100, wait: 10, vars: 5, text: 40, name: 12, bytes: 24000, threads: 60 };
  const EMOJIS = ['🐱', '🐭', '🐶', '🐰', '🐸', '🦊', '🐼', '🐯', '🤖', '🚀', '⭐', '🍎', '🌟', '🎈', '🚗', '🐟'];
  const BGS = { sky: '#bfe6ff', grass: '#c9efb0', sea: '#7fd0e6', night: '#1f2350', room: '#ffe9c7', white: '#ffffff' };
  const BG_NAMES = { sky: 'Trời xanh', grass: 'Cỏ', sea: 'Biển', night: 'Ban đêm', room: 'Trong nhà', white: 'Trắng' };
  const KEYS = { space: 'cách', up: '↑', down: '↓', left: '←', right: '→', a: 'A', d: 'D', s: 'S', w: 'W' };
  const SOUNDS = { meow: 'meo meo', woof: 'gâu gâu', pop: 'bốp', boing: 'bùng', tada: 'ta-đa' };
  const NOTES = ['Đô', 'Rê', 'Mi', 'Pha', 'Sol', 'La', 'Si', 'Đô cao'];
  const NOTE_HZ = [261.63, 293.66, 329.63, 349.23, 392, 440, 493.88, 523.25];
  const CATS = [
    { id: 'event', name: 'Sự kiện', color: '#f2b705' }, { id: 'motion', name: 'Chuyển động', color: '#3b82f6' },
    { id: 'looks', name: 'Giao diện', color: '#8b5cf6' }, { id: 'sound', name: 'Âm thanh', color: '#d946ef' },
    { id: 'control', name: 'Điều khiển', color: '#f59e0b' }, { id: 'sense', name: 'Cảm biến', color: '#06b6d4' },
    { id: 'vars', name: 'Biến số', color: '#f97316' }, { id: 'calc', name: 'Phép tính', color: '#22c55e' }
  ];
  const HATS = ['flag', 'key', 'click'];
  const N = v => ({ n: v });
  /* các khối có sẵn trong bảng khối lệnh; thứ tự theo nhóm. mk() tạo khối mới với giá trị mặc định */
  const PALETTE = {
    event: [{ t: 'flag' }, { t: 'key', key: 'space' }, { t: 'click' }],
    motion: [{ t: 'move', n: 10 }, { t: 'turnr', n: 15 }, { t: 'turnl', n: 15 }, { t: 'setdir', n: 90 }, { t: 'goto', x: 0, y: 0 }, { t: 'gotorand' }, { t: 'toward', with: '' }, { t: 'turnrand', a: -20, b: 20 }, { t: 'bounce' }],
    looks: [{ t: 'say', text: 'Xin chào!', secs: 2 }, { t: 'say', text: 'Xin chào!', secs: 0 }, { t: 'size', n: 100 }, { t: 'grow', n: 10 }, { t: 'costume', emoji: '🐱' }, { t: 'show' }, { t: 'hide' }],
    sound: [{ t: 'sound', s: 'meow' }, { t: 'note', n: 0, beats: 1 }],
    control: [{ t: 'repeat', n: 10, body: [] }, { t: 'forever', body: [] }, { t: 'wait', secs: 1 }, { t: 'if', c: { k: 'edge' }, body: [], else: [] }, { t: 'stopall' }],
    sense: [{ t: 'if', c: { k: 'edge' }, body: [], else: [] }, { t: 'if', c: { k: 'touch', with: '' }, body: [], else: [] }, { t: 'if', c: { k: 'key', key: 'space' }, body: [], else: [] }],
    vars: [{ t: 'setvar', name: '', op: 'set', a: N(0) }, { t: 'changevar', name: '', a: N(1) }, { t: 'sayval', a: N(0) }],
    calc: [{ t: 'setvar', name: '', op: 'add', a: N(1), b: N(2) }, { t: 'setvar', name: '', op: 'mul', a: N(2), b: N(3) }, { t: 'setvar', name: '', op: 'rand', a: N(1), b: N(10) }, { t: 'if', c: { k: 'cmp', op: 'gt', a: N(0), b: N(5) }, body: [], else: [] }]
  };
  const catOf = t => { for (const c of CATS) if (PALETTE[c.id].some(b => b.t === t)) return c.id; return 'control'; };
  const clone = o => JSON.parse(JSON.stringify(o));
  const mkBlock = proto => clone(proto);

  const isStr = (v, n) => typeof v === 'string' && v.length <= n;
  const isNum = v => typeof v === 'number' && Number.isFinite(v);
  const clean = (s, n) => String(s).replace(/[\u0000-\u001f\u007f-\u009f​-‏‪-‮⁠-⁯﻿<>]/g, '').slice(0, n);
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  /* kiểm tra dự án (cả khi đọc từ hồ sơ). Trả về chuỗi lỗi hoặc ''. */
  function check(p) {
    if (!p || typeof p !== 'object' || p.v !== 1) return 'Dự án không đúng khuôn dạng.';
    if (!BGS[p.bg]) return 'Nền không hợp lệ.';
    if (!Array.isArray(p.vars) || p.vars.length > LIM.vars || !p.vars.every(v => isStr(v, LIM.name) && v.length)) return 'Biến không hợp lệ.';
    if (new Set(p.vars).size !== p.vars.length) return 'Tên biến bị trùng.';
    if (!Array.isArray(p.sprites) || !p.sprites.length || p.sprites.length > LIM.sprites) return 'Số nhân vật phải từ 1 đến ' + LIM.sprites + '.';
    const ids = new Set(p.sprites.map(s => s && s.id));
    if (ids.size !== p.sprites.length) return 'Mã nhân vật bị trùng.';
    let total = 0;
    const val = a => a && typeof a === 'object' && ((isNum(a.n) && Math.abs(a.n) <= 100000) || (isStr(a.v, LIM.name) && p.vars.includes(a.v)));
    const cond = c => {
      if (!c || typeof c !== 'object') return false;
      if (c.k === 'edge') return true;
      if (c.k === 'touch') return ids.has(c.with);
      if (c.k === 'key') return !!KEYS[c.key];
      if (c.k === 'cmp') return ['gt', 'lt', 'eq'].includes(c.op) && val(c.a) && val(c.b);
      return false;
    };
    function blocks(list, depth) {
      if (!Array.isArray(list)) return 'Khối lệnh sai.';
      for (const b of list) {
        if (!b || typeof b !== 'object') return 'Khối lệnh sai.';
        if (++total > LIM.blocks) return 'Có quá nhiều khối lệnh (tối đa ' + LIM.blocks + ').';
        const ok = (() => {
          switch (b.t) {
            case 'move': case 'turnr': case 'turnl': case 'setdir': case 'grow': return isNum(b.n) && Math.abs(b.n) <= 1000;
            case 'size': return isNum(b.n) && b.n >= 10 && b.n <= 300;
            case 'turnrand': return isNum(b.a) && isNum(b.b) && Math.abs(b.a) <= 360 && Math.abs(b.b) <= 360;
            case 'goto': return isNum(b.x) && isNum(b.y) && Math.abs(b.x) <= 1000 && Math.abs(b.y) <= 1000;
            case 'gotorand': case 'bounce': case 'show': case 'hide': case 'stopall': return true;
            case 'toward': return ids.has(b.with);
            case 'say': return isStr(b.text, LIM.text) && isNum(b.secs) && b.secs >= 0 && b.secs <= LIM.wait;
            case 'sayval': return val(b.a);
            case 'costume': return EMOJIS.includes(b.emoji);
            case 'sound': return !!SOUNDS[b.s];
            case 'note': return Number.isInteger(b.n) && b.n >= 0 && b.n < NOTES.length && isNum(b.beats) && b.beats > 0 && b.beats <= 4;
            case 'wait': return isNum(b.secs) && b.secs >= 0 && b.secs <= LIM.wait;
            case 'setvar': return p.vars.includes(b.name) && ['set', 'add', 'sub', 'mul', 'rand'].includes(b.op) && val(b.a) && (b.op === 'set' || val(b.b));
            case 'changevar': return p.vars.includes(b.name) && val(b.a);
            case 'repeat': return Number.isInteger(b.n) && b.n >= 1 && b.n <= LIM.repeat;
            case 'forever': return true;
            case 'if': return cond(b.c);
            default: return false;
          }
        })();
        if (!ok) return 'Khối "' + (b && b.t) + '" chưa điền đúng.';
        if (b.t === 'repeat' || b.t === 'forever' || b.t === 'if') {
          if (depth >= LIM.depth) return 'Các khối lồng nhau nhiều quá.';
          const e = blocks(b.body, depth + 1) || (b.t === 'if' ? blocks(b.else || [], depth + 1) : '');
          if (e) return e;
        } else if (b.body || b.else) return 'Khối không có phần bên trong.';
      }
      return '';
    }
    for (const s of p.sprites) {
      if (!s || typeof s !== 'object' || !isStr(s.id, 12) || !s.id || !isStr(s.name, LIM.name) || !EMOJIS.includes(s.emoji)) return 'Nhân vật không hợp lệ.';
      if (![s.x, s.y, s.dir, s.size].every(isNum) || Math.abs(s.x) > STAGE.w || Math.abs(s.y) > STAGE.h || s.size < 10 || s.size > 300) return 'Vị trí hoặc kích cỡ nhân vật không hợp lệ.';
      if (!Array.isArray(s.scripts) || s.scripts.length > LIM.scripts) return 'Mỗi nhân vật có tối đa ' + LIM.scripts + ' đoạn lệnh.';
      for (const sc of s.scripts) {
        if (!sc || !sc.hat || !HATS.includes(sc.hat.t) || (sc.hat.t === 'key' && !KEYS[sc.hat.key])) return 'Khối mở đầu không hợp lệ.';
        const e = blocks(sc.body, 0); if (e) return e;
      }
    }
    if (JSON.stringify(p).length > LIM.bytes) return 'Dự án dài quá.';
    return '';
  }
  /* làm sạch văn bản do bé gõ trong dự án (trước khi kiểm tra và lưu) */
  function sanitize(p) {
    const q = clone(p);
    (function walk(x) { if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === 'object') { for (const k of Object.keys(x)) { if (typeof x[k] === 'string') x[k] = clean(x[k], k === 'text' ? LIM.text : 40); else walk(x[k]); } } })(q);
    return q;
  }
  const emptyProject = () => ({ v: 1, bg: 'sky', vars: [], sprites: [{ id: 's1', name: 'Mèo', emoji: '🐱', x: 0, y: 0, dir: 90, size: 100, scripts: [] }] });

  const SAMPLES = [
    { id: 'star', name: 'Bắt sao', text: 'Dùng các phím mũi tên để mèo bắt ngôi sao. Mỗi lần bắt được, điểm tăng 1.',
      project: { v: 1, bg: 'night', vars: ['điểm'], sprites: [
        { id: 'cat', name: 'Mèo', emoji: '🐱', x: -120, y: -90, dir: 90, size: 100, scripts: [
          { hat: { t: 'flag' }, body: [{ t: 'goto', x: -120, y: -90 }, { t: 'setvar', name: 'điểm', op: 'set', a: N(0) }, { t: 'say', text: 'Bắt ngôi sao nào!', secs: 2 }] },
          { hat: { t: 'key', key: 'right' }, body: [{ t: 'setdir', n: 90 }, { t: 'move', n: 14 }] },
          { hat: { t: 'key', key: 'left' }, body: [{ t: 'setdir', n: 270 }, { t: 'move', n: 14 }] },
          { hat: { t: 'key', key: 'up' }, body: [{ t: 'setdir', n: 0 }, { t: 'move', n: 14 }] },
          { hat: { t: 'key', key: 'down' }, body: [{ t: 'setdir', n: 180 }, { t: 'move', n: 14 }] }] },
        { id: 'star', name: 'Sao', emoji: '⭐', x: 100, y: 80, dir: 90, size: 80, scripts: [
          { hat: { t: 'flag' }, body: [{ t: 'gotorand' }, { t: 'forever', body: [{ t: 'if', c: { k: 'touch', with: 'cat' }, body: [{ t: 'changevar', name: 'điểm', a: N(1) }, { t: 'sound', s: 'pop' }, { t: 'gotorand' }], else: [] }] }] }] }] } },
    { id: 'chase', name: 'Mèo đuổi chuột', text: 'Chuột chạy lung tung và bật lại khi chạm cạnh. Mèo đuổi theo chuột. Mèo bắt được thì dừng lại.',
      project: { v: 1, bg: 'grass', vars: [], sprites: [
        { id: 'mouse', name: 'Chuột', emoji: '🐭', x: 100, y: 60, dir: 45, size: 80, scripts: [
          { hat: { t: 'flag' }, body: [{ t: 'forever', body: [{ t: 'move', n: 4 }, { t: 'if', c: { k: 'edge' }, body: [{ t: 'bounce' }], else: [] }, { t: 'turnrand', a: -12, b: 12 }] }] }] },
        { id: 'cat', name: 'Mèo', emoji: '🐱', x: -140, y: -90, dir: 90, size: 100, scripts: [
          { hat: { t: 'flag' }, body: [{ t: 'forever', body: [{ t: 'toward', with: 'mouse' }, { t: 'move', n: 2 }, { t: 'if', c: { k: 'touch', with: 'mouse' }, body: [{ t: 'say', text: 'Bắt được rồi!', secs: 1 }, { t: 'sound', s: 'meow' }, { t: 'stopall' }], else: [] }] }] }] }] } },
    { id: 'dance', name: 'Nhảy múa', text: 'Bấm cờ xanh để robot nhảy theo nhạc. Bấm vào robot để đổi kích cỡ.',
      project: { v: 1, bg: 'room', vars: [], sprites: [
        { id: 'bot', name: 'Robot', emoji: '🤖', x: 0, y: 0, dir: 90, size: 100, scripts: [
          { hat: { t: 'flag' }, body: [{ t: 'repeat', n: 4, body: [{ t: 'note', n: 0, beats: 0.5 }, { t: 'move', n: 30 }, { t: 'note', n: 2, beats: 0.5 }, { t: 'move', n: -30 }, { t: 'note', n: 4, beats: 0.5 }, { t: 'turnr', n: 90 }, { t: 'note', n: 7, beats: 0.5 }] }, { t: 'say', text: 'Ta-đa!', secs: 2 }] },
          { hat: { t: 'click' }, body: [{ t: 'grow', n: 20 }, { t: 'sound', s: 'boing' }] }] }] } }
  ];

  /* ---------------- trình chạy ---------------- */
  const FRAME = { frame: true };
  class Runtime {
    constructor(project, opts) {
      opts = opts || {};
      this.proj = project; this.host = opts.host || {}; this.rand = opts.random || Math.random;
      this.t = 0; this.threads = []; this.sprites = []; this.vars = {};
      this.reset();
    }
    reset() {
      this.threads = []; this.t = 0; this.vars = {};
      this.proj.vars.forEach(v => { this.vars[v] = 0; });
      this.sprites = this.proj.sprites.map(s => ({ id: s.id, name: s.name, emoji: s.emoji, x: s.x, y: s.y, dir: s.dir, size: s.size, visible: true, say: null, scripts: s.scripts }));
    }
    sprite(id) { return this.sprites.find(s => s.id === id); }
    radius(s) { return 20 * s.size / 100; }
    place(s, x, y) { const r = this.radius(s); s.x = clamp(x, -STAGE.w / 2 + r, STAGE.w / 2 - r); s.y = clamp(y, -STAGE.h / 2 + r, STAGE.h / 2 - r); }
    touchingEdge(s) { const r = this.radius(s); return Math.abs(s.x) >= STAGE.w / 2 - r - 0.01 || Math.abs(s.y) >= STAGE.h / 2 - r - 0.01; }
    touching(a, b) { return a !== b && a.visible && b.visible && Math.hypot(a.x - b.x, a.y - b.y) < this.radius(a) + this.radius(b); }
    spawn(s, sc) {
      if (this.threads.length >= LIM.threads) return;
      this.threads.push({ sp: s, gen: this.exec(s, sc.body), wake: 0, done: false });
    }
    start() { this.reset(); this.sprites.forEach(s => s.scripts.forEach(sc => { if (sc.hat.t === 'flag') this.spawn(s, sc); })); }
    stop() { this.threads = []; this.sprites.forEach(s => { s.say = null; }); }
    pressKey(key) { this.sprites.forEach(s => s.scripts.forEach(sc => { if (sc.hat.t === 'key' && sc.hat.key === key) this.spawn(s, sc); })); this.keys = this.keys || {}; }
    clickSprite(id) { const s = this.sprite(id); if (s) s.scripts.forEach(sc => { if (sc.hat.t === 'click') this.spawn(s, sc); }); }
    setKey(key, down) { this.keys = this.keys || {}; this.keys[key] = !!down; }
    running() { return this.threads.length > 0; }
    val(a) { return a.v !== undefined ? (this.vars[a.v] || 0) : a.n; }
    test(s, c) {
      if (c.k === 'edge') return this.touchingEdge(s);
      if (c.k === 'touch') { const o = this.sprite(c.with); return !!o && this.touching(s, o); }
      if (c.k === 'key') return !!(this.keys && this.keys[c.key]);
      const a = this.val(c.a), b = this.val(c.b);
      return c.op === 'gt' ? a > b : c.op === 'lt' ? a < b : a === b;
    }
    *exec(s, list) {
      for (const b of list) {
        switch (b.t) {
          case 'move': { const r = b.n, a = s.dir * Math.PI / 180; this.place(s, s.x + r * Math.sin(a), s.y + r * Math.cos(a)); break; }
          case 'turnr': s.dir = ((s.dir + b.n) % 360 + 360) % 360; break;
          case 'turnl': s.dir = ((s.dir - b.n) % 360 + 360) % 360; break;
          case 'turnrand': s.dir = ((s.dir + b.a + this.rand() * (b.b - b.a)) % 360 + 360) % 360; break;
          case 'setdir': s.dir = ((b.n % 360) + 360) % 360; break;
          case 'goto': this.place(s, b.x, b.y); break;
          case 'gotorand': this.place(s, (this.rand() - .5) * STAGE.w, (this.rand() - .5) * STAGE.h); break;
          case 'toward': { const o = this.sprite(b.with); if (o && o !== s) s.dir = ((Math.atan2(o.x - s.x, o.y - s.y) * 180 / Math.PI) % 360 + 360) % 360; break; }
          case 'bounce': {
            if (!this.touchingEdge(s)) break;
            const r = this.radius(s), sideX = Math.abs(s.x) >= STAGE.w / 2 - r - 0.01, sideY = Math.abs(s.y) >= STAGE.h / 2 - r - 0.01;
            if (sideX) s.dir = 360 - s.dir; if (sideY) s.dir = 180 - s.dir;
            s.dir = ((s.dir % 360) + 360) % 360; break;
          }
          case 'say': {
            const sy = { text: b.text }; s.say = sy;
            if (b.secs > 0) { yield { wait: b.secs * 1000 }; if (s.say === sy) s.say = null; }
            break;
          }
          case 'sayval': s.say = { text: String(Math.round(this.val(b.a) * 100) / 100) }; break;
          case 'size': s.size = clamp(b.n, 10, 300); this.place(s, s.x, s.y); break;
          case 'grow': s.size = clamp(s.size + b.n, 10, 300); this.place(s, s.x, s.y); break;
          case 'costume': s.emoji = b.emoji; break;
          case 'show': s.visible = true; break;
          case 'hide': s.visible = false; break;
          case 'sound': if (this.host.sound) this.host.sound(b.s); break;
          case 'note': if (this.host.note) this.host.note(NOTE_HZ[b.n], b.beats * 450); yield { wait: b.beats * 450 }; break;
          case 'wait': yield { wait: b.secs * 1000 }; break;
          case 'repeat': for (let i = 0; i < b.n; i++) { yield* this.exec(s, b.body); yield FRAME; } break;
          case 'forever': for (;;) { yield* this.exec(s, b.body); yield FRAME; }
          case 'if': yield* this.exec(s, this.test(s, b.c) ? b.body : (b.else || [])); break;
          case 'stopall': this.stop(); return;
          case 'setvar': {
            const a = this.val(b.a), c = b.b ? this.val(b.b) : 0;
            this.vars[b.name] = b.op === 'set' ? a : b.op === 'add' ? a + c : b.op === 'sub' ? a - c : b.op === 'mul' ? a * c
              : Math.floor(Math.min(a, c) + this.rand() * (Math.abs(c - a) + 1));
            break;
          }
          case 'changevar': this.vars[b.name] = (this.vars[b.name] || 0) + this.val(b.a); break;
        }
        if (!this.threads.length) return;
      }
    }
    /* chạy dt mili giây (mỗi lần gọi mỗi đoạn lệnh đi tối đa tới chỗ nghỉ kế tiếp) */
    tick(dt) {
      this.t += dt;
      for (const th of this.threads.slice()) {
        if (th.done || this.t < th.wake) continue;
        let r;
        try { r = th.gen.next(); } catch (e) { th.done = true; continue; }
        if (r.done) th.done = true;
        else if (r.value && r.value.wait) th.wake = this.t + r.value.wait;
        else th.wake = this.t;
      }
      this.threads = this.threads.filter(t => !t.done);
      this.sprites.forEach(s => { if (s.say && s.say.until && this.t > s.say.until) s.say = null; });
    }
  }
  return { STAGE, LIM, EMOJIS, BGS, BG_NAMES, KEYS, SOUNDS, NOTES, NOTE_HZ, CATS, PALETTE, SAMPLES, check, sanitize, emptyProject, catOf, mkBlock, Runtime };
});
