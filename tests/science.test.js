'use strict';
/* Kiểm tra dữ liệu Lớp Khoa học (public/science.js): chủ đề đủ thông tin, câu đố đúng khuôn dạng, động vật và chuỗi thức ăn hợp lệ. Chạy: node tests/science.test.js */
const assert = require('assert');
const S = require('../public/science.js');

assert.strictEqual(S.TOPICS.length, 7, 'cần 7 chủ đề');
const ids = new Set();
for (const t of S.TOPICS) {
  assert(t.id && t.name && t.icon && /^#[0-9a-f]{6}$/i.test(t.color) && t.intro.length > 30 && t.act.length > 10, 'chủ đề thiếu thông tin: ' + t.id);
  assert(!ids.has(t.id), 'trùng mã: ' + t.id); ids.add(t.id);
  assert(t.facts.length === 4 && t.facts.every(f => f.length > 20 && f.length < 200), 'cần 4 câu ngắn: ' + t.id);
}
const seen = new Set(), by = { 1: 0, 2: 0, 3: 0 }, perTopic = {};
for (const q of S.QUIZ) {
  assert(ids.has(q.t), 'câu đố gắn chủ đề lạ: ' + q.q); perTopic[q.t] = (perTopic[q.t] || 0) + 1;
  assert([1, 2, 3].includes(q.l)); by[q.l]++;
  assert(q.q.endsWith('?'), 'cần dấu hỏi: ' + q.q);
  assert(!seen.has(q.q), 'trùng câu: ' + q.q); seen.add(q.q);
  assert.strictEqual(q.w.length, 3, '3 đáp án sai: ' + q.q);
  assert.strictEqual(new Set([q.a, ...q.w]).size, 4, 'đáp án trùng: ' + q.q);
  assert(q.e && q.e.length > 8, 'thiếu lời giải: ' + q.q);
  assert(![q.a, ...q.w].some(o => q.q.includes(o)), 'đáp án nằm trong câu hỏi: ' + q.q);
}
for (const id of ids) assert(perTopic[id] >= 4, 'mỗi chủ đề cần ít nhất 4 câu đố: ' + id);
assert(by[1] >= 4 && by[2] >= 4 && by[3] >= 2);
for (let n = 0; n < 50; n++) {
  const r = S.buildQuiz();
  assert.strictEqual(r.length, 10); assert.strictEqual(new Set(r.map(x => x.q)).size, 10);
  r.forEach(x => { assert.strictEqual(x.opts.length, 4); assert(x.opts.includes(x.a)); });
}
for (const a of S.ANIMALS) assert(S.ANIMAL_GROUPS[a[2]] && a[0] && a[1], 'động vật lỗi: ' + a[1]);
for (const g of Object.keys(S.ANIMAL_GROUPS)) assert(S.ANIMALS.filter(a => a[2] === g).length >= 1, 'nhóm không có con nào: ' + g);
assert(S.ANIMALS.length >= 8);
for (const c of S.CHAINS) assert(c.length >= 3 && c.every(x => x[0] && x[1]) && new Set(c.map(x => x[1])).size === c.length, 'chuỗi thức ăn lỗi');
assert.strictEqual(typeof S.mount, 'function');
console.log('science ok:', S.TOPICS.length, 'chủ đề,', S.QUIZ.length, 'câu đố', JSON.stringify(by), JSON.stringify(perTopic));
