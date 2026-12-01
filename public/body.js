/* Lớp Sinh học cho OplaKid: các hệ và bộ phận trong cơ thể người, hình vẽ SVG và bộ câu đố.
 * Dùng cho trình duyệt (window.OplaBody) và Node (require) để kiểm tra bằng node tests/body.test.js.
 * Hình vẽ là hình minh hoạ đơn giản cho bé, không đúng tỉ lệ giải phẫu. Không có hình ảnh hay chữ nào nhạy cảm. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.OplaBody = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const BONE = '#f3ecdc', BONE_L = '#8a7d62';

  /* ---- Dữ liệu. Mỗi bộ phận có 3 câu: làm gì, con số hoặc kích thước, điều thú vị. Câu ngắn, dễ hiểu với trẻ lớp 1. ---- */
  const SYSTEMS = [
    { id: 'bone', name: 'Hệ xương', icon: '🦴', color: '#b8a77c',
      intro: 'Bộ xương là khung nâng đỡ cơ thể, giúp em đứng thẳng và bảo vệ các bộ phận mềm bên trong.',
      deco: [0, 1].map(i => `<path d="M${i ? 172 : 68} 120 L${i ? 192 : 48} 205 L${i ? 198 : 42} 278" fill="none" stroke="${BONE_L}" stroke-width="8" stroke-linecap="round"/><path d="M${i ? 172 : 68} 120 L${i ? 192 : 48} 205 L${i ? 198 : 42} 278" fill="none" stroke="${BONE}" stroke-width="5" stroke-linecap="round"/>`).join(''),
      organs: [
        { id: 'skull', name: 'Hộp sọ', facts: ['Hộp sọ bảo vệ bộ não như một chiếc mũ bảo hiểm cứng.', 'Nó gồm nhiều mảnh xương ghép khít lại với nhau.', 'Ở em bé, các mảnh xương còn chưa dính hẳn nên đầu mềm hơn.'],
          svg: `<ellipse cx="120" cy="42" rx="24" ry="28" fill="${BONE}" stroke="${BONE_L}" stroke-width="2"/><ellipse cx="111" cy="46" rx="5" ry="6" fill="${BONE_L}"/><ellipse cx="129" cy="46" rx="5" ry="6" fill="${BONE_L}"/><path d="M116 60 L120 54 L124 60 Z" fill="${BONE_L}"/><rect x="108" y="64" width="24" height="9" rx="3" fill="${BONE}" stroke="${BONE_L}" stroke-width="2"/>` },
        { id: 'spine', name: 'Cột sống', facts: ['Cột sống giữ cho người em thẳng và bảo vệ tủy sống bên trong.', 'Nó gồm nhiều đốt xương nhỏ xếp chồng lên nhau.', 'Nhờ có nhiều đốt nên em cúi người và vặn mình được.'],
          svg: Array.from({ length: 14 }, (_, i) => `<rect x="113" y="${88 + i * 14.5}" width="14" height="10" rx="3" fill="${BONE}" stroke="${BONE_L}" stroke-width="1.5"/>`).join('') },
        { id: 'ribs', name: 'Xương sườn', facts: ['Xương sườn tạo thành chiếc lồng che chở tim và phổi.', 'Em có 12 đôi xương sườn.', 'Khi em hít thở, lồng ngực nở ra rồi xẹp lại nhờ xương sườn và cơ.'],
          svg: `<rect x="116" y="112" width="8" height="74" rx="4" fill="${BONE}" stroke="${BONE_L}" stroke-width="1.5"/>` + Array.from({ length: 6 }, (_, i) => { const y = 118 + i * 14; return `<path d="M118 ${y} Q84 ${y - 2} 80 ${y + 26} M122 ${y} Q156 ${y - 2} 160 ${y + 26}" fill="none" stroke="${BONE_L}" stroke-width="5" stroke-linecap="round"/><path d="M118 ${y} Q84 ${y - 2} 80 ${y + 26} M122 ${y} Q156 ${y - 2} 160 ${y + 26}" fill="none" stroke="${BONE}" stroke-width="2.5" stroke-linecap="round"/>`; }).join('') },
        { id: 'pelvis', name: 'Xương chậu', facts: ['Xương chậu nâng đỡ phần thân trên và nối với hai chân.', 'Nó giống một chiếc bát lớn ở phần hông.', 'Nó cũng che chở một số bộ phận ở phần bụng dưới.'],
          svg: `<path d="M84 268 Q78 302 104 308 L120 294 L136 308 Q162 302 156 268 Q140 260 120 280 Q100 260 84 268 Z" fill="${BONE}" stroke="${BONE_L}" stroke-width="2"/>` },
        { id: 'femur', name: 'Xương đùi', facts: ['Xương đùi là xương dài nhất và khỏe nhất cơ thể.', 'Nó giúp em đứng, đi, chạy và nhảy.', 'Cùng với các xương ở cẳng chân, nó làm nên đôi chân vững chắc.'],
          svg: [0, 1].map(i => { const d = i ? 'M140 306 L144 396 L148 482' : 'M100 306 L96 396 L92 482'; return `<path d="${d}" fill="none" stroke="${BONE_L}" stroke-width="10" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${BONE}" stroke-width="7" stroke-linecap="round"/>`; }).join('') }
      ] },
    { id: 'muscle', name: 'Hệ cơ', icon: '💪', color: '#c4574a',
      intro: 'Cơ kéo xương để cơ thể cử động. Khi cơ co lại thì cơ thể chuyển động, khi cơ duỗi ra thì trở về như cũ.',
      deco: '',
      organs: [
        { id: 'pecs', name: 'Cơ ngực', facts: ['Cơ ngực giúp em đẩy, ôm và đưa tay về phía trước.', 'Đây là hai cơ lớn, phẳng ở phía trước lồng ngực.', 'Khi em chống đẩy, cơ ngực làm việc rất nhiều.'],
          svg: [100, 140].map(x => `<ellipse cx="${x}" cy="138" rx="22" ry="15" fill="#c4574a" stroke="#7d2f27" stroke-width="2"/>`).join('') },
        { id: 'biceps', name: 'Cơ bắp tay', facts: ['Khi cơ bắp tay co lại, tay em gập lại.', 'Nó nằm ở phía trước cánh tay trên.', 'Em xách một chiếc túi thì cơ bắp tay sẽ phồng lên một chút.'],
          svg: `<ellipse cx="57" cy="160" rx="10" ry="23" transform="rotate(18 57 160)" fill="#c4574a" stroke="#7d2f27" stroke-width="2"/><ellipse cx="183" cy="160" rx="10" ry="23" transform="rotate(-18 183 160)" fill="#c4574a" stroke="#7d2f27" stroke-width="2"/>` },
        { id: 'abs', name: 'Cơ bụng', facts: ['Cơ bụng giúp em cúi người, ngồi dậy và giữ thân người vững.', 'Chúng xếp thành các ô vuông nhỏ ở phía trước bụng.', 'Khi em cười thật to, cơ bụng cũng co lại.'],
          svg: [0, 1, 2, 3].map(r => [104, 122].map(x => `<rect x="${x}" y="${166 + r * 20}" width="14" height="16" rx="4" fill="#c4574a" stroke="#7d2f27" stroke-width="2"/>`).join('')).join('') },
        { id: 'quad', name: 'Cơ đùi', facts: ['Cơ đùi giúp em đi bộ, chạy, nhảy và leo cầu thang.', 'Đây là nhóm cơ lớn và khỏe nhất ở chân.', 'Em chơi đá bóng nhiều thì cơ đùi càng khỏe.'],
          svg: [99, 141].map(x => `<ellipse cx="${x}" cy="350" rx="14" ry="42" fill="#c4574a" stroke="#7d2f27" stroke-width="2"/>`).join('') },
        { id: 'calf', name: 'Cơ bắp chân', facts: ['Cơ bắp chân giúp em nhón chân và đẩy người lên khi bước.', 'Nó nằm ở phía sau cẳng chân.', 'Khi em nhảy lên, cơ bắp chân cũng giúp em bật cao.'],
          svg: [95, 145].map(x => `<ellipse cx="${x}" cy="440" rx="9" ry="28" fill="#c4574a" stroke="#7d2f27" stroke-width="2"/>`).join('') },
        { id: 'heartm', name: 'Cơ tim', facts: ['Cơ tim là loại cơ đặc biệt, làm việc suốt đời mà không biết mệt.', 'Nó nằm trong trái tim và co bóp để đẩy máu đi.', 'Em không thể bảo cơ tim ngừng lại, nó tự làm việc cả khi em ngủ.'],
          svg: '<path d="M132 168 C112 152 114 134 126 136 C130 137 132 140 132 142 C132 140 134 137 138 136 C150 134 152 152 132 168 Z" fill="#a93226" stroke="#6b1e17" stroke-width="2"/>' }
      ] },
    { id: 'circ', name: 'Hệ tuần hoàn', icon: '❤️', color: '#e53946',
      intro: 'Hệ tuần hoàn gồm tim và các mạch máu. Máu chạy khắp cơ thể để mang ôxy và chất dinh dưỡng đến mọi nơi.',
      deco: '',
      organs: [
        { id: 'heart', name: 'Tim', facts: ['Tim bơm máu đi khắp cơ thể, như một chiếc máy bơm nhỏ.', 'Tim to gần bằng nắm tay của chính em.', 'Mỗi ngày tim đập khoảng 100.000 lần. Em đặt tay lên ngực trái sẽ cảm thấy tim đập.'],
          svg: '<path d="M132 168 C112 152 114 134 126 136 C130 137 132 140 132 142 C132 140 134 137 138 136 C150 134 152 152 132 168 Z" fill="#e53946" stroke="#8f1d27" stroke-width="2"/>' },
        { id: 'vessels', name: 'Mạch máu', facts: ['Mạch máu là những ống nhỏ dẫn máu đi khắp cơ thể.', 'Động mạch (màu đỏ trong hình) đưa máu từ tim đi nuôi cơ thể. Tĩnh mạch (màu xanh) đưa máu trở về tim.', 'Nếu nối tất cả mạch máu của một người lại, chúng dài hàng chục nghìn ki-lô-mét.'],
          svg: (() => { const P = 'M122 150 V290 M122 290 L102 305 L98 480 M122 290 L138 305 L142 480 M120 124 L70 124 L50 205 L44 278 M120 124 L170 124 L190 205 L196 278 M120 124 V98'; return `<g fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="${P}" stroke="#e53946"/><path d="${P}" stroke="#3b82f6" transform="translate(7 3)"/></g>`; })() }
      ] },
    { id: 'resp', name: 'Hệ hô hấp', icon: '🫁', color: '#e07a90',
      intro: 'Hệ hô hấp giúp em thở. Khi hít vào, em lấy ôxy. Khi thở ra, em đẩy khí cacbonic ra ngoài.',
      deco: '',
      organs: [
        { id: 'trachea', name: 'Khí quản', facts: ['Khí quản là ống dẫn không khí từ mũi và miệng xuống phổi.', 'Nó chia thành hai nhánh nhỏ, mỗi nhánh đi vào một lá phổi.', 'Trong khí quản có lớp lông rất nhỏ giúp giữ bụi lại.'],
          svg: '<rect x="117" y="86" width="6" height="44" rx="3" fill="#cfe8f7" stroke="#4a8fb8" stroke-width="1.5"/><path d="M120 130 L102 150 M120 130 L138 150" fill="none" stroke="#4a8fb8" stroke-width="5" stroke-linecap="round"/><path d="M120 130 L102 150 M120 130 L138 150" fill="none" stroke="#cfe8f7" stroke-width="2.5" stroke-linecap="round"/>' },
        { id: 'lungs', name: 'Phổi', facts: ['Phổi lấy ôxy từ không khí vào máu và thải khí cacbonic ra ngoài.', 'Em có hai lá phổi. Lá phổi bên trái nhỏ hơn một chút để nhường chỗ cho tim.', 'Mỗi ngày em hít thở hàng nghìn lần mà không cần nghĩ tới.'],
          svg: '<path d="M112 138 C92 128 76 150 80 190 C82 206 100 208 110 198 C114 180 114 158 112 138 Z" fill="#f6a6b2" stroke="#c4536a" stroke-width="2"/><path d="M128 138 C146 130 160 152 157 190 C155 204 140 206 130 198 C126 180 126 158 128 138 Z" fill="#f6a6b2" stroke="#c4536a" stroke-width="2"/>' },
        { id: 'diaphragm', name: 'Cơ hoành', facts: ['Cơ hoành là cơ lớn hình vòm nằm dưới hai lá phổi, giúp em thở.', 'Khi em hít vào, cơ hoành kéo xuống để không khí tràn vào phổi.', 'Khi cơ hoành co giật bất ngờ, em bị nấc cụt.'],
          svg: '<path d="M74 214 Q120 184 166 214" fill="none" stroke="#a65b34" stroke-width="10" stroke-linecap="round"/><path d="M74 214 Q120 184 166 214" fill="none" stroke="#e0956a" stroke-width="6" stroke-linecap="round"/>' }
      ] },
    { id: 'digest', name: 'Hệ tiêu hóa', icon: '🍎', color: '#e0954f',
      intro: 'Hệ tiêu hóa biến thức ăn thành chất dinh dưỡng cho cơ thể. Thức ăn đi một chặng đường dài từ miệng đến ruột già.',
      deco: '',
      organs: [
        { id: 'mouth', name: 'Miệng', facts: ['Thức ăn vào miệng đầu tiên. Răng nghiền nhỏ thức ăn.', 'Nước bọt làm mềm thức ăn và bắt đầu tiêu hóa.', 'Em nhai kỹ thì bụng sẽ dễ chịu hơn.'],
          svg: '<ellipse cx="120" cy="64" rx="11" ry="5" fill="#e0605e" stroke="#9b2f2d" stroke-width="1.5"/><path d="M110 64 H130" stroke="#fff" stroke-width="2"/>' },
        { id: 'esoph', name: 'Thực quản', facts: ['Thực quản là ống đưa thức ăn từ miệng xuống dạ dày.', 'Nó dài khoảng 25 cm ở người lớn.', 'Thức ăn được các cơ ép đẩy xuống, nên em nuốt được cả khi đang nằm.'],
          svg: '<path d="M120 76 V150 Q121 176 128 194" fill="none" stroke="#c5774a" stroke-width="8" stroke-linecap="round"/><path d="M120 76 V150 Q121 176 128 194" fill="none" stroke="#e8a87c" stroke-width="5" stroke-linecap="round"/>' },
        { id: 'liver', name: 'Gan', facts: ['Gan xử lý các chất trong máu và tạo ra mật giúp tiêu hóa mỡ.', 'Gan là bộ phận lớn nhất bên trong cơ thể.', 'Gan có thể tự sửa chữa một phần khi bị tổn thương.'],
          svg: '<path d="M78 192 Q100 180 132 190 Q128 214 100 218 Q80 214 78 192 Z" fill="#8b3a2f" stroke="#5c211a" stroke-width="2"/>' },
        { id: 'stomach', name: 'Dạ dày', facts: ['Dạ dày là chiếc túi co bóp, trộn thức ăn với dịch vị.', 'Dịch vị có tính axit giúp làm nhỏ thức ăn.', 'Thức ăn ở lại dạ dày vài giờ rồi mới xuống ruột.'],
          svg: '<path d="M126 190 C148 184 162 196 156 216 C150 232 132 228 130 214 C128 206 124 200 126 190 Z" fill="#f2a65a" stroke="#b9702c" stroke-width="2"/>' },
        { id: 'smallint', name: 'Ruột non', facts: ['Ruột non hút chất dinh dưỡng từ thức ăn vào máu.', 'Nó dài khoảng 6 mét nhưng uốn cuộn gọn trong bụng.', 'Bên trong có rất nhiều nếp nhỏ giúp hút được nhiều chất hơn.'],
          svg: '<path d="M104 238 H136 Q142 238 142 244 Q142 250 136 250 H104 Q98 250 98 256 Q98 262 104 262 H136" fill="none" stroke="#c4607a" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M104 238 H136 Q142 238 142 244 Q142 250 136 250 H104 Q98 250 98 256 Q98 262 104 262 H136" fill="none" stroke="#e98fa5" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' },
        { id: 'largeint', name: 'Ruột già', facts: ['Ruột già hút bớt nước từ phần thức ăn còn lại và tạo ra phân.', 'Nó dài khoảng 1,5 mét và bao quanh ruột non.', 'Phần cơ thể không cần sẽ được thải ra ngoài khi em đi vệ sinh.'],
          svg: '<path d="M88 274 V230 Q88 222 96 222 H144 Q152 222 152 230 V274" fill="none" stroke="#8a5a3a" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="M88 274 V230 Q88 222 96 222 H144 Q152 222 152 230 V274" fill="none" stroke="#b9805a" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>' }
      ] },
    { id: 'nerve', name: 'Hệ thần kinh', icon: '🧠', color: '#b9577a',
      intro: 'Hệ thần kinh là trung tâm chỉ huy. Nó nhận tin từ khắp cơ thể và ra lệnh cho cơ thể làm gì.',
      deco: '',
      organs: [
        { id: 'brain', name: 'Não', facts: ['Não chỉ huy mọi hoạt động: suy nghĩ, ghi nhớ, cảm xúc và cử động.', 'Não người lớn nặng khoảng 1,4 ki-lô-gam.', 'Não vẫn làm việc cả khi em ngủ.'],
          svg: '<ellipse cx="120" cy="34" rx="23" ry="19" fill="#f5b5c8" stroke="#b9577a" stroke-width="2"/><path d="M104 30 Q112 22 120 30 Q128 38 136 28 M106 42 Q116 36 124 44 Q130 46 134 40" fill="none" stroke="#b9577a" stroke-width="2"/>' },
        { id: 'cord', name: 'Tủy sống', facts: ['Tủy sống là đường truyền tin chính giữa não và cơ thể.', 'Nó nằm trong cột sống nên được xương bảo vệ.', 'Khi em chạm vào vật nóng, tủy sống giúp em rụt tay lại rất nhanh.'],
          svg: '<path d="M120 54 V286" fill="none" stroke="#c9a227" stroke-width="7" stroke-linecap="round"/><path d="M120 54 V286" fill="none" stroke="#f2c94c" stroke-width="4" stroke-linecap="round"/>' },
        { id: 'nerves', name: 'Dây thần kinh', facts: ['Dây thần kinh giống dây điện, mang tin báo đi và về giữa não và cơ thể.', 'Chúng chạy tới tận đầu ngón tay, ngón chân.', 'Nhờ dây thần kinh mà em biết nóng, lạnh, đau và cảm nhận được cái ôm.'],
          svg: '<g fill="none" stroke="#d4a017" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M120 118 Q92 118 68 126 L48 206 L42 278"/><path d="M120 118 Q148 118 172 126 L192 206 L198 278"/><path d="M120 288 Q108 302 100 322 L96 396 L92 482"/><path d="M120 288 Q132 302 140 322 L144 396 L148 482"/><path d="M120 150 Q100 150 88 164 M120 150 Q140 150 152 164 M120 200 Q100 202 90 214 M120 200 Q140 202 150 214"/></g>' }
      ] },
    { id: 'excrete', name: 'Hệ bài tiết', icon: '💧', color: '#d4a017',
      intro: 'Hệ bài tiết lọc bỏ chất thải khỏi máu và thải ra ngoài dưới dạng nước tiểu, giúp cơ thể sạch và khỏe.',
      deco: '',
      organs: [
        { id: 'kidney', name: 'Thận', facts: ['Thận lọc máu, giữ lại chất tốt và đẩy chất thải ra thành nước tiểu.', 'Em có hai quả thận hình hạt đậu, mỗi quả to cỡ nắm tay nhỏ.', 'Uống đủ nước giúp thận làm việc tốt.'],
          svg: '<ellipse cx="100" cy="210" rx="9" ry="14" transform="rotate(-12 100 210)" fill="#a23e48" stroke="#6d232b" stroke-width="2"/><ellipse cx="140" cy="210" rx="9" ry="14" transform="rotate(12 140 210)" fill="#a23e48" stroke="#6d232b" stroke-width="2"/><path d="M104 224 Q108 254 115 272 M136 224 Q132 254 125 272" fill="none" stroke="#e8b64a" stroke-width="3" stroke-linecap="round"/>' },
        { id: 'bladder', name: 'Bàng quang', facts: ['Bàng quang là chiếc túi chứa nước tiểu.', 'Khi bàng quang đầy, em sẽ thấy buồn đi vệ sinh.', 'Thành bàng quang co giãn nên nó chứa được nhiều hơn khi cần.'],
          svg: '<ellipse cx="120" cy="280" rx="13" ry="10" fill="#f5d36b" stroke="#b78e1f" stroke-width="2"/>' }
      ] }
  ];

  const ORGANS = SYSTEMS.flatMap(s => s.organs.map(o => Object.assign({ sys: s.id }, o)));

  /* ---- Câu đố: l = 1 dễ, 2 vừa, 3 khó. e = lời giải thích, không nằm trong câu hỏi ---- */
  const QUIZ = [
    { l: 1, q: 'Bộ phận nào bơm máu đi khắp cơ thể?', a: 'Tim', w: ['Phổi', 'Dạ dày', 'Gan'], e: 'Tim đập đều đặn để đẩy máu đi khắp nơi.' },
    { l: 1, q: 'Chúng ta dùng bộ phận nào để thở?', a: 'Phổi', w: ['Tim', 'Dạ dày', 'Thận'], e: 'Phổi lấy ôxy và thải khí cacbonic.' },
    { l: 1, q: 'Bộ phận nào chỉ huy cơ thể và giúp ta suy nghĩ?', a: 'Não', w: ['Tim', 'Phổi', 'Gan'], e: 'Não là trung tâm chỉ huy của cơ thể.' },
    { l: 1, q: 'Thức ăn được nghiền nhỏ đầu tiên ở đâu?', a: 'Ở miệng', w: ['Ở dạ dày', 'Ở ruột già', 'Ở gan'], e: 'Răng nghiền nhỏ thức ăn, nước bọt làm mềm thức ăn.' },
    { l: 1, q: 'Thức ăn đi xuống dạ dày qua ống nào?', a: 'Thực quản', w: ['Khí quản', 'Mạch máu', 'Ruột non'], e: 'Thực quản là ống nối miệng với dạ dày.' },
    { l: 1, q: 'Hộp sọ bảo vệ bộ phận nào?', a: 'Não', w: ['Tim', 'Phổi', 'Dạ dày'], e: 'Hộp sọ như chiếc mũ bảo hiểm cứng cho não.' },
    { l: 1, q: 'Xương sườn bảo vệ bộ phận nào?', a: 'Tim và phổi', w: ['Não', 'Dạ dày', 'Bàng quang'], e: 'Xương sườn tạo thành chiếc lồng che chở tim và phổi.' },
    { l: 1, q: 'Mỗi người thường có mấy quả thận?', a: '2 quả', w: ['1 quả', '3 quả', '4 quả'], e: 'Hai quả thận hình hạt đậu lọc máu cho em.' },
    { l: 1, q: 'Chúng ta có mấy lá phổi?', a: '2 lá', w: ['1 lá', '3 lá', '4 lá'], e: 'Em có một lá phổi bên trái và một lá phổi bên phải.' },
    { l: 1, q: 'Xương nào dài nhất cơ thể?', a: 'Xương đùi', w: ['Xương sườn', 'Xương sọ', 'Xương tay'], e: 'Xương đùi vừa dài vừa khỏe để nâng đỡ cả cơ thể.' },
    { l: 1, q: 'Nơi nào chứa nước tiểu?', a: 'Bàng quang', w: ['Dạ dày', 'Ruột non', 'Gan'], e: 'Bàng quang là túi chứa nước tiểu.' },
    { l: 1, q: 'Hệ tiêu hóa giúp cơ thể làm gì?', a: 'Biến thức ăn thành chất dinh dưỡng', w: ['Giúp ta nhìn thấy', 'Giúp ta nghe', 'Giúp ta thở'], e: 'Chất dinh dưỡng giúp em lớn lên và có sức khỏe.' },

    { l: 2, q: 'Khi hít vào, phổi lấy khí gì từ không khí?', a: 'Ôxy', w: ['Khí cacbonic', 'Khí heli', 'Hơi nước'], e: 'Ôxy theo máu đi nuôi toàn bộ cơ thể.' },
    { l: 2, q: 'Máu chạy khắp cơ thể qua đâu?', a: 'Mạch máu', w: ['Thực quản', 'Khí quản', 'Dây thần kinh'], e: 'Mạch máu là những ống nhỏ dẫn máu đi khắp nơi.' },
    { l: 2, q: 'Ruột non làm việc gì?', a: 'Hút chất dinh dưỡng vào máu', w: ['Chứa nước tiểu', 'Bơm máu', 'Giúp ta thở'], e: 'Ruột non dài khoảng 6 mét nên hút được rất nhiều chất.' },
    { l: 2, q: 'Gan làm việc gì?', a: 'Xử lý chất trong máu và tạo ra mật', w: ['Giúp ta thở', 'Bơm máu', 'Chứa nước tiểu'], e: 'Mật giúp tiêu hóa mỡ.' },
    { l: 2, q: 'Thận làm việc gì?', a: 'Lọc máu và tạo ra nước tiểu', w: ['Bơm máu đi khắp cơ thể', 'Giúp ta nghe', 'Nghiền nhỏ thức ăn'], e: 'Thận giữ lại chất tốt và thải chất thải ra ngoài.' },
    { l: 2, q: 'Tủy sống nằm ở đâu?', a: 'Trong cột sống', w: ['Trong hộp sọ', 'Trong lồng ngực', 'Trong bụng'], e: 'Cột sống bảo vệ tủy sống như một ống cứng.' },
    { l: 2, q: 'Dây thần kinh giống thứ gì trong nhà?', a: 'Dây điện truyền tin', w: ['Ống nước', 'Cái quạt', 'Cửa sổ'], e: 'Dây thần kinh truyền tin giữa não và cơ thể.' },
    { l: 2, q: 'Cơ hoành giúp ta làm gì?', a: 'Thở', w: ['Nhìn', 'Nghe', 'Ngửi'], e: 'Cơ hoành kéo xuống để không khí tràn vào phổi.' },
    { l: 2, q: 'Mạch máu nào đưa máu từ tim đi nuôi cơ thể?', a: 'Động mạch', w: ['Tĩnh mạch', 'Khí quản', 'Thực quản'], e: 'Tĩnh mạch đưa máu trở về tim.' },
    { l: 2, q: 'Quả tim của em to gần bằng gì?', a: 'Nắm tay của em', w: ['Quả bóng đá', 'Hạt đậu', 'Quả dưa hấu'], e: 'Tim của người lớn to cỡ nắm tay của chính người đó.' },
    { l: 2, q: 'Dạ dày trộn thức ăn với chất gì?', a: 'Dịch vị', w: ['Nước ngọt', 'Sữa', 'Mật ong'], e: 'Dịch vị có tính axit giúp làm nhỏ thức ăn.' },

    { l: 3, q: 'Bộ phận lớn nhất của cơ thể là gì?', a: 'Da', w: ['Gan', 'Phổi', 'Ruột non'], e: 'Da bao phủ toàn bộ cơ thể và bảo vệ em.' },
    { l: 3, q: 'Ruột non dài khoảng bao nhiêu?', a: 'Khoảng 6 mét', w: ['Khoảng 6 cm', 'Khoảng 60 cm', 'Khoảng 60 mét'], e: 'Ruột non rất dài nhưng uốn cuộn gọn trong bụng.' },
    { l: 3, q: 'Người lớn có bao nhiêu chiếc xương?', a: '206 chiếc', w: ['106 chiếc', '306 chiếc', '56 chiếc'], e: 'Em bé có nhiều xương nhỏ hơn, lớn lên các xương dính lại với nhau.' },
    { l: 3, q: 'Vì sao ta bị nấc cụt?', a: 'Cơ hoành co giật bất ngờ', w: ['Tim đập sai nhịp', 'Não bị mệt', 'Gan bị đau'], e: 'Cơ hoành co giật làm không khí vào phổi đột ngột.' },
    { l: 3, q: 'Mỗi ngày tim đập khoảng bao nhiêu lần?', a: 'Khoảng 100.000 lần', w: ['Khoảng 100 lần', 'Khoảng 1.000 lần', 'Khoảng 10 triệu lần'], e: 'Tim làm việc không nghỉ, cả khi em ngủ.' },
    { l: 3, q: 'Lá phổi nào nhỏ hơn một chút?', a: 'Phổi bên trái', w: ['Phổi bên phải', 'Hai lá bằng nhau', 'Tùy từng người'], e: 'Phổi bên trái nhường chỗ cho tim.' },
    { l: 3, q: 'Cơ nào làm việc suốt đời mà không biết mệt?', a: 'Cơ tim', w: ['Cơ bắp tay', 'Cơ đùi', 'Cơ bụng'], e: 'Cơ tim tự co bóp, em không cần điều khiển.' },
    { l: 3, q: 'Tin từ não truyền xuống tay chân qua đâu?', a: 'Tủy sống và dây thần kinh', w: ['Khí quản và phổi', 'Thực quản và dạ dày', 'Gan và thận'], e: 'Tin đi rất nhanh dọc theo dây thần kinh.' },
    { l: 3, q: 'Cơ thể người có khoảng bao nhiêu cơ?', a: 'Hơn 600 cơ', w: ['Hơn 60 cơ', 'Hơn 6 cơ', 'Hơn 6.000 cơ'], e: 'Rất nhiều cơ cùng làm việc mỗi khi em cử động.' },
    { l: 1, q: 'Chúng ta nhìn mọi vật bằng bộ phận nào?', a: 'Mắt', w: ['Tai', 'Mũi', 'Miệng'], e: 'Mắt giúp ta nhìn thấy màu sắc và hình dạng.' },
    { l: 1, q: 'Chúng ta nghe âm thanh bằng bộ phận nào?', a: 'Tai', w: ['Mắt', 'Mũi', 'Tay'], e: 'Tai nhận âm thanh và báo cho não.' },
    { l: 1, q: 'Bộ phận nào giúp ta ngửi mùi?', a: 'Mũi', w: ['Tai', 'Lưỡi', 'Mắt'], e: 'Mũi ngửi được mùi thơm và cả mùi khét.' },
    { l: 1, q: 'Cơ thể em có mấy quả tim?', a: '1 quả', w: ['2 quả', '3 quả', '4 quả'], e: 'Mỗi người chỉ có một trái tim.' },
    { l: 1, q: 'Khung xương giúp cơ thể làm gì?', a: 'Nâng đỡ và giữ dáng', w: ['Nghe âm thanh', 'Nhìn thấy đồ vật', 'Ngửi mùi thơm'], e: 'Nhờ xương mà ta đứng thẳng được.' },
    { l: 2, q: 'Bộ phận nào giúp ta nếm vị của thức ăn?', a: 'Lưỡi', w: ['Tai', 'Mũi', 'Răng'], e: 'Lưỡi nếm được vị ngọt, mặn, chua và đắng.' },
    { l: 2, q: 'Khi em chạy nhảy, tim đập thế nào?', a: 'Nhanh hơn', w: ['Chậm lại', 'Dừng lại', 'Không thay đổi'], e: 'Cơ thể cần nhiều ôxy hơn nên tim đập nhanh.' },
    { l: 2, q: 'Chất nào trong thức ăn giúp xương chắc khỏe?', a: 'Canxi', w: ['Đường', 'Muối ăn', 'Nước ngọt'], e: 'Sữa, cá nhỏ và rau xanh có nhiều canxi.' },
    { l: 2, q: 'Răng sữa của trẻ em sẽ làm gì khi lớn lên?', a: 'Rụng và được thay bằng răng mới', w: ['Mọc thêm mãi', 'Biến thành xương', 'Không bao giờ rụng'], e: 'Răng vĩnh viễn mọc lên thay cho răng sữa.' },
    { l: 2, q: 'Mi mắt giúp ta làm gì?', a: 'Che chắn và bảo vệ mắt', w: ['Giúp ta nghe rõ', 'Giúp ta ngửi mùi', 'Giúp ta chạy nhanh'], e: 'Chớp mắt giúp bụi bay ra khỏi mắt.' },
    { l: 2, q: 'Ôxy từ phổi vào máu rồi đi đến đâu?', a: 'Khắp nơi trong cơ thể', w: ['Chỉ đến chân', 'Chỉ đến tóc', 'Chỉ đến mũi'], e: 'Máu đưa ôxy đến mọi bộ phận.' },
    { l: 3, q: 'Mỗi người có bao nhiêu chiếc răng sữa?', a: '20 chiếc', w: ['10 chiếc', '28 chiếc', '32 chiếc'], e: 'Trẻ nhỏ có đủ 20 chiếc răng sữa.' },
    { l: 3, q: 'Chiếc xương nhỏ nhất cơ thể nằm ở đâu?', a: 'Trong tai', w: ['Trong ngón chân', 'Trong mũi', 'Trong bàn tay'], e: 'Xương bàn đạp trong tai chỉ to bằng hạt gạo.' },
    { l: 3, q: 'Máu đi qua phổi để làm gì?', a: 'Lấy ôxy và thải khí cacbonic', w: ['Lấy thức ăn', 'Lọc nước tiểu', 'Làm nóng nước'], e: 'Phổi là nơi đổi khí: ôxy vào, khí cacbonic ra.' },
    { l: 3, q: 'Cơ thể người có phần nước nhiều hay ít?', a: 'Hơn một nửa là nước', w: ['Hầu như không có nước', 'Chỉ có một giọt', 'Khoảng một phần mười'], e: 'Nước chiếm khoảng 6 phần 10 cơ thể, nên ta cần uống đủ nước.' },
  ];

  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  /* Một lượt đố 10 câu: 4 dễ, 4 vừa, 2 khó, xếp từ dễ đến khó. */
  function buildQuiz() {
    const pick = (l, n) => shuffle(QUIZ.filter(x => x.l === l)).slice(0, n);
    return [].concat(pick(1, 4), pick(2, 4), pick(3, 2)).map(x => ({ q: x.q, a: x.a, e: x.e, opts: shuffle([x.a].concat(x.w)) }));
  }

  /* Hình cơ thể: một khung SVG, mỗi hệ là một nhóm .bsys (chỉ hiện nhóm đang chọn), mỗi bộ phận là một nhóm .bo bấm được. */
  function svg() {
    const limbs = [['M66 118 L46 205 L40 280', 22, 18], ['M174 118 L194 205 L200 280', 22, 18], ['M100 292 L96 395 L92 485', 32, 28], ['M140 292 L144 395 L148 485', 32, 28]];
    const sil = '<ellipse class="bsil" cx="120" cy="46" rx="30" ry="36"/><rect class="bsil" x="108" y="78" width="24" height="26" rx="6"/>'
      + limbs.map(l => `<path d="${l[0]}" fill="none" class="bsil-o" stroke-width="${l[1]}" stroke-linecap="round"/><path d="${l[0]}" fill="none" class="bsil-f" stroke-width="${l[2]}" stroke-linecap="round"/>`).join('')
      + '<path class="bsil" d="M70 108 Q120 92 170 108 L178 215 Q172 262 164 292 L76 292 Q68 262 62 215 Z"/>';
    const sys = SYSTEMS.map(s => `<g class="bsys" data-sys="${s.id}">${s.deco}${s.organs.map(o => `<g class="bo" data-organ="${o.id}" tabindex="0" role="button" aria-label="${o.name}">${o.svg}</g>`).join('')}</g>`).join('');
    return `<svg viewBox="0 0 240 500" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hình cơ thể người">${sil}${sys}</svg>`;
  }

  return { SYSTEMS, ORGANS, QUIZ, buildQuiz, svg };
});
