'use strict';
/* Kiểm tra Lớp Lập trình (public/code.js): chạy khối lệnh đúng, các bài đều giải được bằng lời giải mẫu, chương trình sai bị từ chối. Chạy: node tests/code.test.js */
const assert = require('assert');
const C = require('../public/code.js');
const go = { t: 'go' }, L = { t: 'left' }, R = { t: 'right' };
const lv = id => C.LEVELS.find(x => x.id === id);
const last = r => r.states[r.states.length - 1];

/* mọi bài có lời giải mẫu thắng, đúng luật số khối và khối bắt buộc */
const ids = new Set();
for (const l of C.LEVELS) {
  assert(!ids.has(l.id)); ids.add(l.id);
  assert(l.title && l.text.length > 20 && l.blocks.length >= 1, 'bài thiếu thông tin: ' + l.id);
  assert(l.blocks.every(b => C.NAMES[b]), 'khối lạ: ' + l.id);
  assert(!C.isWall(l, l.start.x, l.start.y) && !C.isWall(l, l.goal.x, l.goal.y) && l.stars.every(s => !C.isWall(l, s.x, s.y)), 'bắt đầu, cờ hoặc sao nằm trong tường: ' + l.id);
  assert.strictEqual(C.check(l, l.sol), '', 'lời giải mẫu không hợp lệ: ' + l.id);
  const s = C.solved(l, l.sol);
  assert(s.ok, 'lời giải mẫu của bài ' + l.id + ' không thắng: ' + s.reason);
}
assert(C.LEVELS.length >= 8);
/* độ khó tăng dần: có bài dùng lặp, có bài dùng điều kiện */
assert(C.LEVELS.some(l => l.need === 'repeat') && C.LEVELS.some(l => l.need === 'if'));

/* di chuyển và quay */
{
  const l = lv(2), r = C.run(l, [go, go, L, go]);
  assert.deepStrictEqual(last(r), { x: 2, y: 1, d: 0, got: 0 });
  assert.strictEqual(r.reason, 'end');
  assert.strictEqual(C.run(l, [R, R, R, R, R]).states.length, 6);
  assert.strictEqual(last(C.run(l, [L])).d, 0);   // đang quay sang phải (1), quay trái thành lên (0)
  assert.strictEqual(last(C.run(l, [R])).d, 2);
}
/* đụng tường và ra ngoài lưới */
assert.strictEqual(C.run(lv(1), [go, go, go, go, go, go]).reason, 'win', 'tới cờ là dừng ngay');
assert.strictEqual(C.run(lv(2), [go, go, go, go]).reason, 'bump', 'đi ra ngoài lưới là đụng tường');
assert.strictEqual(C.run(lv(5), [go, R, go]).reason, 'bump', 'ô (1,1) là tường');
/* nhặt sao: tới cờ mà thiếu sao thì chưa thắng */
{
  const l = lv(3);
  assert.strictEqual(C.run(l, [go, go, go, go, R, go, go]).reason, 'win');
  assert.strictEqual(C.run(l, [go, go, go, go, R, go]).reason, 'end', 'mới tới sao thứ hai, chưa tới cờ');
  const miss = { ...l, goal: { x: 2, y: 0 }, stars: [{ x: 4, y: 0 }] };
  assert.strictEqual(C.run(miss, [go, go]).reason, 'stars');
}
/* lặp, lồng nhau, điều kiện */
{
  const l = lv(4);
  assert.strictEqual(C.run(l, [{ t: 'repeat', n: 7, body: [go] }]).reason, 'win');
  assert.strictEqual(C.solved(l, [go, go, go, go, go, go, go]).ok, false, 'bài 4 bắt buộc dùng khối lặp và tối đa 2 khối');
  const nested = { ...lv(8), blocks: ['go', 'right', 'repeat'] };
  assert.strictEqual(C.run(nested, [{ t: 'repeat', n: 2, body: [{ t: 'repeat', n: 2, body: [go] }] }]).states.length, 5, 'lặp lồng nhau: 2 × 2 bước đi');
  const w = { ...lv(7), blocks: ['go', 'right', 'if'] };
  assert.strictEqual(last(C.run(w, [{ t: 'if', c: 'wall', body: [R], else: [go] }])).x, 1, 'không có tường phía trước nên chạy nhánh "không thì"');
  assert.strictEqual(last(C.run(w, [{ t: 'if', c: 'clear', body: [go], else: [R] }])).x, 1);
}
/* chạy mãi không dừng bị cắt */
{
  const l = { ...lv(7), blocks: ['go', 'left', 'right', 'repeat'] };
  const r = C.run(l, [{ t: 'repeat', n: 20, body: [{ t: 'repeat', n: 20, body: [{ t: 'repeat', n: 20, body: [L, R] }] }] }]);
  assert.strictEqual(r.reason, 'limit'); assert(r.states.length <= C.MAX_STEPS + 1);
}
/* chương trình sai bị từ chối */
{
  const l = lv(1);
  assert(C.check(l, [R]), 'bài 1 chưa có khối quay phải');
  assert(C.check(lv(4), [{ t: 'repeat', n: 0, body: [go] }]) && C.check(lv(4), [{ t: 'repeat', n: 21, body: [go] }]) && C.check(lv(4), [{ t: 'repeat', n: 2.5, body: [go] }]));
  assert(C.check(lv(4), [{ t: 'bay' }]) && C.check(lv(4), 'xxx') && C.check(lv(7), [{ t: 'if', c: 'abc', body: [] }]));
  let deep = [go]; for (let i = 0; i < 4; i++) deep = [{ t: 'repeat', n: 2, body: deep }];
  assert(C.check(lv(4), deep), 'lồng quá sâu');
  assert(C.check(lv(4), Array.from({ length: 41 }, () => go)), 'quá dài');
  assert.strictEqual(C.run(l, [R]).reason, 'invalid');
}
console.log('Lớp Lập trình OK:', C.LEVELS.length, 'bài');
