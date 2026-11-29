'use strict';
/* Kiểm tra dữ liệu Lớp Sinh học (public/body.js): hệ và bộ phận đủ thông tin, hình SVG có đủ vùng bấm, câu đố đúng khuôn dạng. Chạy: node tests/body.test.js */
const assert = require('assert');
const B = require('../public/body.js');

assert(B.SYSTEMS.length >= 7, 'cần ít nhất 7 hệ');
const ids = new Set();
for (const s of B.SYSTEMS) {
  assert(s.id && s.name && s.icon && /^#[0-9a-f]{6}$/i.test(s.color) && s.intro.length > 20, 'hệ thiếu thông tin: ' + s.id);
  assert(s.organs.length >= 2, 'mỗi hệ cần ít nhất 2 bộ phận: ' + s.id);
  for (const o of s.organs) {
    assert(!ids.has(o.id), 'trùng mã bộ phận: ' + o.id); ids.add(o.id);
    assert(o.name && o.svg.startsWith('<') && o.svg.length > 30, 'thiếu hình: ' + o.id);
    assert(o.facts.length === 3 && o.facts.every(f => f.length > 15 && f.length < 220), 'cần 3 câu ngắn: ' + o.id);
  }
}
assert.strictEqual(B.ORGANS.length, ids.size);

const svg = B.svg();
assert(svg.startsWith('<svg') && svg.endsWith('</svg>'));
for (const id of ids) assert(svg.includes('data-organ="' + id + '"'), 'hình thiếu bộ phận: ' + id);
for (const s of B.SYSTEMS) assert(svg.includes('data-sys="' + s.id + '"'), 'hình thiếu hệ: ' + s.id);
assert((svg.match(/<g /g) || []).length === (svg.match(/<\/g>/g) || []).length, 'thẻ g không khớp');
assert(!/<script|on\w+=/i.test(svg), 'SVG không được có script');

const seen = new Set(), by = { 1: 0, 2: 0, 3: 0 };
for (const q of B.QUIZ) {
  assert([1, 2, 3].includes(q.l)); by[q.l]++;
  assert(q.q.endsWith('?'), 'cần dấu hỏi: ' + q.q);
  assert(!seen.has(q.q), 'trùng câu: ' + q.q); seen.add(q.q);
  assert.strictEqual(q.w.length, 3, '3 đáp án sai: ' + q.q);
  assert.strictEqual(new Set([q.a, ...q.w]).size, 4, 'đáp án trùng: ' + q.q);
  assert(q.e && q.e.length > 8, 'thiếu lời giải: ' + q.q);
  assert(![q.a, ...q.w].some(o => q.q.includes(o)), 'đáp án nằm trong câu hỏi: ' + q.q);
}
assert(by[1] >= 4 && by[2] >= 4 && by[3] >= 2);
for (let n = 0; n < 50; n++) {
  const r = B.buildQuiz();
  assert.strictEqual(r.length, 10); assert.strictEqual(new Set(r.map(x => x.q)).size, 10);
  r.forEach(x => { assert.strictEqual(x.opts.length, 4); assert(x.opts.includes(x.a)); });
}
console.log('body ok:', B.SYSTEMS.length, 'hệ,', B.ORGANS.length, 'bộ phận,', B.QUIZ.length, 'câu đố', JSON.stringify(by));
