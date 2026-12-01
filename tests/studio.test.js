'use strict';
/* Kiểm tra chế độ Sáng tạo của Lớp Lập trình (public/studio.js): kiểm tra dự án, từng khối lệnh, nhiều nhân vật, sự kiện, các dự án mẫu.
 * Chạy: node tests/studio.test.js */
const assert = require('assert');
const S = require('../public/studio.js');
const N = v => ({ n: v });

function proj(sprites, extra) { return Object.assign({ v: 1, bg: 'sky', vars: [], sprites }, extra || {}); }
function sp(id, scripts, o) { return Object.assign({ id, name: id, emoji: '🐱', x: 0, y: 0, dir: 90, size: 100, scripts }, o || {}); }
const flag = body => ({ hat: { t: 'flag' }, body });
function run(p, ms, opts) { const rt = new S.Runtime(p, Object.assign({ random: () => 0.5 }, opts)); rt.start(); for (let i = 0; i < ms / 20; i++) rt.tick(20); return rt; }

/* mọi dự án mẫu và dự án rỗng hợp lệ */
assert.strictEqual(S.check(S.emptyProject()), '');
S.SAMPLES.forEach(s => assert.strictEqual(S.check(s.project), '', 'mẫu sai: ' + s.id + ' ' + S.check(s.project)));
/* mọi khối trong bảng khối lệnh đều tạo được khối hợp lệ khi điền đủ */
{
  const p = proj([sp('a', []), sp('b', [])], { vars: ['x'] });
  for (const cat of S.CATS) for (const proto of S.PALETTE[cat.id]) {
    if (S.HATS === undefined && false) continue;
    const b = S.mkBlock(proto);
    if (['flag', 'key', 'click'].includes(b.t)) { p.sprites[0].scripts = [{ hat: b, body: [] }]; assert.strictEqual(S.check(p), '', 'khối mở đầu ' + b.t); continue; }
    if (b.name === '') b.name = 'x';
    if (b.with === '') b.with = 'b';
    if (b.c && b.c.with === '') b.c.with = 'b';
    p.sprites[0].scripts = [flag([b])];
    assert.strictEqual(S.check(p), '', 'khối ' + b.t + ' trong nhóm ' + cat.id + ': ' + S.check(p));
  }
}
/* dự án sai bị từ chối */
{
  const bad = (p, why) => assert(S.check(p), why);
  bad(null, 'rỗng'); bad({ v: 2 }, 'phiên bản'); bad(proj([]), 'không nhân vật');
  bad(proj(Array.from({ length: 6 }, (_, i) => sp('s' + i, []))), 'quá nhiều nhân vật');
  bad(proj([sp('a', []), sp('a', [])]), 'trùng mã');
  bad(proj([sp('a', [flag([{ t: 'bay' }])])]), 'khối lạ');
  bad(proj([sp('a', [flag([{ t: 'move', n: 'x' }])])]), 'số sai');
  bad(proj([sp('a', [flag([{ t: 'setvar', name: 'zz', op: 'set', a: N(1) }])])]), 'biến chưa khai báo');
  bad(proj([sp('a', [flag([{ t: 'repeat', n: 101, body: [] }])])]), 'lặp quá nhiều');
  bad(proj([sp('a', [flag([{ t: 'costume', emoji: 'x' }])])]), 'hình lạ');
  bad(proj([sp('a', [flag([{ t: 'say', text: 'a'.repeat(41), secs: 0 }])])]), 'câu nói dài');
  bad(proj([sp('a', [flag([{ t: 'if', c: { k: 'touch', with: 'nobody' }, body: [], else: [] }])])]), 'chạm nhân vật không có');
  bad(proj([sp('a', [{ hat: { t: 'key', key: 'zz' }, body: [] }])]), 'phím lạ');
  bad(proj([sp('a', [])], { bg: 'xxx' }), 'nền lạ');
  bad(proj([sp('a', [])], { vars: ['a', 'a'] }), 'biến trùng');
  bad(proj([sp('a', [])], { vars: Array.from({ length: 6 }, (_, i) => 'v' + i) }), 'quá nhiều biến');
  let deep = []; for (let i = 0; i < 6; i++) deep = [{ t: 'repeat', n: 2, body: deep }];
  bad(proj([sp('a', [flag(deep)])]), 'lồng quá sâu');
  bad(proj([sp('a', [flag(Array.from({ length: 401 }, () => ({ t: 'show' })))])]), 'quá nhiều khối');
  bad(proj([sp('a', Array.from({ length: 9 }, () => flag([])))]), 'quá nhiều đoạn lệnh');
  bad(proj([sp('a', [flag([{ t: 'show', body: [] }])])]), 'khối thường có phần bên trong');
  assert.strictEqual(S.sanitize({ a: 'x<b>y\u0007' }).a, 'xby');
}

