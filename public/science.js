/* Lớp Khoa học cho OplaKid: 7 chủ đề khoa học tự nhiên cho bé tiểu học (tham khảo các chủ đề môn Khoa học tiểu học của Singapore):
 * vòng tuần hoàn của nước, lực ma sát, thực vật, động vật, chuỗi thức ăn, các thể của nước, ánh sáng và bóng.
 * Mỗi chủ đề có phần giới thiệu, một hoạt động tương tác (mount) và câu đố. Dữ liệu dùng được cả ở Node (node tests/science.test.js).
 * Hoạt động chỉ chạy trong trình duyệt, không gọi mạng và không dùng script nội tuyến (CSP của trang chỉ cho script từ chính trang). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.OplaScience = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const ANIMAL_GROUPS = {
    mammal: { name: 'Thú', icon: '🐾', trait: 'Thú có lông mao và nuôi con bằng sữa.' },
    bird: { name: 'Chim', icon: '🐦', trait: 'Chim có lông vũ, có cánh và đẻ trứng.' },
    fish: { name: 'Cá', icon: '🐟', trait: 'Cá thở bằng mang, có vây và sống dưới nước.' },
    reptile: { name: 'Bò sát', icon: '🦎', trait: 'Bò sát có da khô và vảy, bò hoặc trườn trên mặt đất.' },
    amphibian: { name: 'Lưỡng cư', icon: '🐸', trait: 'Lưỡng cư có da ẩm, lúc nhỏ sống dưới nước, lớn lên sống được cả trên cạn.' },
    insect: { name: 'Côn trùng', icon: '🐝', trait: 'Côn trùng có 6 chân và thân chia làm ba phần.' }
  };
  const ANIMALS = [
    ['🐘', 'Con voi', 'mammal'], ['🐅', 'Con hổ', 'mammal'], ['🐬', 'Cá heo', 'mammal'], ['🦇', 'Con dơi', 'mammal'], ['🐄', 'Con bò', 'mammal'], ['🐒', 'Con khỉ', 'mammal'],
    ['🐧', 'Chim cánh cụt', 'bird'], ['🦉', 'Con cú', 'bird'], ['🦆', 'Con vịt', 'bird'], ['🐓', 'Con gà', 'bird'], ['🦜', 'Con vẹt', 'bird'], ['🦅', 'Đại bàng', 'bird'],
    ['🐟', 'Con cá', 'fish'], ['🐠', 'Cá nhiệt đới', 'fish'], ['🦈', 'Cá mập', 'fish'], ['🐡', 'Cá nóc', 'fish'],
    ['🐍', 'Con rắn', 'reptile'], ['🐢', 'Con rùa', 'reptile'], ['🐊', 'Cá sấu', 'reptile'], ['🦎', 'Thằn lằn', 'reptile'],
    ['🐸', 'Con ếch', 'amphibian'],
    ['🐝', 'Con ong', 'insect'], ['🦋', 'Con bướm', 'insect'], ['🐜', 'Con kiến', 'insect'], ['🐞', 'Bọ rùa', 'insect'], ['🦗', 'Con dế', 'insect']
  ];
  /* Chuỗi thức ăn: xếp từ sinh vật được ăn đến sinh vật ăn nó (mũi tên chỉ về phía con vật ăn). */
  const CHAINS = [
    [['🌿', 'Cỏ'], ['🦗', 'Châu chấu'], ['🐸', 'Ếch'], ['🐍', 'Rắn']],
    [['🌾', 'Lúa'], ['🐭', 'Chuột'], ['🐍', 'Rắn'], ['🦅', 'Đại bàng']],
    [['🥬', 'Rau'], ['🐛', 'Sâu'], ['🐦', 'Chim sẻ'], ['🦉', 'Cú']],
    [['🌱', 'Cây non'], ['🐇', 'Thỏ'], ['🦊', 'Cáo']]
  ];

  const TOPICS = [
    { id: 'water', name: 'Vòng tuần hoàn của nước', icon: '💧', color: '#3b82f6',
      intro: 'Nước trên Trái Đất không bao giờ mất đi. Nó đi theo một vòng tròn: bay lên trời, rơi xuống đất rồi lại chảy ra biển.',
      facts: ['Nước có ba thể: rắn (băng), lỏng (nước) và khí (hơi nước).', 'Mặt Trời làm nước bay hơi. Hơi nước lên cao gặp lạnh thì ngưng tụ thành mây.', 'Nước trong mây nặng dần rồi rơi xuống thành mưa, chảy ra sông, suối và biển.', 'Vòng này lặp lại mãi nên nước được dùng đi dùng lại. Em hãy tiết kiệm nước nhé!'],
      act: 'Em bấm vào từng bước, hoặc bấm "Chạy cả vòng" để xem nước đi.' },
    { id: 'friction', name: 'Lực ma sát', icon: '🛷', color: '#d9822b',
      intro: 'Ma sát là lực xuất hiện khi hai bề mặt cọ vào nhau. Ma sát làm vật chuyển động chậm lại rồi dừng.',
      facts: ['Bề mặt càng nhám thì ma sát càng lớn. Bề mặt càng trơn thì ma sát càng nhỏ.', 'Ma sát có ích: giúp giày bám đất khi đi và giúp phanh xe dừng lại.', 'Ma sát cũng có hại: làm đế giày mòn và làm máy móc nóng lên. Người ta bôi dầu để giảm ma sát.', 'Ma sát luôn ngược chiều với chiều chuyển động của vật.'],
      act: 'Em chọn một bề mặt rồi bấm "Đẩy hộp". Hộp sẽ trượt xa hay gần?' },
    { id: 'plant', name: 'Thực vật', icon: '🌱', color: '#3fae56',
      intro: 'Cây là sinh vật tự làm ra thức ăn. Mỗi bộ phận của cây có một nhiệm vụ riêng.',
      facts: ['Cây cần ánh sáng, nước và không khí để sống và lớn lên.', 'Lá dùng ánh sáng, nước và khí cacbonic để làm ra thức ăn cho cây, và thải ra ôxy.', 'Rễ hút nước và chất khoáng từ đất, đồng thời giữ cây đứng vững.', 'Hạt nảy mầm thành cây con, cây lớn lên ra hoa, hoa kết quả và có hạt mới.'],
      act: 'Em bấm vào từng bộ phận của cây và từng bước của vòng đời cây.' },
    { id: 'animal', name: 'Động vật', icon: '🐾', color: '#8b5cf6',
      intro: 'Người ta chia động vật thành các nhóm dựa vào đặc điểm cơ thể. Em thử xếp từng con vào đúng nhóm nhé!',
      facts: ['Thú có lông mao và nuôi con bằng sữa. Cá heo và dơi cũng là thú.', 'Chim có lông vũ, có cánh và đẻ trứng. Chim cánh cụt là chim nhưng không bay được.', 'Cá thở bằng mang và sống dưới nước. Bò sát có da khô và vảy, như rắn, rùa, thằn lằn.', 'Ếch là lưỡng cư: lúc nhỏ sống dưới nước, lớn lên sống được cả trên cạn. Côn trùng có 6 chân.'],
      act: 'Em xem con vật rồi chọn nhóm của nó. Mỗi lượt có 8 con.' },
    { id: 'chain', name: 'Chuỗi thức ăn', icon: '🦊', color: '#e0722f',
      intro: 'Cây tự làm thức ăn. Động vật ăn cây hoặc ăn động vật khác. Mũi tên chỉ ra thức ăn đi về đâu.',
      facts: ['Cây xanh là sinh vật sản xuất: tự làm thức ăn nhờ ánh sáng Mặt Trời.', 'Động vật ăn cây hoặc ăn động vật khác gọi là sinh vật tiêu thụ.', 'Mũi tên chỉ về phía con vật đi ăn. Ví dụ cỏ → châu chấu nghĩa là châu chấu ăn cỏ.', 'Năng lượng đầu tiên của mọi chuỗi thức ăn đều đến từ Mặt Trời.'],
      act: 'Em bấm các sinh vật theo thứ tự: bắt đầu từ cây, rồi con vật ăn nó, rồi con vật ăn tiếp theo.' },
    { id: 'matter', name: 'Rắn, lỏng, khí', icon: '🧊', color: '#38a8d8',
      intro: 'Nước có thể là băng, nước hoặc hơi nước. Nóng hay lạnh làm các hạt nhỏ xíu của nước chuyển động nhanh hay chậm.',
      facts: ['Ở thể rắn, các hạt nằm sát nhau và chỉ rung nhẹ tại chỗ. Băng giữ nguyên hình dạng.', 'Ở thể lỏng, các hạt trượt qua nhau. Nước chảy được và có hình dạng của vật đựng nó.', 'Ở thể khí, các hạt bay rất nhanh và tản ra khắp nơi. Hơi nước lấp đầy cả không gian.', 'Nước đóng băng ở 0 °C và sôi ở 100 °C (ở nơi gần mực nước biển).'],
      act: 'Em kéo thanh nhiệt độ để làm lạnh hoặc đun nóng nước.' },
    { id: 'light', name: 'Ánh sáng và bóng', icon: '🔦', color: '#d99a00',
      intro: 'Ánh sáng đi theo đường thẳng. Khi một vật chắn ánh sáng thì phía sau vật có bóng.',
      facts: ['Ánh sáng đi theo đường thẳng, nên vật chắn ánh sáng tạo ra bóng.', 'Vật cản sáng không cho ánh sáng đi qua, như tấm gỗ. Vật trong suốt cho ánh sáng đi qua, như kính.', 'Vật càng gần nguồn sáng thì bóng càng to. Vật càng xa nguồn sáng thì bóng càng nhỏ.', 'Mặt Trời là nguồn sáng tự nhiên lớn nhất. Mặt Trăng không tự phát sáng.'],
      act: 'Em kéo thanh để đưa vật lại gần hoặc ra xa đèn, rồi xem bóng thay đổi.' }
  ];

  /* ---- Câu đố: l = 1 dễ, 2 vừa, 3 khó. e = lời giải thích ngắn. ---- */
  const QUIZ = [
    { l: 1, t: 'water', q: 'Nước từ biển bay lên trời nhờ đâu?', a: 'Nhờ Mặt Trời làm nóng', w: ['Nhờ gió thổi', 'Nhờ cá bơi', 'Nhờ trăng sáng'], e: 'Mặt Trời làm nước bay hơi.' },
    { l: 1, t: 'water', q: 'Mây được tạo thành từ gì?', a: 'Những giọt nước nhỏ li ti', w: ['Bông gòn', 'Khói', 'Cát bụi'], e: 'Hơi nước gặp lạnh ngưng tụ thành giọt nước nhỏ.' },
    { l: 2, t: 'water', q: 'Hơi nước gặp lạnh trên cao thì xảy ra điều gì?', a: 'Ngưng tụ thành giọt nước', w: ['Biến mất hẳn', 'Biến thành cát', 'Bay ra ngoài Trái Đất'], e: 'Các giọt nước nhỏ tụ lại thành mây.' },
    { l: 2, t: 'water', q: 'Nước lỏng biến thành hơi nước gọi là gì?', a: 'Bay hơi', w: ['Ngưng tụ', 'Đóng băng', 'Nóng chảy'], e: 'Bay hơi cần nhiệt từ Mặt Trời.' },
    { l: 3, t: 'water', q: 'Vì sao nước trên Trái Đất dùng mãi không hết?', a: 'Nước đi vòng tròn và được dùng lại', w: ['Mưa tạo ra nước mới từ không khí', 'Nước biển không bao giờ bay hơi', 'Mặt Trời tạo ra nước'], e: 'Nước bay lên, rơi xuống rồi lại chảy ra biển.' },

    { l: 1, t: 'friction', q: 'Bề mặt nào trơn nhất?', a: 'Mặt băng', w: ['Tấm thảm', 'Giấy nhám', 'Cát khô'], e: 'Mặt băng trơn nên ma sát rất nhỏ.' },
    { l: 1, t: 'friction', q: 'Khi xoa hai bàn tay vào nhau, tay thấy thế nào?', a: 'Nóng lên', w: ['Lạnh đi', 'Nặng hơn', 'Ướt đi'], e: 'Ma sát làm tay nóng lên.' },
    { l: 2, t: 'friction', q: 'Bề mặt càng nhám thì ma sát thế nào?', a: 'Càng lớn', w: ['Càng nhỏ', 'Không đổi', 'Biến mất'], e: 'Vật trượt trên mặt nhám sẽ dừng nhanh hơn.' },
    { l: 2, t: 'friction', q: 'Vì sao đế giày có nhiều rãnh?', a: 'Để tăng ma sát, đỡ trượt ngã', w: ['Để giày nhẹ hơn', 'Để giày đẹp hơn', 'Để giảm ma sát'], e: 'Rãnh giúp giày bám mặt đường.' },
    { l: 3, t: 'friction', q: 'Người ta tra dầu vào máy móc để làm gì?', a: 'Để giảm ma sát', w: ['Để tăng ma sát', 'Để máy nặng hơn', 'Để máy đổi màu'], e: 'Ít ma sát thì máy ít mòn và ít nóng.' },

    { l: 1, t: 'plant', q: 'Bộ phận nào của cây hút nước từ đất?', a: 'Rễ', w: ['Lá', 'Hoa', 'Quả'], e: 'Rễ hút nước và chất khoáng, lại giữ cây đứng vững.' },
    { l: 1, t: 'plant', q: 'Cây cần gì để sống?', a: 'Ánh sáng, nước và không khí', w: ['Chỉ cần đường', 'Chỉ cần đá', 'Chỉ cần bóng tối'], e: 'Cây thiếu ánh sáng hoặc nước sẽ yếu đi.' },
    { l: 2, t: 'plant', q: 'Bộ phận nào của cây làm ra thức ăn?', a: 'Lá', w: ['Rễ', 'Thân', 'Hạt'], e: 'Lá dùng ánh sáng Mặt Trời để làm thức ăn.' },
    { l: 2, t: 'plant', q: 'Thân cây có nhiệm vụ gì?', a: 'Nâng đỡ cây và dẫn nước đi khắp cây', w: ['Làm ra hạt', 'Thu hút ong bướm', 'Thải ra khí gas'], e: 'Thân nối rễ với lá.' },
    { l: 2, t: 'plant', q: 'Vòng đời của cây đi theo thứ tự nào?', a: 'Hạt, cây con, cây lớn, ra hoa, kết quả', w: ['Quả, hạt, hoa, cây con, cây lớn', 'Hoa, hạt, cây lớn, cây con, quả', 'Cây lớn, hạt, quả, hoa, cây con'], e: 'Quả có hạt mới, vòng đời lại bắt đầu.' },
    { l: 3, t: 'plant', q: 'Cây xanh thải ra khí gì khi làm thức ăn?', a: 'Ôxy', w: ['Khí cacbonic', 'Khí gas', 'Khói'], e: 'Ôxy giúp người và động vật thở.' },

    { l: 1, t: 'animal', q: 'Con vật nào là thú?', a: 'Con voi', w: ['Con gà', 'Con cá', 'Con ong'], e: 'Thú có lông mao và nuôi con bằng sữa.' },
    { l: 1, t: 'animal', q: 'Chỉ chim mới có điều gì?', a: 'Lông vũ', w: ['Vảy', 'Mang', 'Lông mao'], e: 'Mọi loài chim đều có lông vũ.' },
    { l: 2, t: 'animal', q: 'Cá thở bằng gì?', a: 'Mang', w: ['Phổi như em', 'Da khô', 'Cái mũi to'], e: 'Mang lấy ôxy hòa trong nước.' },
    { l: 2, t: 'animal', q: 'Côn trùng có mấy chân?', a: '6 chân', w: ['4 chân', '8 chân', '10 chân'], e: 'Ong, bướm, kiến đều có 6 chân.' },
    { l: 3, t: 'animal', q: 'Cá heo thuộc nhóm nào?', a: 'Nhóm thú', w: ['Nhóm cá', 'Nhóm bò sát', 'Nhóm chim'], e: 'Cá heo thở bằng phổi và nuôi con bằng sữa.' },
    { l: 3, t: 'animal', q: 'Con ếch thuộc nhóm nào?', a: 'Nhóm lưỡng cư', w: ['Nhóm bò sát', 'Nhóm cá', 'Nhóm côn trùng'], e: 'Ếch sống được cả dưới nước và trên cạn.' },

    { l: 1, t: 'chain', q: 'Cây xanh làm thức ăn nhờ năng lượng từ đâu?', a: 'Mặt Trời', w: ['Mặt Trăng', 'Gió', 'Đất'], e: 'Mọi chuỗi thức ăn đều bắt đầu từ năng lượng Mặt Trời.' },
    { l: 2, t: 'chain', q: 'Trong chuỗi cỏ → châu chấu → ếch → rắn, ai ăn ếch?', a: 'Rắn', w: ['Cỏ', 'Châu chấu', 'Không ai'], e: 'Mũi tên chỉ về phía con vật đi ăn.' },
    { l: 2, t: 'chain', q: 'Con vật chỉ ăn cây gọi là gì?', a: 'Động vật ăn thực vật', w: ['Động vật ăn thịt', 'Cây xanh', 'Sinh vật sản xuất'], e: 'Thỏ, bò, trâu là động vật ăn thực vật.' },
    { l: 3, t: 'chain', q: 'Mũi tên trong chuỗi thức ăn chỉ điều gì?', a: 'Thức ăn đi về phía con vật ăn nó', w: ['Con vật chạy trốn', 'Con vật nhỏ hơn', 'Hướng gió thổi'], e: 'Ví dụ cỏ → châu chấu nghĩa là châu chấu ăn cỏ.' },
    { l: 3, t: 'chain', q: 'Vì sao cây xanh gọi là sinh vật sản xuất?', a: 'Vì cây tự làm ra thức ăn', w: ['Vì cây ăn thịt', 'Vì cây biết chạy', 'Vì cây mua thức ăn'], e: 'Động vật không tự làm được thức ăn nên phải ăn cây hoặc ăn động vật khác.' },

    { l: 1, t: 'matter', q: 'Nước đá là nước ở thể nào?', a: 'Thể rắn', w: ['Thể lỏng', 'Thể khí', 'Không phải nước'], e: 'Nước đá là nước đã đóng băng.' },
    { l: 1, t: 'matter', q: 'Hơi nước là nước ở thể nào?', a: 'Thể khí', w: ['Thể rắn', 'Thể lỏng', 'Thể đá'], e: 'Các hạt hơi nước bay rất nhanh.' },
    { l: 2, t: 'matter', q: 'Nước đóng băng ở nhiệt độ nào?', a: '0 °C', w: ['50 °C', '100 °C', '-100 °C'], e: '100 °C là nhiệt độ nước sôi.' },
    { l: 2, t: 'matter', q: 'Khi đun nóng, các hạt nước chuyển động thế nào?', a: 'Nhanh hơn', w: ['Chậm hơn', 'Đứng yên', 'Biến mất'], e: 'Càng nóng, các hạt càng chuyển động nhanh.' },
    { l: 3, t: 'matter', q: 'Ở thể nào các hạt nằm sát nhau và chỉ rung nhẹ tại chỗ?', a: 'Thể rắn', w: ['Thể lỏng', 'Thể khí', 'Cả ba thể'], e: 'Vì vậy vật rắn giữ nguyên hình dạng.' },

    { l: 1, t: 'light', q: 'Ánh sáng đi theo đường nào?', a: 'Đường thẳng', w: ['Đường cong', 'Đường xoắn ốc', 'Đường zích zắc'], e: 'Vì ánh sáng đi thẳng nên vật chắn tạo ra bóng.' },
    { l: 2, t: 'light', q: 'Bóng xuất hiện khi nào?', a: 'Khi vật chắn ánh sáng', w: ['Khi có thêm ánh sáng', 'Khi vật đứng yên', 'Khi trời mưa'], e: 'Phía sau vật cản sáng không có ánh sáng chiếu tới.' },
    { l: 2, t: 'light', q: 'Vật nào cho ánh sáng đi qua hết?', a: 'Tấm kính trong', w: ['Tấm gỗ', 'Quyển sách', 'Tấm bìa cứng'], e: 'Vật cho ánh sáng đi qua gọi là vật trong suốt.' },
    { l: 3, t: 'light', q: 'Vật càng gần đèn thì bóng trên tường thế nào?', a: 'Càng to', w: ['Càng nhỏ', 'Không đổi', 'Biến mất'], e: 'Vật gần đèn chắn nhiều tia sáng hơn.' },
    { l: 3, t: 'light', q: 'Nguồn sáng tự nhiên lớn nhất của Trái Đất là gì?', a: 'Mặt Trời', w: ['Mặt Trăng', 'Sao Hỏa', 'Đèn đường'], e: 'Mặt Trăng chỉ phản chiếu ánh sáng Mặt Trời.' },
    { l: 1, t: 'water', q: 'Mưa rơi xuống từ đâu?', a: 'Từ đám mây', w: ['Từ cây', 'Từ đá', 'Từ gió'], e: 'Giọt nước trong mây nặng dần rồi rơi xuống thành mưa.' },
    { l: 3, t: 'water', q: 'Nước mưa chảy ra sông, biển rồi sẽ làm gì?', a: 'Bay hơi và lên mây', w: ['Biến mất mãi mãi', 'Biến thành cát', 'Chảy ra khỏi Trái Đất'], e: 'Nước đi vòng tròn: bay hơi, thành mây, rồi lại rơi xuống.' },
    { l: 1, t: 'friction', q: 'Cầu trượt càng trơn thì em trượt thế nào?', a: 'Nhanh hơn', w: ['Chậm hơn', 'Không trượt được', 'Dừng lại ngay'], e: 'Bề mặt trơn có ít ma sát nên ta trượt nhanh.' },
    { l: 2, t: 'friction', q: 'Phanh xe đạp làm xe dừng lại nhờ lực nào?', a: 'Lực ma sát', w: ['Ánh sáng', 'Nhiệt độ', 'Âm thanh'], e: 'Má phanh cọ vào bánh xe, ma sát làm xe chậm lại.' },
    { l: 1, t: 'plant', q: 'Hạt giống cần gì để nảy mầm?', a: 'Nước và hơi ấm', w: ['Dầu ăn', 'Cát khô và lạnh', 'Muối và đường'], e: 'Hạt gặp nước và hơi ấm sẽ nảy mầm.' },
    { l: 2, t: 'plant', q: 'Hoa có màu sắc và mùi thơm để làm gì?', a: 'Thu hút ong và bướm', w: ['Dọa chim', 'Làm lạnh cây', 'Hút nước'], e: 'Ong bướm giúp hoa thụ phấn để tạo ra quả.' },
    { l: 1, t: 'animal', q: 'Chim đẻ ra gì?', a: 'Trứng', w: ['Con non có lông', 'Hạt', 'Lá'], e: 'Chim mẹ đẻ trứng rồi ấp cho nở thành chim con.' },
    { l: 2, t: 'animal', q: 'Con dơi thuộc nhóm nào?', a: 'Nhóm thú', w: ['Nhóm chim', 'Nhóm cá', 'Nhóm côn trùng'], e: 'Dơi nuôi con bằng sữa nên là thú biết bay.' },
    { l: 1, t: 'chain', q: 'Con thỏ ăn gì?', a: 'Cỏ và rau', w: ['Cá', 'Thịt', 'Đá'], e: 'Thỏ là con vật ăn thực vật.' },
    { l: 2, t: 'chain', q: 'Trong chuỗi lúa → chuột → rắn → đại bàng, ai ăn rắn?', a: 'Đại bàng', w: ['Chuột', 'Lúa', 'Không ai ăn'], e: 'Mũi tên chỉ về phía con vật ăn: rắn bị đại bàng ăn.' },
    { l: 1, t: 'matter', q: 'Hòn đá ở thể nào?', a: 'Thể rắn', w: ['Thể lỏng', 'Thể khí', 'Không có thể nào'], e: 'Hòn đá có hình dạng cố định nên là chất rắn.' },
    { l: 2, t: 'matter', q: 'Khi nước đá tan ra, nó chuyển sang thể nào?', a: 'Thể lỏng', w: ['Thể khí', 'Vẫn là thể rắn', 'Biến mất'], e: 'Nước đá nóng chảy thành nước.' },
    { l: 1, t: 'light', q: 'Vật nào tự phát ra ánh sáng?', a: 'Mặt Trời', w: ['Mặt Trăng', 'Quyển sách', 'Cái bàn'], e: 'Mặt Trời là nguồn sáng, còn Mặt Trăng chỉ phản chiếu ánh sáng.' },
    { l: 3, t: 'light', q: 'Cầu vồng thường xuất hiện khi nào?', a: 'Khi có nắng và hạt nước mưa', w: ['Khi có tuyết', 'Khi trời tối', 'Khi có gió bão'], e: 'Ánh nắng đi qua hạt nước thì tách thành bảy màu.' },
  ];

  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  /* Một lượt đố 10 câu: 4 dễ, 4 vừa, 2 khó, xếp từ dễ đến khó. */
  function buildQuiz() {
    const pick = (l, n) => shuffle(QUIZ.filter(x => x.l === l)).slice(0, n);
    return [].concat(pick(1, 4), pick(2, 4), pick(3, 2)).map(x => ({ q: x.q, a: x.a, e: x.e, opts: shuffle([x.a].concat(x.w)) }));
  }

  /* ================= Hoạt động tương tác (chỉ chạy trong trình duyệt) ================= */
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const q$ = (el, s) => el.querySelector(s);

  /* 1. Vòng tuần hoàn của nước */
  const WATER_STEPS = [
    { id: 'evap', label: '☀️ Bay hơi', text: 'Mặt Trời làm nóng nước ở biển, sông và hồ. Nước biến thành hơi nước và bay lên cao.' },
    { id: 'cond', label: '☁️ Ngưng tụ', text: 'Lên cao thì lạnh. Hơi nước ngưng tụ thành những giọt nước nhỏ li ti và tụ lại thành mây.' },
    { id: 'rain', label: '🌧️ Mưa', text: 'Giọt nước trong mây to dần và nặng dần, rồi rơi xuống thành mưa.' },
    { id: 'flow', label: '🌊 Chảy về biển', text: 'Nước mưa chảy xuống suối, sông rồi về biển. Một vòng mới lại bắt đầu.' }
  ];
  function mountWater(el, hooks) {
    el.innerHTML = '<div class="sci-btnrow" id="w-steps">' + WATER_STEPS.map((s, i) => `<button class="chip" type="button" data-i="${i}" aria-pressed="false">${s.label}</button>`).join('') + '<button class="chip go" type="button" id="w-play">▶ Chạy cả vòng</button></div>'
      + `<svg class="sci-svg" viewBox="0 0 480 300" role="img" aria-label="Vòng tuần hoàn của nước: bay hơi, ngưng tụ, mưa, chảy về biển">
        <rect width="480" height="300" fill="#cfeaff"/>
        <circle cx="62" cy="52" r="26" fill="#ffd23f"/><g stroke="#ffd23f" stroke-width="4" stroke-linecap="round"><path d="M62 12v10M62 82v10M22 52h10M92 52h10M34 24l7 7M83 73l7 7M90 24l-7 7M41 73l-7 7"/></g>
        <path d="M300 300V210L350 130L400 72L440 126L480 165V300Z" fill="#8d7b68"/><path d="M386 92L400 72L416 96L406 90L398 98Z" fill="#fff"/>
        <rect y="222" width="300" height="78" fill="#3b82f6"/><path d="M0 232q18-8 36 0t36 0 36 0 36 0 36 0 36 0 36 0 36 0" fill="none" stroke="#7bb4ff" stroke-width="3"/>
        <g fill="#fff" stroke="#c4d4e6" stroke-width="2"><circle cx="270" cy="62" r="22"/><circle cx="300" cy="50" r="28"/><circle cx="334" cy="62" r="22"/><rect x="270" y="62" width="64" height="22" stroke="none"/></g>
        <g class="ws" data-s="evap" fill="none" stroke="#e8590c" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 9"><path d="M60 214q-12-30 0-60t0-50"/><path d="M118 214q-12-30 0-60t0-50"/><path d="M176 214q-12-30 0-60t0-50"/><text x="40" y="262" fill="#fff" stroke="none" font-size="16" font-weight="700">hơi nước bay lên</text></g>
        <g class="ws" data-s="cond" fill="none" stroke="#6b7280" stroke-width="4" stroke-linecap="round"><path d="M200 112q30-24 62-30" stroke-dasharray="2 9"/><path d="M258 80l-12-2m12 2l-4 10"/><text x="160" y="140" fill="#374151" stroke="none" font-size="16" font-weight="700">ngưng tụ thành mây</text></g>
        <g class="ws" data-s="rain" stroke="#1d6fd1" stroke-width="4" stroke-linecap="round" fill="none"><path class="drop" d="M286 96v20M308 100v20M330 96v20M296 128v20M318 132v20"/><path class="drop d2" d="M286 160v20M308 164v20M330 160v20M296 192v14M318 196v10"/></g>
        <g class="ws" data-s="flow" fill="none" stroke="#2e90fa" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M392 118Q372 182 328 226"/><path d="M344 214l-18 14 6-22"/><text x="338" y="262" fill="#fff" stroke="none" font-size="16" font-weight="700">nước chảy ra biển</text></g>
      </svg><p class="sci-cap" id="w-cap" aria-live="polite">${esc(WATER_STEPS[0].text)}</p>`;
    let cur = 0, timer = 0;
    const set = i => {
      cur = i;
      el.querySelectorAll('.ws').forEach(g => g.classList.toggle('on', g.dataset.s === WATER_STEPS[i].id));
      el.querySelectorAll('#w-steps [data-i]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.i === i)));
      q$(el, '#w-cap').textContent = WATER_STEPS[i].text;
    };
    const stop = () => { clearInterval(timer); timer = 0; q$(el, '#w-play').textContent = '▶ Chạy cả vòng'; };
    el.querySelectorAll('#w-steps [data-i]').forEach(b => b.addEventListener('click', () => { stop(); set(+b.dataset.i); hooks.touch(); }));
    q$(el, '#w-play').addEventListener('click', () => {
      if (timer) { stop(); return; }
      hooks.touch(); set(0); q$(el, '#w-play').textContent = '⏸ Dừng';
      timer = setInterval(() => set((cur + 1) % WATER_STEPS.length), 3200);
    });
    set(0);
    return () => stop();
  }

  /* 2. Lực ma sát: hộp trượt trên các bề mặt khác nhau */
  const SURFACES = [
    { id: 'ice', name: '🧊 Mặt băng', far: 88, steps: 8, text: 'Mặt băng rất trơn nên ma sát nhỏ. Hộp trượt rất xa mới dừng.' },
    { id: 'wood', name: '🪵 Sàn gỗ', far: 56, steps: 5, text: 'Sàn gỗ hơi nhám. Ma sát vừa phải nên hộp trượt được một đoạn.' },
    { id: 'carpet', name: '🟫 Tấm thảm', far: 28, steps: 3, text: 'Tấm thảm xù xì nên ma sát lớn. Hộp dừng nhanh.' },
    { id: 'sand', name: '🏖️ Cát', far: 12, steps: 1, text: 'Cát có ma sát rất lớn. Hộp chỉ trượt một chút là dừng.' }
  ];
  function mountFriction(el, hooks) {
    el.innerHTML = '<div class="sci-btnrow" id="f-surf">' + SURFACES.map((s, i) => `<button class="chip" type="button" data-i="${i}" aria-pressed="${i === 0}">${s.name}</button>`).join('') + '<button class="chip go" type="button" id="f-push">👉 Đẩy hộp</button></div>'
      + '<div class="fric-track" id="f-track" role="img" aria-label="Hộp trượt trên bề mặt"><div class="fric-box" id="f-box">📦</div></div>'
      + '<div class="fric-meter" aria-hidden="true"><i id="f-bar"></i></div><p class="sci-cap" id="f-cap" aria-live="polite"></p>';
    const track = q$(el, '#f-track'), box = q$(el, '#f-box'), bar = q$(el, '#f-bar'), cap = q$(el, '#f-cap');
    let cur = 0, tm = 0;
    const paint = () => { track.dataset.surf = SURFACES[cur].id; cap.textContent = 'Em đã chọn ' + SURFACES[cur].name.replace(/^\S+\s/, '').toLowerCase() + '. Bấm "Đẩy hộp" nhé.'; };
    el.querySelectorAll('#f-surf [data-i]').forEach(b => b.addEventListener('click', () => {
      cur = +b.dataset.i; el.querySelectorAll('#f-surf [data-i]').forEach(x => x.setAttribute('aria-pressed', String(+x.dataset.i === cur)));
      box.style.transition = 'none'; box.style.transform = 'translateX(0)'; bar.style.width = '0%'; paint();
    }));
    q$(el, '#f-push').addEventListener('click', () => {
      hooks.touch(); const S = SURFACES[cur];
      box.style.transition = 'none'; box.style.transform = 'translateX(0)'; bar.style.transition = 'none'; bar.style.width = '0%';
      void box.offsetWidth;
      const w = track.clientWidth - box.clientWidth - 8;
      box.style.transition = 'transform ' + (0.5 + S.far / 60) + 's cubic-bezier(.12,.7,.25,1)';
      box.style.transform = 'translateX(' + Math.round(w * S.far / 100) + 'px)';
      bar.style.transition = 'width ' + (0.5 + S.far / 60) + 's cubic-bezier(.12,.7,.25,1)'; bar.style.width = S.far + '%';
      clearTimeout(tm); cap.textContent = 'Hộp đang trượt...';
      tm = setTimeout(() => { cap.textContent = S.text + ' Ma sát ' + (S.far > 70 ? 'rất nhỏ' : S.far > 40 ? 'vừa' : S.far > 20 ? 'lớn' : 'rất lớn') + '.'; }, 600 + S.far * 16);
    });
    paint();
    return () => clearTimeout(tm);
  }

  /* 3. Thực vật: các bộ phận và vòng đời */
  const PLANT_PARTS = [
    { id: 'root', name: 'Rễ', text: 'Rễ giữ cây đứng vững trong đất và hút nước, chất khoáng cho cây.' },
    { id: 'stem', name: 'Thân', text: 'Thân nâng đỡ cây và dẫn nước, chất dinh dưỡng đi khắp cây.' },
    { id: 'leaf', name: 'Lá', text: 'Lá dùng ánh sáng Mặt Trời để làm ra thức ăn cho cây. Lá cũng thải ra ôxy.' },
    { id: 'flower', name: 'Hoa', text: 'Hoa thu hút ong và bướm. Sau đó hoa sẽ kết thành quả và hạt.' },
    { id: 'fruit', name: 'Quả và hạt', text: 'Quả bảo vệ hạt. Từ hạt, một cây mới có thể mọc lên.' }
  ];
  const LIFE = [
    { e: '🌰', n: 'Hạt', text: 'Hạt nằm trong đất, chờ có nước và hơi ấm.' },
    { e: '🌱', n: 'Nảy mầm', text: 'Hạt hút nước, nảy mầm. Rễ mọc xuống, chồi mọc lên.' },
    { e: '🌿', n: 'Cây con', text: 'Cây con có lá đầu tiên và lớn lên nhờ ánh sáng, nước.' },
    { e: '🌸', n: 'Ra hoa', text: 'Cây trưởng thành ra hoa.' },
    { e: '🍎', n: 'Kết quả', text: 'Hoa kết thành quả. Trong quả có hạt mới, vòng đời lại bắt đầu.' }
  ];
  function mountPlant(el, hooks) {
    el.innerHTML = `<div class="sci-two"><svg class="sci-svg plant" viewBox="0 0 240 300" role="img" aria-label="Cây với rễ, thân, lá, hoa và quả">
        <rect width="240" height="300" fill="#e6f5ff"/><rect y="190" width="240" height="110" fill="#8a5a36"/><rect y="186" width="240" height="8" fill="#5da64a"/>
        <g class="pp" data-p="root" tabindex="0" role="button" aria-label="Rễ"><path d="M120 192V250M120 210Q90 222 70 262M120 212Q150 226 172 258M120 236Q104 250 98 282M120 232Q140 246 144 280" fill="none" stroke="#e9d3a8" stroke-width="6" stroke-linecap="round"/></g>
        <g class="pp" data-p="stem" tabindex="0" role="button" aria-label="Thân"><rect x="112" y="80" width="16" height="114" rx="7" fill="#4c9a3d"/></g>
        <g class="pp" data-p="leaf" tabindex="0" role="button" aria-label="Lá"><path d="M114 150Q70 120 48 148Q82 172 114 150Z" fill="#59b84a"/><path d="M126 130Q170 98 196 124Q160 152 126 130Z" fill="#59b84a"/><path d="M114 112Q88 86 66 98Q84 126 114 112Z" fill="#6cc65a"/></g>
        <g class="pp" data-p="flower" tabindex="0" role="button" aria-label="Hoa"><g transform="translate(120 62)"><circle cx="0" cy="-18" r="12" fill="#ff7aa8"/><circle cx="17" cy="-6" r="12" fill="#ff7aa8"/><circle cx="11" cy="14" r="12" fill="#ff7aa8"/><circle cx="-11" cy="14" r="12" fill="#ff7aa8"/><circle cx="-17" cy="-6" r="12" fill="#ff7aa8"/><circle r="9" fill="#ffd23f"/></g></g>
        <g class="pp" data-p="fruit" tabindex="0" role="button" aria-label="Quả và hạt"><path d="M150 168Q146 152 162 150Q178 152 176 170Q172 188 162 186Q152 186 150 168Z" fill="#e53946"/><path d="M162 150q2-8 8-9" fill="none" stroke="#5da64a" stroke-width="3" stroke-linecap="round"/><ellipse cx="160" cy="168" rx="2.5" ry="4" fill="#fff4d6"/><ellipse cx="168" cy="172" rx="2.5" ry="4" fill="#fff4d6"/></g>
      </svg><div><div class="sci-btnrow" id="p-parts">${PLANT_PARTS.map(p => `<button class="chip" type="button" data-p="${p.id}" aria-pressed="false">${p.name}</button>`).join('')}</div><p class="sci-cap" id="p-cap" aria-live="polite">Em bấm vào một bộ phận của cây nhé.</p></div></div>
      <h3 class="sci-h3">Vòng đời của cây</h3><div class="sci-life" id="p-life">${LIFE.map((s, i) => `<button class="life" type="button" data-i="${i}" aria-pressed="false"><span aria-hidden="true">${s.e}</span><b>${esc(s.n)}</b></button>`).join('<i aria-hidden="true">→</i>')}</div><p class="sci-cap" id="p-lifecap" aria-live="polite">Bấm vào từng bước để xem.</p>`;
    const pickPart = id => {
      const p = PLANT_PARTS.find(x => x.id === id); hooks.touch();
      el.querySelectorAll('.pp').forEach(g => g.classList.toggle('sel', g.dataset.p === id));
      el.querySelectorAll('#p-parts [data-p]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.p === id)));
      q$(el, '#p-cap').textContent = p.name + ': ' + p.text;
    };
    el.querySelectorAll('.pp').forEach(g => { g.addEventListener('click', () => pickPart(g.dataset.p)); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickPart(g.dataset.p); } }); });
    el.querySelectorAll('#p-parts [data-p]').forEach(b => b.addEventListener('click', () => pickPart(b.dataset.p)));
    el.querySelectorAll('#p-life .life').forEach(b => b.addEventListener('click', () => {
      const s = LIFE[+b.dataset.i]; hooks.touch();
      el.querySelectorAll('#p-life .life').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      q$(el, '#p-lifecap').textContent = (+b.dataset.i + 1) + '. ' + s.n + ': ' + s.text;
    }));
    return () => {};
  }

  /* 4. Động vật: xếp từng con vào nhóm */
  function mountAnimal(el, hooks) {
    const gids = Object.keys(ANIMAL_GROUPS);
    el.innerHTML = '<div class="anim-card"><div class="anim-emoji" id="a-emoji" aria-hidden="true"></div><b id="a-name"></b><span class="note" id="a-count"></span></div>'
      + '<div class="sci-btnrow" id="a-groups">' + gids.map(g => `<button class="chip" type="button" data-g="${g}">${ANIMAL_GROUPS[g].icon} ${ANIMAL_GROUPS[g].name}</button>`).join('') + '</div>'
      + '<p class="sci-cap" id="a-cap" aria-live="polite"></p><div class="btns" style="justify-content:flex-start"><button class="btn primary" id="a-next" type="button" hidden>Con tiếp theo</button></div>';
    let list, i, ok, locked;
    const start = () => { list = shuffle(ANIMALS).slice(0, 8); i = 0; ok = 0; show(); };
    const show = () => {
      locked = false; const a = list[i];
      q$(el, '#a-emoji').textContent = a[0]; q$(el, '#a-name').textContent = a[1]; q$(el, '#a-count').textContent = 'Con ' + (i + 1) + '/' + list.length + ' · Đúng ' + ok;
      q$(el, '#a-cap').textContent = 'Con này thuộc nhóm nào?'; q$(el, '#a-next').hidden = true;
      el.querySelectorAll('#a-groups .chip').forEach(b => { b.disabled = false; b.classList.remove('ok', 'bad'); });
    };
    el.querySelectorAll('#a-groups .chip').forEach(b => b.addEventListener('click', () => {
      if (locked) return; locked = true; hooks.touch();
      const a = list[i], good = b.dataset.g === a[2];
      if (good) ok++;
      el.querySelectorAll('#a-groups .chip').forEach(x => { x.disabled = true; if (x.dataset.g === a[2]) x.classList.add('ok'); });
      if (!good) b.classList.add('bad');
      q$(el, '#a-cap').textContent = (good ? 'Đúng rồi! ' : 'Chưa đúng. ' + a[1] + ' thuộc nhóm ' + ANIMAL_GROUPS[a[2]].name.toLowerCase() + '. ') + ANIMAL_GROUPS[a[2]].trait;
      q$(el, '#a-count').textContent = 'Con ' + (i + 1) + '/' + list.length + ' · Đúng ' + ok;
      const nx = q$(el, '#a-next'); nx.textContent = i + 1 >= list.length ? 'Xem kết quả' : 'Con tiếp theo'; nx.hidden = false;
    }));
    q$(el, '#a-next').addEventListener('click', () => {
      if (i + 1 < list.length) { i++; show(); return; }
      q$(el, '#a-emoji').textContent = ok >= 7 ? '🏆' : ok >= 4 ? '👏' : '💪';
      q$(el, '#a-name').textContent = 'Em xếp đúng ' + ok + '/' + list.length + ' con!';
      q$(el, '#a-cap').textContent = ok === list.length ? 'Tuyệt vời! Em là nhà động vật học nhí.' : 'Em chơi lại để xếp đúng nhiều hơn nhé.';
      q$(el, '#a-next').textContent = 'Chơi lại'; q$(el, '#a-next').hidden = false; locked = true; i = list.length; el.querySelectorAll('#a-groups .chip').forEach(b => { b.disabled = true; });
      q$(el, '#a-next').onclick = () => { q$(el, '#a-next').onclick = null; start(); };
    });
    start();
    return () => {};
  }

  /* 5. Chuỗi thức ăn: bấm theo thứ tự */
  function mountChain(el, hooks) {
    el.innerHTML = '<div class="chain-line" id="c-line" aria-live="polite"></div><div class="sci-btnrow" id="c-pool"></div><p class="sci-cap" id="c-cap" aria-live="polite"></p><div class="btns" style="justify-content:flex-start"><button class="btn primary" id="c-next" type="button" hidden>Chuỗi khác</button></div>';
    let idx = -1, chain, got, items;
    const next = () => {
      let k; do { k = Math.floor(Math.random() * CHAINS.length); } while (k === idx && CHAINS.length > 1); idx = k;
      chain = CHAINS[k]; got = 0; items = shuffle(chain.map((c, n) => ({ c, n })));
      q$(el, '#c-line').innerHTML = '<span class="chain-sun" title="Năng lượng từ Mặt Trời">☀️</span>';
      q$(el, '#c-pool').innerHTML = items.map(o => `<button class="chip chain-it" type="button" data-n="${o.n}"><span aria-hidden="true">${o.c[0]}</span> ${esc(o.c[1])}</button>`).join('');
      q$(el, '#c-cap').textContent = 'Bắt đầu từ đâu? Em chọn sinh vật đầu tiên của chuỗi nhé.'; q$(el, '#c-next').hidden = true;
      el.querySelectorAll('#c-pool .chip').forEach(b => b.addEventListener('click', () => pick(b)));
    };
    const pick = b => {
      hooks.touch(); const n = +b.dataset.n;
      if (n !== got) {
        b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 600);
        q$(el, '#c-cap').textContent = got === 0 ? 'Chưa đúng. Chuỗi thức ăn bắt đầu từ cây, vì cây tự làm ra thức ăn.' : 'Chưa đúng. Hãy nghĩ xem ai ăn ' + chain[got - 1][1].toLowerCase() + '.';
        return;
      }
      b.disabled = true; b.classList.add('ok');
      q$(el, '#c-line').insertAdjacentHTML('beforeend', '<i aria-hidden="true">→</i><span class="chain-node"><span aria-hidden="true">' + chain[n][0] + '</span> ' + esc(chain[n][1]) + '</span>');
      got++;
      if (got === chain.length) {
        q$(el, '#c-cap').textContent = 'Giỏi quá! ' + chain.map(c => c[1]).join(' → ') + '. Mũi tên chỉ về phía con vật đi ăn.'; q$(el, '#c-next').hidden = false;
      } else q$(el, '#c-cap').textContent = 'Đúng rồi! Ai ăn ' + chain[n][1].toLowerCase() + '?';
    };
    q$(el, '#c-next').addEventListener('click', next);
    next();
    return () => {};
  }

  /* 6. Rắn, lỏng, khí: các hạt nước theo nhiệt độ */
  function mountMatter(el, hooks) {
    el.innerHTML = '<canvas class="matter-cv" id="m-cv" width="420" height="260" role="img" aria-label="Các hạt nước chuyển động"></canvas>'
      + '<div class="matter-ctl"><span aria-hidden="true">❄️</span><input id="m-t" type="range" min="-20" max="120" value="20" aria-label="Nhiệt độ của nước"><span aria-hidden="true">🔥</span></div>'
      + '<p class="matter-read"><b id="m-temp"></b> · <b id="m-state"></b></p><p class="sci-cap" id="m-cap" aria-live="polite"></p>';
    const cv = q$(el, '#m-cv'), g = cv.getContext('2d'), W = cv.width, H = cv.height, R = 7;
    const cols = 8, rows = 6, N = cols * rows, sx = 26;
    const P = Array.from({ length: N }, (_, k) => ({ hx: W / 2 - (cols - 1) * sx / 2 + (k % cols) * sx, hy: H - 34 - Math.floor(k / cols) * sx, x: 0, y: 0, vx: 0, vy: 0 }));
    P.forEach(p => { p.x = p.hx; p.y = p.hy; });
    let mode = 'liquid', raf = 0, t = 20, last = 0;
    const T = q$(el, '#m-t');
    const MODE = { solid: ['Băng (thể rắn)', 'Các hạt nằm sát nhau và chỉ rung nhẹ tại chỗ, nên băng giữ nguyên hình dạng.', '#7cc4ff'], liquid: ['Nước (thể lỏng)', 'Các hạt trượt qua nhau nên nước chảy được và có hình dạng của vật đựng nó.', '#2f80ed'], gas: ['Hơi nước (thể khí)', 'Các hạt bay rất nhanh và tản ra khắp nơi, lấp đầy cả không gian.', '#8b8cf5'] };
    const modeOf = v => v <= 0 ? 'solid' : v < 100 ? 'liquid' : 'gas';
    const speed = v => mode === 'solid' ? 1.2 : mode === 'liquid' ? 40 + v * 0.8 : 140 + (v - 100) * 4;
    const kick = () => P.forEach(p => { const a = Math.random() * 6.283; p.vx = Math.cos(a); p.vy = Math.sin(a); });
    const label = () => {
      const m = modeOf(t); q$(el, '#m-temp').textContent = '🌡️ ' + t + ' °C'; q$(el, '#m-state').textContent = MODE[m][0]; q$(el, '#m-cap').textContent = MODE[m][1];
    };
    T.addEventListener('input', () => { t = +T.value; hooks.touch(); const m = modeOf(t); if (m !== mode) { mode = m; kick(); } label(); });
    kick(); label();
    const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const frame = now => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
      const top = mode === 'liquid' ? H * .42 : 0, v = speed(t) * (reduce ? .3 : 1);
      g.clearRect(0, 0, W, H);
      g.fillStyle = '#eaf6ff'; g.fillRect(0, 0, W, H);
      if (mode === 'liquid') { g.fillStyle = 'rgba(47,128,237,.12)'; g.fillRect(0, top, W, H - top); }
      g.fillStyle = MODE[mode][2];
      P.forEach(p => {
        if (mode === 'solid') {
          p.x += (p.hx - p.x) * Math.min(1, dt * 8) + (Math.random() - .5) * v; p.y += (p.hy - p.y) * Math.min(1, dt * 8) + (Math.random() - .5) * v;
        } else {
          p.vx += (Math.random() - .5) * .35; p.vy += (Math.random() - .5) * .35;
          const L = Math.hypot(p.vx, p.vy) || 1; p.vx /= L; p.vy /= L;
          p.x += p.vx * v * dt; p.y += p.vy * v * dt;
          if (p.x < R) { p.x = R; p.vx = Math.abs(p.vx); } if (p.x > W - R) { p.x = W - R; p.vx = -Math.abs(p.vx); }
          if (p.y < top + R) { p.y = top + R; p.vy = Math.abs(p.vy); } if (p.y > H - R) { p.y = H - R; p.vy = -Math.abs(p.vy); }
        }
        g.beginPath(); g.arc(p.x, p.y, R, 0, 6.283); g.fill();
      });
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }

  /* 7. Ánh sáng và bóng */
  function mountLight(el, hooks) {
    el.innerHTML = '<svg class="sci-svg" id="l-svg" viewBox="0 0 480 280" role="img" aria-label="Đèn chiếu sáng vào một vật, bóng hiện trên tường">'
      + '<rect width="480" height="280" fill="#2a2e45"/><rect x="438" y="0" width="42" height="280" fill="#e9e4d8"/>'
      + '<polygon id="l-lit" fill="#ffe27a" opacity=".3"/><polygon id="l-ray" fill="#0d0f1c" opacity=".55"/><rect id="l-shadow" x="438" width="42" fill="#2b2b3a" opacity=".85"/>'
      + '<circle cx="44" cy="140" r="16" fill="#ffd23f"/><circle cx="44" cy="140" r="26" fill="#ffd23f" opacity=".25"/><rect x="26" y="168" width="36" height="30" rx="4" fill="#8a8fa8"/>'
      + '<rect id="l-obj" y="115" width="14" height="50" rx="4" fill="#e0722f"/></svg>'
      + '<div class="matter-ctl"><span aria-hidden="true">🔦</span><input id="l-x" type="range" min="0" max="100" value="45" aria-label="Khoảng cách từ vật đến đèn"><span aria-hidden="true">🧱</span></div>'
      + '<p class="matter-read"><b id="l-read"></b></p><p class="sci-cap" id="l-cap" aria-live="polite"></p>';
    const X = q$(el, '#l-x'), obj = q$(el, '#l-obj'), ray = q$(el, '#l-ray'), lit = q$(el, '#l-lit'), sh = q$(el, '#l-shadow');
    const lampX = 44, wallX = 438, h = 50;
    const upd = () => {
      const v = +X.value, ox = 120 + v * 2.4, k = (wallX - lampX) / (ox - lampX), sH = Math.min(270, h * k);
      obj.setAttribute('x', ox - 7);
      lit.setAttribute('points', `${lampX},140 ${ox},${140 - h / 2 - 70} ${ox},${140 + h / 2 + 70}`);
      ray.setAttribute('points', `${ox},${140 - h / 2} ${wallX},${140 - sH / 2} ${wallX},${140 + sH / 2} ${ox},${140 + h / 2}`);
      sh.setAttribute('y', 140 - sH / 2); sh.setAttribute('height', sH);
      q$(el, '#l-read').textContent = sH > 150 ? 'Vật rất gần đèn: bóng rất to' : sH > 90 ? 'Bóng khá to' : sH > 65 ? 'Bóng vừa' : 'Vật xa đèn: bóng nhỏ';
      q$(el, '#l-cap').textContent = 'Ánh sáng đi thẳng và bị vật chắn lại, nên phía sau vật có bóng. Vật càng gần đèn thì bóng càng to.';
    };
    X.addEventListener('input', () => { hooks.touch(); upd(); });
    upd();
    return () => {};
  }

  const MOUNT = { water: mountWater, friction: mountFriction, plant: mountPlant, animal: mountAnimal, chain: mountChain, matter: mountMatter, light: mountLight };
  /* Vẽ hoạt động của một chủ đề vào el. Trả về hàm dọn dẹp (dừng hẹn giờ, dừng hoạt hình). hooks.touch() báo bé đã chơi. */
  function mount(id, el, hooks) { const f = MOUNT[id]; if (!f) return () => {}; return f(el, hooks || { touch() {} }); }

  return { TOPICS, QUIZ, ANIMALS, ANIMAL_GROUPS, CHAINS, buildQuiz, mount };
});
