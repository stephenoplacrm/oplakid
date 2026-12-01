'use strict';
/* Kiểm tra luật cờ tướng (public/xiangqi.js): perft thế đầu, từng loại quân, hai tướng đối mặt, chiếu bí, hết nước đi, hoà, ghi nước đi, máy chơi cờ.
 * Chạy: node tests/xiangqi.test.js */
const assert = require('assert');
const X = require('../public/xiangqi.js');
const { Pos, bestMove } = X;
const sq = (r, c) => r * 9 + c;

function perft(pos, d) {
  if (d === 0) return 1;
  let n = 0;
  for (const m of pos.legal()) { pos.make(m); n += perft(pos, d - 1); pos.undo(); }
  return n;
}
{
  /* số nước đi từ thế đầu: 44, 1920, 79666, 3290240 (số chuẩn của cờ tướng) */
  const pos = Pos.start(), want = [44, 1920, 79666, 3290240];
  want.forEach((w, i) => assert.strictEqual(perft(pos, i + 1), w, 'perft độ sâu ' + (i + 1)));
  assert.strictEqual(pos.fen(), X.START_FEN, 'đi rồi lùi phải về đúng thế cũ');
  console.log('perft ok: 44, 1920, 79666, 3290240');
}

const movesOf = (fen, r, c) => { const p = Pos.fromFEN(fen); return p.legal().filter(m => m.f === sq(r, c)).map(m => [(m.t / 9) | 0, m.t % 9]); };
const has = (list, r, c) => list.some(x => x[0] === r && x[1] === c);

