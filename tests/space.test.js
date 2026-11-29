'use strict';
/* Kiểm tra dữ liệu Lớp Vũ trụ (public/space.js): đủ 8 hành tinh, câu đố đúng khuôn dạng, đáp án không bị trùng, lời giải không lộ trong câu hỏi. Chạy: node tests/space.test.js */
const assert = require('assert');
const S = require('../public/space.js');

assert.strictEqual(S.PLANETS.length, 8, 'phải có 8 hành tinh');
const ids = new Set(['sun']);
for (const P of [S.SUN, ...S.PLANETS]) {
  assert(P.id && P.name && P.kind && /^#[0-9a-f]{6}$/i.test(P.color), 'thiếu thông tin: ' + P.id);
  assert(!ids.has(P.id) || P.id === 'sun', 'trùng mã: ' + P.id); ids.add(P.id);
  assert(Array.isArray(P.facts) && P.facts.length === 3 && P.facts.every(f => f.length > 10 && f.length < 200), 'cần 3 câu giới thiệu ngắn: ' + P.id);
  assert(P.stats.length >= 3 && P.stats.every(s => s.length === 2 && s[0] && s[1]), 'bảng số liệu lỗi: ' + P.id);
}
const au = S.PLANETS.map(p => p.au);
assert.deepStrictEqual(au, au.slice().sort((a, b) => a - b), 'hành tinh phải xếp từ gần đến xa Mặt Trời');

const seen = new Set(); const byLevel = { 1: 0, 2: 0, 3: 0 };
for (const q of S.QUIZ) {
  assert([1, 2, 3].includes(q.l), 'mức lạ: ' + q.q); byLevel[q.l]++;
  assert(q.q.endsWith('?'), 'câu hỏi phải có dấu hỏi: ' + q.q);
  assert(!seen.has(q.q), 'trùng câu hỏi: ' + q.q); seen.add(q.q);
  assert.strictEqual(q.w.length, 3, '3 đáp án sai: ' + q.q);
  assert.strictEqual(new Set([q.a, ...q.w]).size, 4, 'đáp án bị trùng: ' + q.q);
  assert(q.e && q.e.length > 8, 'thiếu lời giải: ' + q.q);
  assert(![q.a, ...q.w].some(o => q.q.includes(o)), 'đáp án nằm trong câu hỏi: ' + q.q);
}
assert(byLevel[1] >= 4 && byLevel[2] >= 4 && byLevel[3] >= 2, 'không đủ câu cho một lượt đố');

for (let n = 0; n < 50; n++) {
  const r = S.buildQuiz();
  assert.strictEqual(r.length, 10);
  assert.strictEqual(new Set(r.map(x => x.q)).size, 10, 'một lượt không được lặp câu');
  r.forEach(x => { assert.strictEqual(x.opts.length, 4); assert(x.opts.includes(x.a)); });
}
console.log('space ok:', S.PLANETS.length, 'hành tinh,', S.QUIZ.length, 'câu đố', JSON.stringify(byLevel));