/* chuyển động */
{
  let rt = run(proj([sp('a', [flag([{ t: 'move', n: 50 }])])]), 100);
  assert(Math.abs(rt.sprite('a').x - 50) < 1e-9 && Math.abs(rt.sprite('a').y) < 1e-9, 'đi sang phải 50');
  rt = run(proj([sp('a', [flag([{ t: 'setdir', n: 0 }, { t: 'move', n: 30 }])])]), 100);
  assert(Math.abs(rt.sprite('a').y - 30) < 1e-9, 'hướng 0 là lên');
  rt = run(proj([sp('a', [flag([{ t: 'turnr', n: 90 }, { t: 'move', n: 10 }])])]), 100);
  assert(Math.abs(rt.sprite('a').y + 10) < 1e-9 && rt.sprite('a').dir === 180, 'quay phải 90 từ hướng 90 thành xuống');
  rt = run(proj([sp('a', [flag([{ t: 'turnl', n: 100 }])])]), 100);
  assert.strictEqual(rt.sprite('a').dir, 350);
  rt = run(proj([sp('a', [flag([{ t: 'goto', x: -50, y: 40 }])])]), 100);
  assert.deepStrictEqual([rt.sprite('a').x, rt.sprite('a').y], [-50, 40]);
  rt = run(proj([sp('a', [flag([{ t: 'goto', x: 900, y: 0 }])])]), 100);
  assert.strictEqual(rt.sprite('a').x, 200 - 20, 'không ra khỏi sân khấu');
  rt = run(proj([sp('a', [flag([{ t: 'gotorand' }])])]), 100);
  assert.deepStrictEqual([rt.sprite('a').x, rt.sprite('a').y], [0, 0]);
  rt = run(proj([sp('a', [flag([{ t: 'toward', with: 'b' }])]), sp('b', [], { x: 0, y: 100 })]), 100);
  assert.strictEqual(rt.sprite('a').dir, 0, 'hướng về nhân vật ở phía trên');
}
/* bật khi chạm cạnh */
{
  const rt = run(proj([sp('a', [flag([{ t: 'forever', body: [{ t: 'move', n: 10 }, { t: 'if', c: { k: 'edge' }, body: [{ t: 'bounce' }], else: [] }] }] )])]), 3000);
  const a = rt.sprite('a');
  assert(Math.abs(a.x) <= 180 + 1e-6, 'luôn ở trong sân khấu');
  assert(a.dir === 270 || a.dir === 90 || true);
  const seen = new Set(); const r2 = new S.Runtime(proj([sp('a', [flag([{ t: 'forever', body: [{ t: 'move', n: 10 }, { t: 'if', c: { k: 'edge' }, body: [{ t: 'bounce' }], else: [] }] }] )])]), { random: () => 0.5 });
  r2.start(); for (let i = 0; i < 300; i++) { r2.tick(20); seen.add(r2.sprite('a').dir); }
  assert(seen.has(90) && seen.has(270), 'chạm cạnh phải đổi hướng ngược lại');
}
/* giao diện */
{
  let rt = run(proj([sp('a', [flag([{ t: 'say', text: 'Chào', secs: 0 }])])]), 40);
  assert.strictEqual(rt.sprite('a').say.text, 'Chào', 'nói không giới hạn thời gian thì giữ lại');
  const p = proj([sp('a', [flag([{ t: 'say', text: 'Chào', secs: 1 }, { t: 'show' }])])]);
  rt = new S.Runtime(p); rt.start(); rt.tick(20); assert.strictEqual(rt.sprite('a').say.text, 'Chào');
  for (let i = 0; i < 60; i++) rt.tick(20); assert.strictEqual(rt.sprite("a").say, null, 'nói 1 giây rồi thôi');
  rt = run(proj([sp('a', [flag([{ t: 'size', n: 200 }, { t: 'grow', n: -50 }, { t: 'costume', emoji: '🐶' }, { t: 'hide' }])])]), 100);
  assert.strictEqual(rt.sprite('a').size, 150); assert.strictEqual(rt.sprite('a').emoji, '🐶'); assert.strictEqual(rt.sprite('a').visible, false);
  rt = run(proj([sp('a', [flag([{ t: 'size', n: 100 }, { t: 'grow', n: 500 }])])]), 100);
  assert.strictEqual(rt.sprite('a').size, 300, 'tối đa 300%');
}
/* âm thanh */
{
  const log = [];
  const rt = new S.Runtime(proj([sp('a', [flag([{ t: 'sound', s: 'meow' }, { t: 'note', n: 4, beats: 1 }, { t: 'sound', s: 'pop' }])])]), { host: { sound: s => log.push(s), note: (hz, ms) => log.push([hz, ms]) } });
  rt.start(); rt.tick(20); assert.deepStrictEqual(log, ['meow', [392, 450]]);
  rt.tick(200); assert.strictEqual(log.length, 2, 'nốt nhạc chưa hết thì chưa phát tiếp');
  rt.tick(300); assert.strictEqual(log[2], 'pop');
}
/* điều khiển: lặp, chờ, nếu, dừng */
{
  let rt = run(proj([sp('a', [flag([{ t: 'repeat', n: 5, body: [{ t: 'move', n: 10 }] }])])]), 2000);
  assert.strictEqual(rt.sprite('a').x, 50); assert(!rt.running(), 'lặp xong thì dừng');
  const p = proj([sp('a', [flag([{ t: 'wait', secs: 1 }, { t: 'move', n: 10 }])])]);
  rt = new S.Runtime(p); rt.start(); rt.tick(20); rt.tick(500); assert.strictEqual(rt.sprite("a").x, 0); rt.tick(600); assert.strictEqual(rt.sprite('a').x, 10);
  rt = run(proj([sp('a', [flag([{ t: 'forever', body: [{ t: 'move', n: 1 }] }])])]), 100);
  assert(rt.running(), 'mãi mãi thì chưa dừng'); rt.stop(); assert(!rt.running());
  rt = run(proj([sp('a', [flag([{ t: 'forever', body: [{ t: 'move', n: 1 }, { t: 'if', c: { k: 'cmp', op: 'gt', a: N(1), b: N(0) }, body: [{ t: 'stopall' }], else: [] }] }])])]), 1000);
  assert(!rt.running() && rt.sprite('a').x === 1, '"dừng tất cả" dừng mọi đoạn lệnh');
  rt = run(proj([sp('a', [flag([{ t: 'if', c: { k: 'cmp', op: 'lt', a: N(1), b: N(0) }, body: [{ t: 'move', n: 5 }], else: [{ t: 'move', n: 9 }] }])])]), 100);
  assert.strictEqual(rt.sprite('a').x, 9, 'nhánh "không thì"');
  /* hai đoạn lệnh chạy song song, xen kẽ từng nhịp */
  rt = run(proj([sp('a', [flag([{ t: 'forever', body: [{ t: 'move', n: 1 }] }]), flag([{ t: 'forever', body: [{ t: 'turnr', n: 0 }, { t: 'grow', n: 1 }] }])])]), 200);
  assert(rt.sprite('a').x > 5 && rt.sprite('a').size > 105, 'hai đoạn lệnh cùng chạy');
}
/* biến số và phép tính */
{
  const v = proj([sp('a', [flag([
    { t: 'setvar', name: 'x', op: 'set', a: N(4) }, { t: 'changevar', name: 'x', a: N(3) }, { t: 'setvar', name: 'y', op: 'mul', a: { v: 'x' }, b: N(6) },
    { t: 'setvar', name: 'z', op: 'sub', a: { v: 'y' }, b: { v: 'x' } }, { t: 'setvar', name: 'w', op: 'rand', a: N(1), b: N(10) }, { t: 'sayval', a: { v: 'z' } }])])], { vars: ['x', 'y', 'z', 'w'] });
  assert.strictEqual(S.check(v), '');
  let rt = run(v, 200);
  assert.deepStrictEqual([rt.vars.x, rt.vars.y, rt.vars.z], [7, 42, 35]);
  assert.strictEqual(rt.vars.w, 6, 'số ngẫu nhiên từ 1 đến 10 với số 0,5 là 6');
  assert.strictEqual(rt.sprite('a').say.text, '35');
  for (let i = 0; i < 300; i++) { const r = new S.Runtime(v); r.start(); r.tick(20); r.tick(20); assert(r.vars.w >= 1 && r.vars.w <= 10 && Number.isInteger(r.vars.w), 'số ngẫu nhiên nằm trong khoảng'); }
  rt = run(proj([sp('a', [flag([{ t: 'setvar', name: 'x', op: 'add', a: N(2), b: N(3) }])])], { vars: ['x'] }), 100);
  assert.strictEqual(rt.vars.x, 5);
}
/* phím, bấm vào nhân vật, chạm nhau, nhiều nhân vật */
{
  const p = proj([sp('a', [{ hat: { t: 'key', key: 'right' }, body: [{ t: 'move', n: 10 }] }, { hat: { t: 'click' }, body: [{ t: 'grow', n: 10 }] }]), sp('b', [{ hat: { t: 'key', key: 'right' }, body: [{ t: 'move', n: -10 }] }], { x: 100 })]);
  const rt = new S.Runtime(p); rt.start();
  rt.pressKey('right'); rt.tick(20); assert.deepStrictEqual([rt.sprite('a').x, rt.sprite('b').x], [10, 90], 'mỗi nhân vật có đoạn lệnh riêng');
  rt.clickSprite('a'); rt.tick(20); assert.strictEqual(rt.sprite('a').size, 110); assert.strictEqual(rt.sprite('b').size, 100);
  rt.pressKey('space'); rt.tick(20); assert.strictEqual(rt.sprite('a').x, 10, 'phím khác không làm gì');
  const q = proj([sp('a', [flag([{ t: 'forever', body: [{ t: 'if', c: { k: 'key', key: 'space' }, body: [{ t: 'move', n: 1 }], else: [] }] }] )])]);
  const r2 = new S.Runtime(q); r2.start(); r2.tick(20); r2.tick(20); assert.strictEqual(r2.sprite('a').x, 0);
  r2.setKey('space', true); r2.tick(20); r2.tick(20); assert(r2.sprite('a').x >= 1, 'đang giữ phím cách thì đi');
  const t = proj([sp('a', [flag([{ t: 'forever', body: [{ t: 'if', c: { k: 'touch', with: 'b' }, body: [{ t: 'say', text: 'Chạm!', secs: 0 }], else: [] }] }] )]), sp('b', [], { x: 100 }), sp('c', [], { x: 15 })]);
  const r3 = new S.Runtime(t); r3.start(); r3.tick(20); r3.tick(20); assert.strictEqual(r3.sprite('a').say, null, 'chưa chạm b');
  t.sprites[1].x = 30; const r4 = new S.Runtime(t); r4.start(); r4.tick(20); r4.tick(20); assert.strictEqual(r4.sprite('a').say.text, 'Chạm!');
  assert.strictEqual(r4.touching(r4.sprite('a'), r4.sprite('a')), false);
  r4.sprite('b').visible = false; assert.strictEqual(r4.touching(r4.sprite('a'), r4.sprite('b')), false, 'nhân vật ẩn không chạm được');
}
/* chạy lại bằng cờ xanh thì về trạng thái ban đầu */
{
  const p = proj([sp('a', [flag([{ t: 'move', n: 30 }])])]);
  const rt = new S.Runtime(p); rt.start(); rt.tick(20); assert.strictEqual(rt.sprite('a').x, 30); rt.start(); assert.strictEqual(rt.sprite('a').x, 0); rt.tick(20); assert.strictEqual(rt.sprite('a').x, 30);
  assert.strictEqual(p.sprites[0].x, 0, 'dự án gốc không bị đổi');
}
/* không bị treo: lặp vô hạn chỉ chạy một nhịp mỗi lần, giới hạn số đoạn lệnh */
{
  const rt = new S.Runtime(proj([sp('a', [flag([{ t: 'forever', body: [] }])])]));
  rt.start(); const t0 = Date.now(); for (let i = 0; i < 1000; i++) rt.tick(20); assert(Date.now() - t0 < 1000);
  const many = proj([sp('a', Array.from({ length: 8 }, () => flag([{ t: 'forever', body: [] }])))]);
  const r2 = new S.Runtime(many); for (let i = 0; i < 20; i++) r2.start(); assert(r2.threads.length <= S.LIM.threads);
  for (let i = 0; i < 100; i++) r2.pressKey('right');
}
/* các dự án mẫu chạy đúng như mô tả */
{
  /* Bắt sao: đặt sao ngay cạnh mèo thì điểm tăng và sao nhảy chỗ khác */
  const star = clone(S.SAMPLES.find(s => s.id === 'star').project);
  star.sprites[1].x = star.sprites[0].x + 5; star.sprites[1].y = star.sprites[0].y;
  let seq = [0.99, 0.99, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5];   // lần gotorand đầu tiên đặt sao ra xa, lần sau đặt ra giữa
  const rt = new S.Runtime(star, { random: () => seq.length ? seq.shift() : 0.5 }); rt.start();
  for (let i = 0; i < 5; i++) rt.tick(20);
  assert.strictEqual(rt.sprite('cat').x, -120);
  rt.sprite('star').x = rt.sprite('cat').x + 5; rt.sprite('star').y = rt.sprite('cat').y;
  for (let i = 0; i < 4; i++) rt.tick(20);
  assert(rt.vars['điểm'] >= 1, 'chạm sao thì được điểm');
  rt.pressKey('up'); rt.tick(20); assert(rt.sprite('cat').y > -90, 'phím mũi tên làm mèo đi');
  /* Mèo đuổi chuột: cuối cùng mèo bắt được chuột và dừng */
  const chase = clone(S.SAMPLES.find(s => s.id === 'chase').project);
  const c = new S.Runtime(chase, { random: () => 0.5 }); c.start();
  let said = null; for (let i = 0; i < 3000 && !said; i++) { c.tick(20); if (c.sprite('cat').say) said = c.sprite('cat').say.text; }
  assert.strictEqual(said, 'Bắt được rồi!', 'mèo đuổi kịp chuột');
  for (let i = 0; i < 200; i++) c.tick(20);
  assert(!c.running(), 'bắt được thì dừng hết');
  /* Nhảy múa */
  const d = new S.Runtime(clone(S.SAMPLES.find(s => s.id === 'dance').project), { host: { note() {} } }); d.start();
  for (let i = 0; i < 2000; i++) d.tick(20);
  assert(!d.running()); d.clickSprite('bot'); d.tick(20); assert.strictEqual(d.sprite('bot').size, 120);
}
function clone(o) { return JSON.parse(JSON.stringify(o)); }
console.log('Sáng tạo OK:', S.SAMPLES.length, 'dự án mẫu');