/* tướng chỉ ở trong cung, hai tướng không được đối mặt */
{
  const p = Pos.fromFEN('3k5/9/9/9/9/9/9/9/9/4K4 w - - 0 1');
  const ms = p.legal().map(m => [(m.t / 9) | 0, m.t % 9]);
  assert.strictEqual(ms.length, 2, 'tướng đỏ chỉ đi được 2 chỗ (cột 3 sẽ đối mặt tướng đen)');
  assert(has(ms, 9, 5) && has(ms, 8, 4) && !has(ms, 9, 3));
  assert.strictEqual(Pos.fromFEN('4k4/9/9/9/9/9/9/9/9/3K5 w - - 0 1').legal().filter(m => m.t % 9 === 4).length, 0, 'không được bước vào cột có tướng đối mặt');
}
/* mã bị cản chân */
{
  const f = '3k5/9/9/9/9/9/9/9/1P7/1N2K4 w - - 0 1';
  const ms = movesOf(f, 9, 1);
  assert.strictEqual(ms.length, 1); assert(has(ms, 8, 3), 'mã chỉ còn nước sang (8,3)');
  assert.strictEqual(movesOf('3k5/9/9/9/9/9/9/9/9/1N2K4 w - - 0 1', 9, 1).length, 3, 'mã ở góc dưới có 3 nước');
}
/* tượng bị chặn mắt và không qua sông */
{
  const ms = movesOf('3k5/9/9/9/9/9/9/9/3P5/2B1K4 w - - 0 1', 9, 2);
  assert.strictEqual(ms.length, 1); assert(has(ms, 7, 0), 'mắt (8,3) bị chặn nên chỉ còn sang (7,0)');
  const r = movesOf('3k5/9/9/9/9/9/9/4B4/9/4K4 w - - 0 1', 7, 4);
  assert(!r.some(x => x[0] < 5), 'tượng đỏ không được qua sông');
  assert.strictEqual(r.length, 4, 'tượng giữa bàn có 4 nước');
}
/* sĩ chỉ đi chéo trong cung */
{
  const ms = movesOf('3k5/9/9/9/9/9/9/9/9/3AK4 w - - 0 1', 9, 3);
  assert.strictEqual(ms.length, 1); assert(has(ms, 8, 4));
  assert.strictEqual(movesOf('4k4/9/9/9/9/9/9/9/3KA4/9 w - - 0 1', 8, 4).length, 4, 'sĩ ở giữa cung có 4 nước chéo');
}
/* pháo: đi như xe, ăn phải nhảy qua đúng một quân */
{
  const one = '3k5/1r7/9/9/9/1P7/9/1C7/9/5K3 w - - 0 1';
  assert(has(movesOf(one, 7, 1), 1, 1), 'pháo ăn được khi có đúng một quân chắn');
  assert(!has(movesOf(one, 7, 1), 5, 1), 'không đi vào ô có quân mình');
  const two = '3k5/1r7/9/9/1p7/1P7/9/1C7/9/5K3 w - - 0 1';
  assert(!has(movesOf(two, 7, 1), 1, 1), 'có hai quân chắn thì không ăn được');
  assert(!has(movesOf('3k5/9/9/9/9/1P7/9/1C7/9/5K3 w - - 0 1', 7, 1), 4, 1), 'pháo không đi qua quân chắn khi không ăn');
    const mv = movesOf('3k5/9/9/9/9/9/9/1C7/9/5K3 w - - 0 1', 7, 1);
  assert(has(mv, 0, 1) && has(mv, 7, 8) && has(mv, 9, 1), 'pháo đi thẳng như xe khi không ăn');
}
/* xe */
{
  const mv = movesOf('3k5/9/9/9/9/9/1p7/1R7/9/5K3 w - - 0 1', 7, 1);
  assert(has(mv, 6, 1), 'xe ăn quân đầu tiên trên đường'); assert(!has(mv, 5, 1), 'xe không nhảy qua quân');
}
/* tốt: chưa qua sông chỉ tiến, qua sông được đi ngang, không bao giờ lùi */
{
  const f = '3k5/9/9/9/9/9/P8/9/9/5K3 w - - 0 1';
  assert.deepStrictEqual(movesOf(f, 6, 0), [[5, 0]]);
  const g = '3k5/9/9/9/P8/9/9/9/9/5K3 w - - 0 1';
  const mv = movesOf(g, 4, 0);
  assert.strictEqual(mv.length, 2); assert(has(mv, 3, 0) && has(mv, 4, 1));
  const b = Pos.fromFEN('3k5/9/9/9/9/p8/9/9/9/5K3 b - - 0 1').legal().filter(m => m.f === sq(5, 0)).map(m => [(m.t / 9) | 0, m.t % 9]);
  assert.strictEqual(b.length, 2, 'tốt đen qua sông (hàng 5) được tiến xuống và đi ngang'); assert(has(b, 6, 0) && has(b, 5, 1));
}
/* quân ghim: không được để tướng bị chiếu */
{
  const p = Pos.fromFEN('3k5/9/9/9/9/9/9/9/4R4/3K1r3 w - - 0 1');   // tướng đỏ (9,3) có xe ở (8,4); xe đen (9,5)
  const ms = p.legal();
  assert(ms.every(m => { p.make(m); const ok = !p.inCheck(1); p.undo(); return ok; }), 'mọi nước đi hợp lệ đều không để tướng bị chiếu');
}

/* chiếu bí, hết nước đi, hoà */
assert.strictEqual(Pos.fromFEN('R2k5/R8/9/9/9/9/9/9/9/4K4 b - - 0 1').status(), 'checkmate', 'hai xe chiếu bí');
assert.strictEqual(Pos.fromFEN('3k5/R8/9/9/9/4R4/9/9/9/5K3 b - - 0 1').status(), 'stalemate', 'hết nước đi, không bị chiếu, vẫn thua');
assert(Pos.fromFEN('R2k5/R8/9/9/9/9/9/9/9/4K4 b - - 0 1').inCheck(-1));
assert.strictEqual(Pos.fromFEN('3k5/9/9/9/9/9/9/9/9/R3K4 w - - 120 90').status(), 'fifty');
assert.strictEqual(Pos.fromFEN('3k5/9/9/9/9/9/9/9/9/4K4 w - - 0 1').status(), 'insufficient');
assert.strictEqual(Pos.start().status(), null);
{
  const p = Pos.start();
  const go = (f, t) => { const m = p.find(f, t); assert(m, 'nước đi sai ' + f + '→' + t); p.make(m); };
  for (let k = 0; k < 2; k++) { go(sq(9, 1), sq(7, 2)); go(sq(0, 1), sq(2, 2)); go(sq(7, 2), sq(9, 1)); go(sq(2, 2), sq(0, 1)); }
  assert.strictEqual(p.status(), 'repetition', 'lặp lại thế cờ 3 lần');
}

