/* Lớp Lập trình cho OplaKid: bé xếp khối lệnh để điều khiển Robot đi tới ngôi sao và lá cờ.
 * Dùng chung cho trình duyệt (window.OplaCode) và Node (require) để kiểm tra bằng node tests/code.test.js.
 * Đây là bộ chạy khối lệnh tự viết, không dùng mã, tên hay hình của phần mềm nào khác.
 * Chương trình là một danh sách khối, mỗi khối là một đối tượng:
 *   { t: 'go' }  { t: 'left' }  { t: 'right' }                 đi 1 ô, quay trái, quay phải
 *   { t: 'repeat', n: 2..20, body: [...] }                       lặp n lần
 *   { t: 'if', c: 'clear' | 'wall', body: [...], else: [...] }  nếu phía trước đi được (hoặc có tường) thì ..., không thì ...
 * Hướng: 0 lên, 1 sang phải, 2 xuống, 3 sang trái. Ô (x, y): x là cột, y là hàng, (0, 0) ở góc trên bên trái. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.OplaCode = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
  const MAX_STEPS = 400, MAX_DEPTH = 3, MAX_BLOCKS = 40, MAX_REPEAT = 20;
  const go = { t: 'go' }, L = { t: 'left' }, Rt = { t: 'right' };
  const rep = (n, ...body) => ({ t: 'repeat', n, body });
  const iff = (c, body, els) => ({ t: 'if', c, body, else: els || [] });

  /* Mỗi bài: lưới w × h, robot bắt đầu ở start, phải nhặt hết stars rồi tới goal. walls là các ô có tường.
   * blocks: các khối được dùng. sol: một lời giải mẫu (test kiểm tra lời giải này thắng). */
  const LEVELS = [
    { id: 1, title: 'Đi thẳng', w: 5, h: 1, start: { x: 0, y: 0, d: 1 }, goal: { x: 3, y: 0 }, stars: [], walls: [], blocks: ['go'],
      text: 'Robot cần đi tới lá cờ 🏁. Kéo khối "Đi 1 ô" vào chương trình rồi bấm Chạy.', sol: [go, go, go] },
    { id: 2, title: 'Rẽ góc', w: 4, h: 3, start: { x: 0, y: 2, d: 1 }, goal: { x: 2, y: 0 }, stars: [], walls: [], blocks: ['go', 'left', 'right'],
      text: 'Robot cần rẽ để lên được chỗ lá cờ. Dùng khối quay trái hoặc quay phải nhé.', sol: [go, go, L, go, go] },
    { id: 3, title: 'Nhặt sao', w: 5, h: 3, start: { x: 0, y: 0, d: 1 }, goal: { x: 4, y: 2 }, stars: [{ x: 2, y: 0 }, { x: 4, y: 1 }], walls: [], blocks: ['go', 'left', 'right'],
      text: 'Nhặt hết các ngôi sao ⭐ trên đường rồi mới tới lá cờ.', sol: [go, go, go, go, Rt, go, go] },
    { id: 4, title: 'Lặp lại', w: 8, h: 1, start: { x: 0, y: 0, d: 1 }, goal: { x: 7, y: 0 }, stars: [], walls: [], blocks: ['go', 'repeat'], need: 'repeat', maxBlocks: 2,
      text: 'Đường dài quá! Dùng khối "Lặp lại" để không phải kéo nhiều khối "Đi 1 ô". Em chỉ được dùng 2 khối.', sol: [rep(7, go)] },
    { id: 5, title: 'Đường vòng', w: 5, h: 4, start: { x: 0, y: 0, d: 1 }, goal: { x: 0, y: 3 }, stars: [{ x: 4, y: 0 }, { x: 4, y: 3 }],
      walls: [{ x: 1, y: 1 }, { x: 2, y: 1 }, { x: 3, y: 1 }, { x: 1, y: 2 }, { x: 2, y: 2 }, { x: 3, y: 2 }], blocks: ['go', 'left', 'right', 'repeat'], need: 'repeat',
      text: 'Có bức tường 🧱 ở giữa. Robot phải đi vòng quanh, nhặt hai ngôi sao rồi tới lá cờ. Dùng khối "Lặp lại" cho gọn.', sol: [rep(4, go), Rt, rep(3, go), Rt, rep(4, go)] },
    { id: 6, title: 'Cầu thang', w: 4, h: 4, start: { x: 0, y: 0, d: 1 }, goal: { x: 3, y: 3 }, stars: [{ x: 2, y: 1 }],
      walls: [{ x: 2, y: 0 }, { x: 3, y: 0 }, { x: 3, y: 1 }, { x: 0, y: 1 }, { x: 0, y: 2 }, { x: 0, y: 3 }, { x: 1, y: 2 }, { x: 1, y: 3 }, { x: 2, y: 3 }], blocks: ['go', 'left', 'right', 'repeat'], need: 'repeat', maxBlocks: 6,
      text: 'Đường đi giống cầu thang. Em tìm ra một nhóm khối cứ lặp đi lặp lại nhé.', sol: [rep(3, go, Rt, go, L)] },
    { id: 7, title: 'Nếu có tường', w: 4, h: 4, start: { x: 0, y: 0, d: 1 }, goal: { x: 3, y: 3 }, stars: [], walls: [], blocks: ['go', 'right', 'repeat', 'if'], need: 'if',
      text: 'Khối "Nếu" giúp robot tự chọn. Nếu phía trước đi được thì đi, không thì quay phải. Hãy lặp lại khối này nhiều lần.', sol: [rep(8, iff('clear', [go], [Rt]))] },
    { id: 8, title: 'Đi vòng quanh sân', w: 5, h: 5, start: { x: 0, y: 0, d: 1 }, goal: { x: 0, y: 2 }, stars: [{ x: 2, y: 0 }, { x: 4, y: 2 }, { x: 2, y: 4 }], walls: [], blocks: ['go', 'right', 'repeat', 'if'], need: 'if',
      text: 'Robot đi men theo mép sân, nhặt ba ngôi sao rồi dừng ở lá cờ. Dùng khối "Nếu" và "Lặp lại" cùng nhau.', sol: [rep(17, iff('clear', [go], [Rt]))] }
  ];

  const isWall = (lv, x, y) => x < 0 || y < 0 || x >= lv.w || y >= lv.h || lv.walls.some(c => c.x === x && c.y === y);

  function count(prog) { let n = 0; for (const b of prog) { n++; if (b.body) n += count(b.body); if (b.else) n += count(b.else); } return n; }
  function uses(prog, t) { return prog.some(b => b.t === t || (b.body && uses(b.body, t)) || (b.else && uses(b.else, t))); }
  const NAMES = { go: 'Đi 1 ô', left: 'Quay trái', right: 'Quay phải', repeat: 'Lặp lại', if: 'Nếu' };
  /* kiểm tra chương trình có hợp lệ với bài này không; trả về chuỗi lỗi hoặc '' */
  function check(lv, prog, depth) {
    depth = depth || 0;
    if (!Array.isArray(prog)) return 'Chương trình sai.';
    if (depth === 0 && count(prog) > MAX_BLOCKS) return 'Chương trình dài quá.';
    for (const b of prog) {
      if (!b || !NAMES[b.t]) return 'Khối lạ.';
      if (!lv.blocks.includes(b.t)) return 'Bài này chưa dùng khối "' + NAMES[b.t] + '".';
      if (b.t === 'repeat') { if (!Number.isInteger(b.n) || b.n < 1 || b.n > MAX_REPEAT) return 'Số lần lặp từ 1 đến ' + MAX_REPEAT + '.'; }
      if (b.t === 'if' && b.c !== 'clear' && b.c !== 'wall') return 'Điều kiện sai.';
      if (b.t === 'repeat' || b.t === 'if') {
        if (depth >= MAX_DEPTH) return 'Các khối lồng nhau nhiều quá.';
        const e = check(lv, b.body, depth + 1) || (b.t === 'if' ? check(lv, b.else || [], depth + 1) : '');
        if (e) return e;
      }
    }
    return '';
  }

  /* chạy chương trình. Trả về { states, win, reason }.
   * states[0] là lúc bắt đầu; mỗi bước (đi, quay) thêm một phần tử { x, y, d, got } (got: số sao đã nhặt).
   * reason: 'win' thắng; 'bump' đụng tường; 'end' chạy hết mà chưa tới cờ; 'stars' tới cờ nhưng còn thiếu sao; 'limit' chạy quá lâu */
  function run(lv, prog) {
    const err = check(lv, prog); if (err) return { states: [], win: false, reason: 'invalid', error: err };
    let { x, y, d } = lv.start; const left = new Set(lv.stars.map(s => s.x + ',' + s.y)); const total = lv.stars.length;
    const states = [{ x, y, d, got: 0 }]; let steps = 0, result = null;
    const push = () => states.push({ x, y, d, got: total - left.size });
    const winNow = () => x === lv.goal.x && y === lv.goal.y && left.size === 0;
    const front = () => [x + DX[d], y + DY[d]];
    function exec(list) {
      for (const b of list) {
        if (result) return;
        if (b.t === 'repeat') { for (let i = 0; i < b.n && !result; i++) exec(b.body); continue; }
        if (b.t === 'if') { const [fx, fy] = front(), w = isWall(lv, fx, fy); exec((b.c === 'wall' ? w : !w) ? b.body : (b.else || [])); continue; }
        if (++steps > MAX_STEPS) { result = 'limit'; return; }
        if (b.t === 'left') d = (d + 3) % 4;
        else if (b.t === 'right') d = (d + 1) % 4;
        else { const [nx, ny] = front(); if (isWall(lv, nx, ny)) { result = 'bump'; return; } x = nx; y = ny; left.delete(x + ',' + y); }
        push();
        if (winNow()) { result = 'win'; return; }
      }
    }
    exec(prog);
    if (!result) result = (x === lv.goal.x && y === lv.goal.y) ? 'stars' : 'end';
    return { states, win: result === 'win', reason: result };
  }
  /* bài được tính là xong khi thắng, đủ số khối cho phép và có dùng khối bài yêu cầu */
  function solved(lv, prog) {
    const r = run(lv, prog);
    if (!r.win) return { ok: false, reason: r.reason, run: r };
    if (lv.maxBlocks && count(prog) > lv.maxBlocks) return { ok: false, reason: 'long', run: r };
    if (lv.need && !uses(prog, lv.need)) return { ok: false, reason: 'need', run: r };
    return { ok: true, reason: 'win', run: r };
  }
  const MESSAGES = {
    win: 'Giỏi quá! Robot đã tới lá cờ. 🎉',
    bump: 'Úi! Robot đụng tường rồi. Em kiểm tra lại các khối nhé.',
    end: 'Robot chưa tới lá cờ. Em thêm khối hoặc sửa lại nhé.',
    stars: 'Robot tới cờ rồi nhưng còn sót sao ⭐. Em đi qua hết các ngôi sao nhé.',
    limit: 'Robot đi mãi không dừng. Em kiểm tra lại số lần lặp nhé.',
    long: 'Em làm được rồi, nhưng dùng nhiều khối quá. Thử dùng ít khối hơn nhé.',
    need: 'Em làm được rồi! Bài này muốn em thử dùng khối mới. Em làm lại nhé.',
    invalid: 'Chương trình chưa đúng.'
  };
  return { LEVELS, NAMES, MESSAGES, run, solved, check, count, uses, isWall, DX, DY, MAX_BLOCKS, MAX_REPEAT, MAX_DEPTH, MAX_STEPS };
});
