/* Lớp Vũ trụ cho OplaKid: dữ liệu Hệ Mặt Trời, bộ câu đố và hình 3D.
 * Dùng cho trình duyệt (window.OplaSpace); phần dữ liệu cũng require được trong Node để kiểm tra (node tests/space.test.js).
 * Hình 3D cần three.js do app.js tải; file này không tự gọi mạng. Hình không đúng tỉ lệ (nếu đúng thì hành tinh nhỏ xíu), phần chữ có ghi rõ điều đó. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.OplaSpace = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ---- Dữ liệu: câu ngắn, dễ hiểu với trẻ lớp 1. size = đường kính so với Trái Đất; au = khoảng cách tới Mặt Trời so với Trái Đất ---- */
  const SUN = {
    id: 'sun', name: 'Mặt Trời', icon: '☀️', kind: 'Ngôi sao', color: '#ffb52e',
    size: 109, sizeNote: 'Rộng gấp 109 lần Trái Đất',
    stats: [['Nhiệt độ bề mặt', 'Khoảng 5.500 °C'], ['Ánh sáng tới Trái Đất', 'Mất khoảng 8 phút'], ['Loại', 'Ngôi sao']],
    facts: [
      'Mặt Trời là một ngôi sao khổng lồ, nóng và sáng.',
      'Nó nặng hơn tất cả các hành tinh cộng lại rất nhiều lần.',
      'Mặt Trời cho chúng ta ánh sáng và hơi ấm. Không có nó thì Trái Đất sẽ tối và lạnh.'
    ]
  };

  const PLANETS = [
    { id: 'mercury', name: 'Sao Thủy', icon: '☿', kind: 'Hành tinh đá', color: '#a9a39a', size: 0.38, au: 0.39,
      stats: [['Thứ tự từ Mặt Trời', 'Thứ 1'], ['Một năm', '88 ngày Trái Đất'], ['Một vòng tự quay', '59 ngày Trái Đất'], ['Mặt Trăng', 'Không có'], ['Nhiệt độ', 'Từ -180 °C đến 430 °C']],
      facts: ['Sao Thủy là hành tinh nhỏ nhất và gần Mặt Trời nhất.', 'Ban ngày nóng như lò nướng, ban đêm lạnh buốt vì không có lớp khí giữ ấm.', 'Bề mặt đầy hố to nhỏ, giống Mặt Trăng.'] },
    { id: 'venus', name: 'Sao Kim', icon: '♀', kind: 'Hành tinh đá', color: '#e8c779', size: 0.95, au: 0.72,
      stats: [['Thứ tự từ Mặt Trời', 'Thứ 2'], ['Một năm', '225 ngày Trái Đất'], ['Một vòng tự quay', '243 ngày Trái Đất'], ['Mặt Trăng', 'Không có'], ['Nhiệt độ', 'Khoảng 465 °C']],
      facts: ['Sao Kim là hành tinh nóng nhất, nóng hơn cả Sao Thủy.', 'Lớp khí dày bao quanh giữ nhiệt như một chiếc chăn.', 'Một ngày trên Sao Kim dài hơn một năm của nó. Ta hay thấy nó rất sáng lúc trời chiều và sáng sớm, nên gọi là sao Hôm và sao Mai.'] },
    { id: 'earth', name: 'Trái Đất', icon: '🌍', kind: 'Hành tinh đá', color: '#3a7bd5', size: 1, au: 1,
      stats: [['Thứ tự từ Mặt Trời', 'Thứ 3'], ['Một năm', '365 ngày'], ['Một vòng tự quay', '24 giờ'], ['Mặt Trăng', '1'], ['Nhiệt độ', 'Trung bình khoảng 15 °C']],
      facts: ['Trái Đất là nhà của chúng ta, nơi duy nhất mà người ta biết có sự sống.', 'Nước phủ khoảng 7 phần 10 bề mặt, nên từ xa nhìn thấy màu xanh.', 'Trái Đất tự quay nên có ngày và đêm. Nó đi một vòng quanh Mặt Trời mất một năm.'] },
    { id: 'mars', name: 'Sao Hỏa', icon: '♂', kind: 'Hành tinh đá', color: '#c1502e', size: 0.53, au: 1.52,
      stats: [['Thứ tự từ Mặt Trời', 'Thứ 4'], ['Một năm', '687 ngày Trái Đất'], ['Một vòng tự quay', '24 giờ 37 phút'], ['Mặt Trăng', '2 mặt trăng nhỏ'], ['Nhiệt độ', 'Trung bình khoảng -60 °C']],
      facts: ['Sao Hỏa màu đỏ vì đất đá có nhiều gỉ sắt. Người ta gọi đó là hành tinh đỏ.', 'Nó có ngọn núi cao nhất Hệ Mặt Trời, cao khoảng 22 km.', 'Các xe tự hành đã đi khám phá Sao Hỏa để tìm xem trước đây có nước không.'] },
    { id: 'jupiter', name: 'Sao Mộc', icon: '♃', kind: 'Hành tinh khí khổng lồ', color: '#d9a066', size: 11.2, au: 5.2,
      stats: [['Thứ tự từ Mặt Trời', 'Thứ 5'], ['Một năm', 'Khoảng 12 năm Trái Đất'], ['Một vòng tự quay', 'Khoảng 10 giờ'], ['Mặt Trăng', 'Hơn 90'], ['Nhiệt độ', 'Khoảng -110 °C ở lớp mây']],
      facts: ['Sao Mộc là hành tinh lớn nhất. Bên trong xếp vừa khoảng 1.300 Trái Đất.', 'Nó không có mặt đất để đứng, chỉ có khí và mây xoáy thành các dải màu.', 'Vết Đỏ Lớn là một cơn bão khổng lồ, to hơn cả Trái Đất, đã thổi từ rất lâu rồi.'] },
    { id: 'saturn', name: 'Sao Thổ', icon: '♄', kind: 'Hành tinh khí khổng lồ', color: '#e3cf9a', size: 9.45, au: 9.58,
      stats: [['Thứ tự từ Mặt Trời', 'Thứ 6'], ['Một năm', 'Khoảng 29 năm Trái Đất'], ['Một vòng tự quay', 'Khoảng 11 giờ'], ['Mặt Trăng', 'Hơn 100'], ['Nhiệt độ', 'Khoảng -140 °C ở lớp mây']],
      facts: ['Sao Thổ có vành đai đẹp nhất, làm từ vô số mảnh băng và đá.', 'Nó nhẹ đến mức nếu có một bể nước thật to, Sao Thổ sẽ nổi lên.', 'Mặt trăng lớn nhất của nó tên là Titan.'] },
    { id: 'uranus', name: 'Sao Thiên Vương', icon: '⛢', kind: 'Hành tinh băng khổng lồ', color: '#8fd3d9', size: 4.0, au: 19.2,
      stats: [['Thứ tự từ Mặt Trời', 'Thứ 7'], ['Một năm', 'Khoảng 84 năm Trái Đất'], ['Một vòng tự quay', 'Khoảng 17 giờ'], ['Mặt Trăng', 'Hơn 25'], ['Nhiệt độ', 'Khoảng -195 °C']],
      facts: ['Sao Thiên Vương nằm nghiêng gần như nằm ngang, giống một quả bóng đang lăn quanh Mặt Trời.', 'Nó có màu xanh nhạt vì có khí mê-tan.', 'Nó rất xa và rất lạnh. Một năm ở đó dài bằng 84 năm của Trái Đất.'] },
    { id: 'neptune', name: 'Sao Hải Vương', icon: '♆', kind: 'Hành tinh băng khổng lồ', color: '#3f5fd0', size: 3.88, au: 30.1,
      stats: [['Thứ tự từ Mặt Trời', 'Thứ 8'], ['Một năm', 'Khoảng 165 năm Trái Đất'], ['Một vòng tự quay', 'Khoảng 16 giờ'], ['Mặt Trăng', 'Hơn 15'], ['Nhiệt độ', 'Khoảng -200 °C']],
      facts: ['Sao Hải Vương xa Mặt Trời nhất, màu xanh đậm.', 'Gió ở đây mạnh nhất Hệ Mặt Trời, có lúc hơn 2.000 km một giờ.', 'Người ta tìm ra nó năm 1846 nhờ tính toán bằng toán học trước khi nhìn thấy.'] }
  ];

  /* ---- Câu đố: l = 1 dễ, 2 vừa, 3 khó. a = đáp án đúng, w = 3 đáp án sai, e = lời giải thích ngắn (không có trong câu hỏi) ---- */
  const QUIZ = [
    { l: 1, q: 'Hành tinh nào gần Mặt Trời nhất?', a: 'Sao Thủy', w: ['Sao Kim', 'Trái Đất', 'Sao Hỏa'], e: 'Sao Thủy nằm gần Mặt Trời nhất.' },
    { l: 1, q: 'Chúng ta đang sống trên hành tinh nào?', a: 'Trái Đất', w: ['Sao Hỏa', 'Sao Kim', 'Sao Mộc'], e: 'Trái Đất là nhà của chúng ta.' },
    { l: 1, q: 'Hệ Mặt Trời có bao nhiêu hành tinh?', a: '8 hành tinh', w: ['7 hành tinh', '9 hành tinh', '10 hành tinh'], e: 'Có 8 hành tinh, từ Sao Thủy đến Sao Hải Vương.' },
    { l: 1, q: 'Hành tinh nào lớn nhất?', a: 'Sao Mộc', w: ['Sao Thổ', 'Trái Đất', 'Sao Hải Vương'], e: 'Sao Mộc to đến mức xếp vừa khoảng 1.300 Trái Đất.' },
    { l: 1, q: 'Hành tinh nào có vành đai đẹp nổi tiếng nhất?', a: 'Sao Thổ', w: ['Sao Mộc', 'Sao Hỏa', 'Sao Thủy'], e: 'Vành đai của Sao Thổ làm từ vô số mảnh băng và đá.' },
    { l: 1, q: 'Hành tinh nào được gọi là "hành tinh đỏ"?', a: 'Sao Hỏa', w: ['Sao Kim', 'Sao Mộc', 'Sao Thủy'], e: 'Đất đá Sao Hỏa có nhiều gỉ sắt nên màu đỏ.' },
    { l: 1, q: 'Mặt Trời là gì?', a: 'Một ngôi sao', w: ['Một hành tinh', 'Một mặt trăng', 'Một đám mây'], e: 'Mặt Trời là ngôi sao gần chúng ta nhất.' },
    { l: 1, q: 'Trái Đất có mấy Mặt Trăng?', a: '1 Mặt Trăng', w: ['2 Mặt Trăng', '3 Mặt Trăng', 'Không có'], e: 'Trái Đất chỉ có 1 Mặt Trăng.' },
    { l: 1, q: 'Mặt Trăng đi quanh vật nào?', a: 'Trái Đất', w: ['Mặt Trời', 'Sao Hỏa', 'Sao Kim'], e: 'Mặt Trăng đi quanh Trái Đất, còn Trái Đất đi quanh Mặt Trời.' },
    { l: 1, q: 'Hành tinh nào xa Mặt Trời nhất?', a: 'Sao Hải Vương', w: ['Sao Thiên Vương', 'Sao Thổ', 'Sao Mộc'], e: 'Sao Hải Vương là hành tinh thứ 8, xa nhất.' },
    { l: 1, q: 'Hành tinh nào nhỏ nhất?', a: 'Sao Thủy', w: ['Sao Hỏa', 'Trái Đất', 'Sao Kim'], e: 'Sao Thủy chỉ lớn hơn Mặt Trăng một chút.' },
    { l: 1, q: 'Mặt Trời mọc ở hướng nào?', a: 'Hướng Đông', w: ['Hướng Tây', 'Hướng Nam', 'Hướng Bắc'], e: 'Trái Đất quay nên ta thấy Mặt Trời mọc ở hướng Đông.' },

    { l: 2, q: 'Vì sao có ngày và đêm?', a: 'Trái Đất tự quay quanh mình', w: ['Mặt Trời đi quanh Trái Đất', 'Mặt Trăng che Mặt Trời', 'Mây che Mặt Trời'], e: 'Nơi nào quay về phía Mặt Trời là ban ngày, quay đi là ban đêm.' },
    { l: 2, q: 'Trái Đất đi một vòng quanh Mặt Trời mất bao lâu?', a: 'Một năm', w: ['Một ngày', 'Một tháng', 'Mười năm'], e: 'Một năm có khoảng 365 ngày.' },
    { l: 2, q: 'Hành tinh nào nóng nhất?', a: 'Sao Kim', w: ['Sao Thủy', 'Sao Hỏa', 'Sao Mộc'], e: 'Lớp khí dày của Sao Kim giữ nhiệt như một chiếc chăn.' },
    { l: 2, q: 'Ánh sáng từ Mặt Trời đến Trái Đất mất khoảng bao lâu?', a: 'Khoảng 8 phút', w: ['Ngay lập tức', 'Khoảng 1 giờ', 'Khoảng 1 ngày'], e: 'Ánh sáng rất nhanh nhưng Mặt Trời cũng rất xa.' },
    { l: 2, q: 'Vết Đỏ Lớn trên Sao Mộc là gì?', a: 'Một cơn bão khổng lồ', w: ['Một ngọn núi lửa', 'Một cái hồ', 'Một cái hố to'], e: 'Cơn bão này to hơn cả Trái Đất.' },
    { l: 2, q: 'Nước phủ khoảng bao nhiêu bề mặt Trái Đất?', a: 'Khoảng 7 phần 10', w: ['Khoảng 1 phần 10', 'Khoảng 3 phần 10', 'Hầu như không có'], e: 'Vì vậy Trái Đất nhìn từ xa có màu xanh.' },
    { l: 2, q: 'Vì sao Sao Hỏa có màu đỏ?', a: 'Đất đá có nhiều gỉ sắt', w: ['Có nhiều lửa', 'Bị sơn đỏ', 'Có nhiều hoa đỏ'], e: 'Gỉ sắt có màu nâu đỏ.' },
    { l: 2, q: 'Vì sao ta nhìn thấy Mặt Trăng sáng?', a: 'Nó phản chiếu ánh sáng Mặt Trời', w: ['Nó tự phát ra ánh sáng', 'Nó có nhiều đèn', 'Nó phản chiếu đèn thành phố'], e: 'Mặt Trăng không tự phát sáng, nó giống một tấm gương lớn.' },
    { l: 2, q: 'Sao nào được gọi là sao Hôm và sao Mai?', a: 'Sao Kim', w: ['Sao Hỏa', 'Sao Mộc', 'Sao Thủy'], e: 'Sao Kim rất sáng, thấy được lúc chiều tối hoặc sáng sớm.' },
    { l: 2, q: 'Sao Mộc và Sao Thổ là loại hành tinh nào?', a: 'Hành tinh khí khổng lồ', w: ['Hành tinh đá nhỏ', 'Hành tinh toàn nước', 'Ngôi sao'], e: 'Chúng chủ yếu là khí, không có mặt đất để đứng.' },
    { l: 2, q: 'Sao Thủy, Sao Kim, Trái Đất và Sao Hỏa có bề mặt thế nào?', a: 'Có đất đá cứng', w: ['Toàn là khí', 'Toàn là nước', 'Toàn là lửa'], e: 'Bốn hành tinh gần Mặt Trời là hành tinh đá.' },

    { l: 3, q: 'Hành tinh nào nằm nghiêng như một quả bóng đang lăn?', a: 'Sao Thiên Vương', w: ['Sao Mộc', 'Sao Hỏa', 'Sao Thủy'], e: 'Trục của Sao Thiên Vương nghiêng gần như nằm ngang.' },
    { l: 3, q: 'Hành tinh nào nhẹ đến mức có thể nổi trên nước nếu có bể đủ to?', a: 'Sao Thổ', w: ['Sao Mộc', 'Trái Đất', 'Sao Kim'], e: 'Sao Thổ chủ yếu là khí nhẹ.' },
    { l: 3, q: 'Vì sao có bốn mùa?', a: 'Trục Trái Đất nghiêng khi đi quanh Mặt Trời', w: ['Mặt Trời lúc to lúc nhỏ', 'Mặt Trăng đổi chỗ', 'Mây đổi màu'], e: 'Nơi nhận nhiều nắng thì nóng, nhận ít nắng thì lạnh.' },
    { l: 3, q: 'Ở hành tinh nào một ngày dài hơn một năm?', a: 'Sao Kim', w: ['Sao Hỏa', 'Sao Mộc', 'Trái Đất'], e: 'Sao Kim quay rất chậm: một vòng tự quay mất 243 ngày, còn một vòng quanh Mặt Trời chỉ 225 ngày.' },
    { l: 3, q: 'Ngọn núi cao nhất Hệ Mặt Trời nằm trên hành tinh nào?', a: 'Sao Hỏa', w: ['Trái Đất', 'Sao Kim', 'Sao Mộc'], e: 'Núi lửa Olympus trên Sao Hỏa cao khoảng 22 km, gấp gần 3 lần đỉnh Everest.' },
    { l: 3, q: 'Bên trong Sao Mộc xếp vừa khoảng bao nhiêu Trái Đất?', a: 'Khoảng 1.300', w: ['Khoảng 13', 'Khoảng 130', 'Khoảng 13.000'], e: 'Sao Mộc là hành tinh lớn nhất.' },
    { l: 3, q: 'Hành tinh nào có gió mạnh nhất Hệ Mặt Trời?', a: 'Sao Hải Vương', w: ['Trái Đất', 'Sao Hỏa', 'Sao Kim'], e: 'Gió trên Sao Hải Vương có lúc hơn 2.000 km một giờ.' },
    { l: 3, q: 'Một năm trên Sao Thủy dài bao lâu?', a: 'Khoảng 88 ngày Trái Đất', w: ['Khoảng 365 ngày', 'Khoảng 30 ngày', 'Khoảng 12 năm'], e: 'Sao Thủy ở gần Mặt Trời nên đi một vòng rất nhanh.' },
    { l: 3, q: 'Nhật thực xảy ra khi nào?', a: 'Mặt Trăng đi vào giữa Mặt Trời và Trái Đất', w: ['Trái Đất đi vào giữa Mặt Trời và Mặt Trăng', 'Mây đen che hết bầu trời', 'Mặt Trời tắt đi'], e: 'Mặt Trăng che khuất Mặt Trời trong chốc lát. Đừng nhìn thẳng vào Mặt Trời nhé!' },
    { l: 1, q: 'Ngôi sao nào gần Trái Đất nhất?', a: 'Mặt Trời', w: ['Sao Hỏa', 'Sao Hôm', 'Sao Bắc Đẩu'], e: 'Mặt Trời là ngôi sao gần Trái Đất nhất.' },
    { l: 1, q: 'Phi hành gia là ai?', a: 'Người bay vào vũ trụ', w: ['Người lái xe buýt', 'Người trồng cây', 'Người nấu ăn'], e: 'Phi hành gia ngồi trong tàu vũ trụ để bay lên cao.' },
    { l: 1, q: 'Em dùng gì để bay vào vũ trụ?', a: 'Tên lửa', w: ['Xe đạp', 'Thuyền buồm', 'Xe lửa'], e: 'Tên lửa phóng rất mạnh để thoát khỏi Trái Đất.' },
    { l: 1, q: 'Ban đêm ta thấy vô số điểm sáng trên trời. Đó phần lớn là gì?', a: 'Các ngôi sao', w: ['Đèn điện', 'Đom đóm', 'Giọt mưa'], e: 'Các ngôi sao ở rất xa nên nhìn nhỏ xíu.' },
    { l: 2, q: 'Hành tinh nào ở ngay sau Trái Đất, tính từ Mặt Trời?', a: 'Sao Hỏa', w: ['Sao Kim', 'Sao Mộc', 'Sao Thủy'], e: 'Thứ tự: Sao Thủy, Sao Kim, Trái Đất, Sao Hỏa.' },
    { l: 2, q: 'Hành tinh nào nằm giữa Sao Thủy và Trái Đất?', a: 'Sao Kim', w: ['Sao Hỏa', 'Sao Mộc', 'Sao Thổ'], e: 'Sao Kim là hành tinh thứ 2 tính từ Mặt Trời.' },
    { l: 2, q: 'Trên Mặt Trăng có không khí để thở không?', a: 'Không có', w: ['Có rất nhiều', 'Có ở khắp nơi', 'Chỉ có ban ngày'], e: 'Mặt Trăng không có không khí nên phi hành gia phải mang bình thở.' },
    { l: 2, q: 'Vành đai của Sao Thổ làm từ gì?', a: 'Băng và đá', w: ['Dung nham', 'Nước biển', 'Khí nóng'], e: 'Vô số mảnh băng và đá nhỏ xoay quanh Sao Thổ.' },
    { l: 2, q: 'Trái Đất tự quay một vòng quanh mình mất bao lâu?', a: 'Khoảng 24 giờ', w: ['Khoảng 1 giờ', 'Khoảng 1 tuần', 'Khoảng 1 năm'], e: 'Một vòng quay là một ngày và một đêm.' },
    { l: 2, q: 'Người đầu tiên bước chân lên Mặt Trăng là ai?', a: 'Neil Armstrong', w: ['Yuri Gagarin', 'Alan Shepard', 'Isaac Newton'], e: 'Năm 1969, ông Neil Armstrong bước xuống Mặt Trăng.' },
    { l: 3, q: 'Sao Diêm Vương hiện được xếp vào loại nào?', a: 'Hành tinh lùn', w: ['Hành tinh khí', 'Ngôi sao', 'Sao chổi'], e: 'Từ năm 2006, Sao Diêm Vương được gọi là hành tinh lùn.' },
    { l: 3, q: 'Vành đai tiểu hành tinh nằm giữa hai hành tinh nào?', a: 'Sao Hỏa và Sao Mộc', w: ['Sao Kim và Trái Đất', 'Sao Thổ và Sao Thiên Vương', 'Sao Thủy và Sao Kim'], e: 'Rất nhiều khối đá nhỏ bay quanh Mặt Trời ở giữa Sao Hỏa và Sao Mộc.' },
    { l: 3, q: 'Mặt Trăng đi quanh Trái Đất một vòng mất khoảng bao lâu?', a: 'Khoảng 1 tháng', w: ['Khoảng 1 ngày', 'Khoảng 1 tuần', 'Khoảng 1 năm'], e: 'Khoảng 27 ngày, gần bằng một tháng.' },
    { l: 3, q: 'Nguyệt thực xảy ra khi nào?', a: 'Trái Đất đi vào giữa Mặt Trời và Mặt Trăng', w: ['Mặt Trăng đi vào giữa Mặt Trời và Trái Đất', 'Mặt Trời tắt đi', 'Mây che hết Mặt Trăng'], e: 'Bóng của Trái Đất che Mặt Trăng nên Mặt Trăng tối đi.' },
    { l: 3, q: 'Người đầu tiên bay vào vũ trụ là ai?', a: 'Yuri Gagarin', w: ['Neil Armstrong', 'Buzz Aldrin', 'Albert Einstein'], e: 'Năm 1961, ông Yuri Gagarin bay một vòng quanh Trái Đất.' },
  ];

  const mulberry = s => () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* Một lượt đố 10 câu: 4 dễ, 4 vừa, 2 khó, xếp từ dễ đến khó, đáp án xáo trộn. */
  function buildQuiz() {
    const pick = (l, n) => shuffle(QUIZ.filter(x => x.l === l)).slice(0, n);
    return [].concat(pick(1, 4), pick(2, 4), pick(3, 2)).map(x => ({ q: x.q, a: x.a, e: x.e, opts: shuffle([x.a].concat(x.w)) }));
  }

  /* ---- Hình 3D ---- */
  const ORBITS = [8, 11, 14.5, 18.5, 27, 36, 44, 51];                 // bán kính quỹ đạo vẽ (không đúng tỉ lệ)
  const RADII = [.55, .9, .95, .7, 2.6, 2.3, 1.5, 1.45];             // bán kính hành tinh vẽ (không đúng tỉ lệ)
  const SUN_R = 4;

  function canvasTex(T, w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); return t; }

  function bands(g, w, h, cols, rnd, wob) {
    const n = cols.length, bh = h / n;
    for (let i = 0; i < n; i++) { g.fillStyle = cols[i]; g.fillRect(0, i * bh - 1, w, bh + 2); }
    for (let k = 0; k < 90; k++) {   // dải lượn nhẹ
      const y = rnd() * h; g.strokeStyle = 'rgba(' + (rnd() < .5 ? '255,255,255' : '0,0,0') + ',' + (.04 + rnd() * .07) + ')'; g.lineWidth = 2 + rnd() * 5;
      g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * .03 + k) * wob); g.stroke();
    }
  }
  function blobs(g, w, h, rnd, col, n, rmin, rmax) { g.fillStyle = col; for (let i = 0; i < n; i++) { g.beginPath(); g.ellipse(rnd() * w, rnd() * h, rmin + rnd() * (rmax - rmin), (rmin + rnd() * (rmax - rmin)) * .7, 0, 0, 7); g.fill(); } }

  function planetTex(T, id) {
    const rnd = mulberry(id.split('').reduce((a, c) => a * 31 + c.charCodeAt(0), 7));
    return canvasTex(T, 512, 256, (g, w, h) => {
      switch (id) {
        case 'mercury': g.fillStyle = '#9d978f'; g.fillRect(0, 0, w, h); blobs(g, w, h, rnd, 'rgba(70,66,62,.45)', 60, 4, 16); blobs(g, w, h, rnd, 'rgba(210,205,196,.35)', 40, 3, 10); break;
        case 'venus': bands(g, w, h, ['#f0d28a', '#e6bd68', '#f3dfa6', '#dcb15c', '#efd391'], rnd, 8); break;
        case 'earth': g.fillStyle = '#2a68c8'; g.fillRect(0, 0, w, h); blobs(g, w, h, rnd, '#3f9a4a', 20, 16, 52); blobs(g, w, h, rnd, '#8a7a45', 8, 8, 22); g.fillStyle = '#f2f6fb'; g.fillRect(0, 0, w, 14); g.fillRect(0, h - 14, w, 14); blobs(g, w, h, rnd, 'rgba(255,255,255,.55)', 26, 10, 38); break;
        case 'mars': g.fillStyle = '#c1502e'; g.fillRect(0, 0, w, h); blobs(g, w, h, rnd, 'rgba(110,40,22,.5)', 26, 10, 40); blobs(g, w, h, rnd, 'rgba(230,140,90,.35)', 20, 8, 28); g.fillStyle = '#f3e9e2'; g.fillRect(0, 0, w, 10); g.fillRect(0, h - 10, w, 10); break;
        case 'jupiter': bands(g, w, h, ['#e8d3b1', '#c98d5a', '#f0dfc4', '#b87a4a', '#ead8bb', '#a8693f', '#e9d6b7', '#c58a58'], rnd, 6); g.fillStyle = '#c4492f'; g.beginPath(); g.ellipse(w * .62, h * .62, 34, 18, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,230,200,.5)'; g.lineWidth = 3; g.stroke(); break;
        case 'saturn': bands(g, w, h, ['#e9d9aa', '#d9c38b', '#f0e2b8', '#cdb57a', '#e6d3a0', '#d5be86'], rnd, 4); break;
        case 'uranus': bands(g, w, h, ['#9be0e5', '#86cdd3', '#a8e8ec', '#8fd3d9'], rnd, 3); break;
        default: bands(g, w, h, ['#3558c8', '#2d4cb8', '#4668d6', '#3050c0'], rnd, 6); g.fillStyle = 'rgba(20,30,90,.55)'; g.beginPath(); g.ellipse(w * .35, h * .55, 26, 13, 0, 0, 7); g.fill();
      }
    });
  }
  function sunTex(T) {
    const rnd = mulberry(5);
    return canvasTex(T, 512, 256, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffcf4a'); gr.addColorStop(.5, '#ffb22e'); gr.addColorStop(1, '#ffc23e'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      blobs(g, w, h, rnd, 'rgba(255,240,170,.45)', 60, 6, 26); blobs(g, w, h, rnd, 'rgba(230,110,20,.35)', 40, 4, 16);
    });
  }
  function glowTex(T) {
    return canvasTex(T, 128, 128, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,220,120,.9)'); r.addColorStop(.35, 'rgba(255,170,60,.35)'); r.addColorStop(1, 'rgba(255,140,40,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  }
  function labelTex(T, txt) {
    return canvasTex(T, 384, 80, (g, w, h) => {
      g.font = '800 44px system-ui,"Segoe UI",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = 8; g.strokeStyle = 'rgba(5,6,26,.85)'; g.strokeText(txt, w / 2, h / 2 + 2); g.fillStyle = '#fff'; g.fillText(txt, w / 2, h / 2 + 2);
    });
  }

  /* hooks.onSelect(id|null) được gọi khi bé bấm vào Mặt Trời hoặc một hành tinh trong hình. */
  function createSolar(T, canvas, hooks) {
    hooks = hooks || {};
    const renderer = new T.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(1.5, (typeof devicePixelRatio === 'number' && devicePixelRatio) || 1));
    const scene = new T.Scene(); scene.background = new T.Color(0x05061a);
    const cam = new T.PerspectiveCamera(45, 1, .1, 1200);
    scene.add(new T.AmbientLight(0x6a6f9a, .85));
    scene.add(new T.PointLight(0xfff0cc, 1.7, 0, 1));
    const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* Sao nền */
    { const n = 700, pos = new Float32Array(n * 3), rnd = mulberry(11);
      for (let i = 0; i < n; i++) { const r = 350 + rnd() * 200, a = rnd() * 6.283, b = Math.acos(2 * rnd() - 1); pos[i * 3] = r * Math.sin(b) * Math.cos(a); pos[i * 3 + 1] = r * Math.cos(b); pos[i * 3 + 2] = r * Math.sin(b) * Math.sin(a); }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
      scene.add(new T.Points(geo, new T.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false }))); }

    const hits = [], bodies = [], labels = [];   // nhãn tên luôn to bằng nhau trên màn hình, dù camera gần hay xa
    const addHit = (parent, r, id) => { const m = new T.Mesh(new T.SphereGeometry(Math.max(r * 1.5, 1.3), 8, 6), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); m.userData.id = id; parent.add(m); hits.push(m); };

    /* Mặt Trời */
    const sunG = new T.Group(); scene.add(sunG);
    const sunM = new T.Mesh(new T.SphereGeometry(SUN_R, 40, 24), new T.MeshBasicMaterial({ map: sunTex(T) })); sunG.add(sunM);
    const glow = new T.Sprite(new T.SpriteMaterial({ map: glowTex(T), blending: T.AdditiveBlending, depthWrite: false, transparent: true })); glow.scale.set(SUN_R * 5, SUN_R * 5, 1); sunG.add(glow);
    addHit(sunG, SUN_R, 'sun');
    const sunLabel = new T.Sprite(new T.SpriteMaterial({ map: labelTex(T, 'Mặt Trời'), transparent: true, depthWrite: false })); sunLabel.scale.set(11, 2.3, 1); sunLabel.position.set(0, SUN_R + 2.2, 0); sunG.add(sunLabel); labels.push({ spr: sunLabel, holder: sunG, r: SUN_R });
    bodies.push({ id: 'sun', obj: sunG, r: SUN_R, spin: sunM });

    /* Hành tinh: mỗi hành tinh nằm trong một nhóm xoay quanh Mặt Trời */
    const rnd = mulberry(23);
    PLANETS.forEach((P, i) => {
      const R = RADII[i], orbit = ORBITS[i];
      const ring = new T.Mesh(new T.RingGeometry(orbit - .05, orbit + .05, 160), new T.MeshBasicMaterial({ color: 0x4a5080, transparent: true, opacity: .55, side: T.DoubleSide }));
      ring.rotation.x = -Math.PI / 2; scene.add(ring);
      const pivot = new T.Group(); pivot.rotation.y = rnd() * 6.283; scene.add(pivot);
      const holder = new T.Group(); holder.position.x = orbit; pivot.add(holder);
      const mesh = new T.Mesh(new T.SphereGeometry(R, 36, 24), new T.MeshLambertMaterial({ map: planetTex(T, P.id) })); holder.add(mesh);
      if (P.id === 'uranus') holder.rotation.z = 1.7;                      // nằm nghiêng gần 98 độ
      if (P.id === 'saturn') {
        const rg = new T.Mesh(new T.RingGeometry(R * 1.35, R * 2.25, 72), new T.MeshBasicMaterial({ color: 0xd9c79a, transparent: true, opacity: .8, side: T.DoubleSide }));
        rg.rotation.x = Math.PI / 2 - .45; holder.add(rg);
      }
      let moon = null;
      if (P.id === 'earth') { moon = new T.Group(); holder.add(moon); const mm = new T.Mesh(new T.SphereGeometry(.26, 16, 12), new T.MeshLambertMaterial({ color: 0xcfcfcf })); mm.position.x = 1.9; moon.add(mm); }
      addHit(holder, R, P.id);
      const lab = new T.Sprite(new T.SpriteMaterial({ map: labelTex(T, P.name), transparent: true, depthWrite: false })); lab.scale.set(10, 2.1, 1); lab.position.set(0, R + 1.9, 0);
      const labHolder = new T.Group(); labHolder.add(lab); pivot.add(labHolder); labHolder.position.x = orbit; labels.push({ spr: lab, holder: labHolder, r: R });   // chữ không xoay nghiêng theo Sao Thiên Vương
      bodies.push({ id: P.id, obj: holder, r: R, pivot, mesh, omega: .8 / orbit, moon, spin: mesh });
    });

    /* Camera quay quanh một điểm: kéo để xoay, lăn chuột hoặc chụm hai ngón để phóng to */
    const view = { th: .7, ph: 1.0, dist: 80, tx: 0, ty: 0, tz: 0, goalDist: 80, sel: null };
    const bodyOf = id => bodies.find(b => b.id === id);
    const tmp = new T.Vector3();
    function select(id) {
      view.sel = id || null;
      if (!id) view.goalDist = 80;
      else { const b = bodyOf(id); view.goalDist = id === 'sun' ? 22 : Math.max(8, b.r * 7); }
    }
    function frame(dt) {
      const sp = reduce ? .25 : 1;
      bodies.forEach(b => { if (b.omega) b.pivot.rotation.y += b.omega * dt * sp; if (b.spin) b.spin.rotation.y += dt * .5 * sp; if (b.moon) b.moon.rotation.y += dt * 1.6 * sp; });
      let gx = 0, gy = 0, gz = 0;
      if (view.sel) { bodyOf(view.sel).obj.getWorldPosition(tmp); gx = tmp.x; gy = tmp.y; gz = tmp.z; }
      const k = Math.min(1, dt * 4);
      view.tx += (gx - view.tx) * k; view.ty += (gy - view.ty) * k; view.tz += (gz - view.tz) * k;
      view.dist += (view.goalDist - view.dist) * k;
      cam.position.set(view.tx + view.dist * Math.sin(view.ph) * Math.sin(view.th), view.ty + view.dist * Math.cos(view.ph), view.tz + view.dist * Math.sin(view.ph) * Math.cos(view.th));
      cam.lookAt(view.tx, view.ty, view.tz);
      labels.forEach(L => { L.holder.getWorldPosition(tmp); const d = cam.position.distanceTo(tmp), w = Math.max(2.2, Math.min(d * .16, 18)); L.spr.scale.set(w, w * .21, 1); L.spr.position.y = L.r + w * .16; });
    }

    /* Chạm và kéo. Bấm nhanh (gần như không kéo) thì chọn vật dưới ngón tay. */
    const ptrs = new Map(); let down = null, pinch = 0;
    const ray = new T.Raycaster();
    const clampDist = () => { view.goalDist = Math.min(160, Math.max(3.5, view.goalDist)); };
    canvas.style.touchAction = 'none';
    canvas.addEventListener('pointerdown', e => {
      try { canvas.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ }
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (ptrs.size === 1) down = { x: e.clientX, y: e.clientY, moved: 0 };
      else { down = null; const [a, b] = [...ptrs.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); }
    });
    canvas.addEventListener('pointermove', e => {
      const p = ptrs.get(e.pointerId); if (!p) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
      if (ptrs.size >= 2) {
        const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinch > 0 && d > 0) { view.goalDist *= pinch / d; clampDist(); view.dist = view.goalDist; }
        pinch = d; return;
      }
      if (down) down.moved += Math.abs(dx) + Math.abs(dy);
      view.th -= dx * .0065; view.ph = Math.min(1.5, Math.max(.12, view.ph - dy * .0065));
    });
    const up = e => {
      ptrs.delete(e.pointerId);
      if (ptrs.size < 2) pinch = 0;
      if (down && ptrs.size === 0 && e.type === 'pointerup' && down.moved < 8) {
        const r = canvas.getBoundingClientRect();
        ray.setFromCamera({ x: ((e.clientX - r.left) / r.width) * 2 - 1, y: -((e.clientY - r.top) / r.height) * 2 + 1 }, cam);
        const h = ray.intersectObjects(hits, false)[0];
        if (h) { select(h.object.userData.id); if (hooks.onSelect) hooks.onSelect(h.object.userData.id); }
        else { select(null); if (hooks.onSelect) hooks.onSelect(null); }
      }
      if (ptrs.size === 0) down = null;
    };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('wheel', e => { e.preventDefault(); view.goalDist *= Math.exp(e.deltaY * .0012); clampDist(); }, { passive: false });

    function resize() {
      const w = Math.max(200, canvas.clientWidth || 600), h = Math.max(200, canvas.clientHeight || 400);
      renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    }
    let raf = 0, last = 0;
    function loop(now) {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
      frame(dt); renderer.render(scene, cam);
    }
    function start() { if (raf) return; resize(); last = performance.now(); raf = requestAnimationFrame(loop); }
    function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
    return { start, stop, resize, select };
  }

  return { SUN, PLANETS, QUIZ, buildQuiz, createSolar };
});