/* ghi nước đi */
{
  const p = Pos.start();
  assert.strictEqual(p.text(p.find(sq(7, 7), sq(7, 4))), 'Pháo 2 bình 5');
  assert.strictEqual(p.text(p.find(sq(9, 7), sq(7, 6))), 'Mã 2 tiến 3');
  assert.strictEqual(p.text(p.find(sq(6, 4), sq(5, 4))), 'Tốt 5 tiến 1');
  p.make(p.find(sq(7, 7), sq(7, 4)));
  assert.strictEqual(p.text(p.find(sq(2, 1), sq(2, 4))), 'Pháo 2 bình 5', 'đen đếm cột từ bên phải của đen');
  assert.strictEqual(p.text(p.find(sq(0, 1), sq(2, 2))), 'Mã 2 tiến 3');
}
assert.strictEqual(Pos.fromFEN(X.START_FEN).fen(), X.START_FEN);

/* hàm "có bị tấn công không" phải khớp cách tính từng nước đi, trên nhiều thế cờ ngẫu nhiên */
{
  let seed = 12345; const rnd = () => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  let checks = 0;
  for (let g = 0; g < 40; g++) {
    const p = Pos.start();
    for (let ply = 0; ply < 120; ply++) {
      for (const col of [1, -1]) {
        const k = p.kingSq(col); if (k < 0) continue;
        const brute = (() => {
          const saved = p.turn; p.turn = -col;
          const hit = p.pseudo().some(m => m.t === k); p.turn = saved;
          if (hit) return true;
          const o = p.kingSq(-col); if (o < 0 || o % 9 !== k % 9) return false;
          const lo = Math.min(o, k), hi = Math.max(o, k); for (let i = lo + 9; i < hi; i += 9) if (p.b[i]) return false;
          return true;
        })();
        assert.strictEqual(p.attacked(k, -col), brute, 'attacked sai ở ' + p.fen());
        checks++;
      }
      const ms = p.legal(); if (!ms.length) break;
      p.make(ms[Math.floor(rnd() * ms.length)]);
    }
  }
  console.log('attacked khớp cách tính từng nước:', checks, 'lần kiểm');
}

/* máy chơi cờ */
{
  const mate = 'R2k5/R8/9/9/9/9/9/9/9/4K4 b - - 0 1'.replace('R2k5/R8/9/9/9/9/9/9/9/4K4 b', '3k5/R8/9/9/9/9/1R7/9/9/4K4 w');
  for (const lv of [2, 3]) {
    const p = Pos.fromFEN(mate), m = bestMove(p, lv);
    p.make(m); assert(['checkmate', 'stalemate'].includes(p.status()), 'mức ' + lv + ' phải thấy nước thắng ngay (bên kia hết nước đi)');
  }
  for (const lv of [2, 3]) {
    const p = Pos.fromFEN('3k5/9/9/9/9/9/9/9/r8/R3K4 w - - 0 1'), m = bestMove(p, lv);
    assert(m && (m.t === sq(8, 0) || m.t === sq(9, 3)), 'mức ' + lv + ' phải ăn xe, hoặc chiếu để ăn xe ngay sau đó');   // chiếu ở cột 3 buộc xe đen chắn rồi bị ăn
  }
  let t = Date.now(); const m0 = bestMove(Pos.start(), 3); const dt = Date.now() - t;
  assert(m0 && Pos.start().find(m0.f, m0.t)); assert(dt < 4000, 'mức khó nghĩ quá lâu: ' + dt + ' ms');
  for (const lv of [1, 2, 3]) {   // mỗi mức tự chơi vài nước, mọi nước phải hợp lệ
    const p = Pos.start();
    for (let i = 0; i < 16; i++) {
      const m = bestMove(p, lv, { nodeCap: 3000 }); if (!m) break;
      assert(p.find(m.f, m.t), 'máy đi nước sai ở mức ' + lv); p.make(m);
    }
  }
  assert.strictEqual(bestMove(Pos.fromFEN('R2k5/R8/9/9/9/9/9/9/9/4K4 b - - 0 1'), 2), null, 'hết nước thì không có nước đi');
  console.log('máy chơi cờ ok; mức khó nghĩ nước đầu', dt, 'ms');
}
console.log('Cờ tướng OK');
