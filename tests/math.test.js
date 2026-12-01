'use strict';
/* Kiểm tra Lớp Toán (public/math.js): kho câu hỏi đúng khuôn dạng, đáp án không trùng, mọi phép tính sinh ra đều đúng. Chạy: node tests/math.test.js */
const assert = require('assert');
const M = require('../public/math.js');

assert.strictEqual(M.GRADES.length, 5, 'phải có 5 cấp');
const isNum = s => /^\d/.test(s); // đáp án là số hoặc phân số (có thể được liệt kê ngay trong câu hỏi)
for (let g = 1; g <= 5; g++) {
  const seen = new Set(), by = { 1: 0, 2: 0, 3: 0 };
  for (const [l, q, a, w, e] of M.BANK[g]) {
    by[l]++;
    assert([1, 2, 3].includes(l), 'mức lạ: ' + q);
    assert(q.endsWith('?') || q.endsWith('.)?') || q.includes('?'), 'câu hỏi phải có dấu hỏi: ' + q);
    assert(q.length <= 130, 'câu quá dài: ' + q);
    assert(!seen.has(q), 'trùng câu hỏi: ' + q); seen.add(q);
    assert.strictEqual(w.length, 3, '3 đáp án sai: ' + q);
    assert.strictEqual(new Set([a, ...w]).size, 4, 'đáp án bị trùng: ' + q);
    assert(e && e.length > 5, 'thiếu lời giải: ' + q);
    if (!isNum(a)) assert(!q.toLowerCase().includes(a.toLowerCase()), 'đáp án nằm trong câu hỏi: ' + q);
  }
  assert(by[1] >= 6 && by[2] >= 6 && by[3] >= 3, 'cấp ' + g + ' thiếu câu: ' + JSON.stringify(by));
}

/* Tính lại từng phép tính do máy sinh ra, bằng cách khác (đọc từ chữ). */
const num = (s, g) => parseFloat(g === 5 ? s.replace(',', '.') : s.replace(/\./g, ''));
let checked = 0;
for (let g = 1; g <= 5; g++) for (let l = 1; l <= 3; l++) for (let n = 0; n < 400; n++) {
  const x = M.GEN[g][l]();
  assert.strictEqual(x.l, l);
  assert.strictEqual(new Set([x.a, ...x.w]).size, 4, 'đáp án trùng: ' + x.q);
  assert(x.e && x.e.length > 5);
  let m;
  if ((m = x.q.match(/^([\d.,]+) ([+−×÷]) ([\d.,]+) = \?$/))) {
    const a = num(m[1], g), b = num(m[3], g);
    const r = { '+': a + b, '−': a - b, '×': a * b, '÷': a / b }[m[2]];
    assert(Math.abs(r - num(x.a, g)) < 1e-9, 'sai: ' + x.q + ' ' + x.a);
    if (m[2] === '÷') assert(Number.isInteger(a / b) || g === 5, 'chia không hết: ' + x.q);
    if (m[2] === '−') assert(r >= 0, 'kết quả âm: ' + x.q);
  } else if ((m = x.q.match(/^([\d.,]+) ([+−]) ([\d.,]+) ([+−]) ([\d.,]+) = \?$/))) {
    const a = +m[1], b = +m[3], c = +m[5];
    assert.strictEqual((m[2] === '+' ? a + b : a - b) + (m[4] === '+' ? c : -c), +x.a, 'sai: ' + x.q);
  } else if ((m = x.q.match(/^\? \+ (\d+) = (\d+)$/))) {
    assert.strictEqual(+m[2] - +m[1], +x.a, 'sai: ' + x.q);
  } else if ((m = x.q.match(/^(\d+)% của (\d+) là bao nhiêu\?$/))) {
    assert.strictEqual(+m[2] * +m[1] / 100, +x.a, 'sai: ' + x.q);
  } else assert.fail('không đọc được: ' + x.q);
  x.w.forEach(o => assert(!/^-/.test(o), 'đáp án âm: ' + x.q));
  checked++;
}

for (let g = 1; g <= 5; g++) for (let n = 0; n < 100; n++) {
  const r = M.buildQuiz(g);
  assert.strictEqual(r.length, 10);
  assert.strictEqual(new Set(r.map(x => x.q)).size, 10, 'một lượt không được lặp câu');
  r.forEach(x => { assert.strictEqual(x.opts.length, 4); assert(x.opts.includes(x.a)); assert(x.e); });
}
console.log('math ok: 5 cấp, kho', M.GRADES.map(x => M.BANK[x.g].length).join('/'), 'câu, đã kiểm', checked, 'phép tính sinh ra');
