/* Lớp Toán cho OplaKid: Cấp 1 đến Cấp 5 tương ứng lớp 1 đến lớp 5.
 * Mỗi cấp có kho câu hỏi viết sẵn (BANK) và bộ sinh phép tính (gen). Một lượt đố có 10 câu: 5 câu từ kho, 5 phép tính mới.
 * Dùng cho trình duyệt (window.OplaMath) và Node để kiểm tra (node tests/math.test.js).
 * Quy ước viết: dùng dấu + − × ÷; lớp 5 dùng dấu phẩy thập phân (0,5), lớp 4 trở xuống dùng dấu chấm ngăn cách hàng nghìn (12.345). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.OplaMath = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const GRADES = [
    { g: 1, name: 'Cấp 1 · Lớp 1', topics: 'Số đến 100, cộng trừ trong 20, hình, giờ' },
    { g: 2, name: 'Cấp 2 · Lớp 2', topics: 'Cộng trừ có nhớ, bảng nhân chia 2 đến 5, đo độ dài' },
    { g: 3, name: 'Cấp 3 · Lớp 3', topics: 'Bảng nhân chia, chu vi, diện tích, số La Mã' },
    { g: 4, name: 'Cấp 4 · Lớp 4', topics: 'Số lớn, phân số, trung bình cộng, chia hết' },
    { g: 5, name: 'Cấp 5 · Lớp 5', topics: 'Số thập phân, phần trăm, diện tích, thể tích' }
  ];

  /* Kho câu hỏi: [mức 1-3, câu hỏi, đáp án đúng, [3 đáp án sai], lời giải ngắn] */
  const BANK = {
    1: [
      [1, 'Số liền sau của 9 là số nào?', '10', ['8', '11', '19'], 'Đếm 9 rồi đến 10.'],
      [1, 'Số liền trước của 20 là số nào?', '19', ['21', '18', '10'], 'Đếm lùi: 19 rồi đến 20.'],
      [1, 'Hình có 3 cạnh gọi là hình gì?', 'Hình tam giác', ['Hình vuông', 'Hình tròn', 'Hình chữ nhật'], 'Tam là ba. Hình tam giác có 3 cạnh.'],
      [1, 'Một hình vuông có mấy cạnh?', '4', ['3', '5', '6'], 'Hình vuông có 4 cạnh bằng nhau.'],
      [1, 'Một tuần lễ có mấy ngày?', '7', ['5', '6', '10'], 'Từ thứ Hai đến Chủ nhật là 7 ngày.'],
      [1, 'Sau thứ Hai là thứ mấy?', 'Thứ Ba', ['Thứ Tư', 'Chủ nhật', 'Thứ Sáu'], 'Thứ tự: Hai, Ba, Tư, Năm, Sáu, Bảy, Chủ nhật.'],
      [1, 'Một chục bằng bao nhiêu đơn vị?', '10', ['1', '5', '100'], '1 chục là 10 đơn vị.'],
      [1, 'Năm chục là số nào?', '50', ['5', '15', '500'], '5 chục là 50.'],
      [1, 'An có 5 cái kẹo, mẹ cho thêm 3 cái. An có tất cả mấy cái kẹo?', '8', ['2', '7', '9'], 'Gộp lại: 5 + 3 = 8.'],
      [1, 'Có 9 con chim đậu trên cây, 4 con bay đi. Trên cây còn mấy con chim?', '5', ['4', '6', '13'], 'Bớt đi: 9 − 4 = 5.'],
      [1, 'Số nào bé nhất trong các số 12, 21, 9, 19?', '9', ['12', '21', '19'], '9 chỉ có một chữ số nên bé nhất.'],
      [1, 'Số nào lớn nhất trong các số 17, 71, 7, 70?', '71', ['17', '7', '70'], '71 có 7 chục và 1 đơn vị, lớn hơn 70.'],
      [2, 'Số 35 gồm mấy chục và mấy đơn vị?', '3 chục 5 đơn vị', ['5 chục 3 đơn vị', '3 chục 3 đơn vị', '35 chục'], '35 = 30 + 5.'],
      [2, 'Dãy số 2, 4, 6, 8, ... Số tiếp theo là số nào?', '10', ['9', '12', '7'], 'Mỗi số hơn số trước 2 đơn vị.'],
      [2, 'Mỗi con mèo có 4 chân. 2 con mèo có mấy chân?', '8', ['6', '4', '10'], '4 + 4 = 8.'],
      [2, 'Kim ngắn chỉ số 3, kim dài chỉ số 12. Đồng hồ chỉ mấy giờ?', '3 giờ', ['12 giờ', '3 giờ rưỡi', '1 giờ'], 'Kim dài chỉ số 12 là giờ đúng.'],
      [2, 'Số tròn chục liền sau số 40 là số nào?', '50', ['41', '45', '60'], 'Các số tròn chục: 10, 20, 30, 40, 50.'],
      [2, 'Số nào ở giữa 14 và 16?', '15', ['13', '17', '12'], 'Thứ tự: 14, 15, 16.'],
      [3, 'Có 10 quả táo. Em ăn 3 quả và cho bạn 2 quả. Còn lại mấy quả táo?', '5', ['7', '8', '6'], '10 − 3 = 7, rồi 7 − 2 = 5.'],
      [3, 'Mẹ mua 6 quả cam và 5 quả quýt. Mẹ mua tất cả mấy quả?', '11', ['10', '12', '1'], '6 + 5 = 11.'],
      [3, 'Hà có 12 viên bi. Hà cho Nam 4 viên rồi được Lan cho thêm 2 viên. Hà có mấy viên bi?', '10', ['8', '6', '14'], '12 − 4 = 8, rồi 8 + 2 = 10.']
    ],
    2: [
      [1, '1 dm bằng bao nhiêu cm?', '10 cm', ['1 cm', '100 cm', '5 cm'], '1 dm = 10 cm.'],
      [1, '1 m bằng bao nhiêu dm?', '10 dm', ['1 dm', '100 dm', '5 dm'], '1 m = 10 dm.'],
      [1, 'Một ngày có bao nhiêu giờ?', '24 giờ', ['12 giờ', '60 giờ', '30 giờ'], 'Một ngày và một đêm là 24 giờ.'],
      [1, 'Một giờ có bao nhiêu phút?', '60 phút', ['10 phút', '30 phút', '100 phút'], '1 giờ = 60 phút.'],
      [1, 'Số nào là số chẵn?', '24', ['13', '17', '25'], 'Số chẵn có chữ số hàng đơn vị là 0, 2, 4, 6, 8.'],
      [1, 'Số nào là số lẻ?', '37', ['12', '20', '48'], 'Số lẻ có chữ số hàng đơn vị là 1, 3, 5, 7, 9.'],
      [1, 'Số lớn nhất có hai chữ số là số nào?', '99', ['90', '100', '9'], '99 là số lớn nhất có hai chữ số.'],
      [2, 'Trong phép tính 3 + 4 = 7, số 7 gọi là gì?', 'Tổng', ['Hiệu', 'Thương', 'Tích'], 'Kết quả của phép cộng gọi là tổng.'],
      [2, 'Trong phép tính 9 − 4 = 5, số 5 gọi là gì?', 'Hiệu', ['Tổng', 'Thương', 'Số trừ'], 'Kết quả của phép trừ gọi là hiệu.'],
      [2, 'Số bé nhất có hai chữ số là số nào?', '10', ['1', '11', '9'], '10 là số bé nhất có hai chữ số.'],
      [2, 'Số liền sau của 99 là số nào?', '100', ['98', '101', '90'], '99 thêm 1 là 100.'],
      [2, 'Số gồm 7 chục và 2 đơn vị là số nào?', '72', ['27', '702', '9'], '70 + 2 = 72.'],
      [2, 'Số 45 có chữ số hàng chục là chữ số nào?', '4', ['5', '9', '45'], '45 gồm 4 chục và 5 đơn vị.'],
      [2, 'Mỗi hàng có 5 bạn, có 4 hàng. Có tất cả bao nhiêu bạn?', '20', ['9', '25', '15'], '5 × 4 = 20.'],
      [2, '2 giờ chiều còn gọi là mấy giờ?', '14 giờ', ['12 giờ', '2 giờ sáng', '20 giờ'], '12 + 2 = 14.'],
      [3, 'Đường gấp khúc ABC có AB = 3 cm và BC = 4 cm. Đường gấp khúc dài bao nhiêu?', '7 cm', ['1 cm', '12 cm', '34 cm'], '3 + 4 = 7 cm.'],
      [3, 'Có 20 quả cam chia đều cho 5 bạn. Mỗi bạn được mấy quả?', '4', ['5', '15', '25'], '20 ÷ 5 = 4.'],
      [3, 'Bất kì số nào nhân với 0 cũng bằng bao nhiêu?', '0', ['1', 'Chính số đó', '10'], 'Nhân với 0 luôn cho kết quả 0.'],
      [3, 'Một sợi dây dài 1 m. Cắt đi 4 dm. Sợi dây còn lại dài bao nhiêu dm?', '6 dm', ['4 dm', '5 dm', '96 dm'], '1 m = 10 dm, 10 − 4 = 6.'],
      [3, 'Lớp em có 3 tổ, mỗi tổ 5 bạn. Cô phát mỗi bạn 2 quyển vở. Cô cần phát bao nhiêu quyển?', '30', ['15', '10', '25'], '3 × 5 = 15 bạn, 15 × 2 = 30 quyển.']
    ],
    3: [
      [1, '1 km bằng bao nhiêu mét?', '1000 m', ['10 m', '100 m', '10 000 m'], '1 km = 1000 m.'],
      [1, '1 kg bằng bao nhiêu gam?', '1000 g', ['10 g', '100 g', '500 g'], '1 kg = 1000 g.'],
      [1, 'Số La Mã XII đọc là số mấy?', '12', ['7', '21', '11'], 'X là 10, II là 2. Cộng lại là 12.'],
      [1, 'Số 9 viết bằng số La Mã là gì?', 'IX', ['VIIII', 'XI', 'VX'], 'IX nghĩa là 10 bớt 1.'],
      [1, 'Trong phép tính 12 : 3 = 4, số 4 gọi là gì?', 'Thương', ['Tích', 'Tổng', 'Hiệu'], 'Kết quả của phép chia gọi là thương.'],
      [1, 'Một hình chữ nhật có mấy góc vuông?', '4', ['2', '3', '0'], 'Hình chữ nhật có 4 góc vuông.'],
      [1, 'Số lớn nhất có bốn chữ số là số nào?', '9999', ['9000', '10 000', '999'], '9999 thêm 1 là 10 000.'],
      [2, 'Chu vi hình vuông có cạnh 6 cm là bao nhiêu?', '24 cm', ['12 cm', '36 cm', '18 cm'], '6 × 4 = 24 cm.'],
      [2, 'Hình chữ nhật dài 8 cm, rộng 3 cm. Chu vi là bao nhiêu?', '22 cm', ['11 cm', '24 cm', '16 cm'], '(8 + 3) × 2 = 22 cm.'],
      [2, 'Diện tích hình vuông có cạnh 5 cm là bao nhiêu?', '25 cm²', ['20 cm²', '10 cm²', '25 cm'], '5 × 5 = 25 cm².'],
      [2, 'Gấp 6 lên 5 lần được số nào?', '30', ['11', '1', '36'], '6 × 5 = 30.'],
      [2, 'Giảm 20 đi 4 lần được số nào?', '5', ['16', '24', '80'], '20 ÷ 4 = 5.'],
      [2, 'Tháng 2 của năm thường có bao nhiêu ngày?', '28 ngày', ['30 ngày', '31 ngày', '29 ngày'], 'Năm thường tháng 2 có 28 ngày.'],
      [2, 'Mỗi hộp có 6 cái bút. 7 hộp như vậy có bao nhiêu cái bút?', '42', ['13', '36', '48'], '6 × 7 = 42.'],
      [2, 'Một nửa của 1 m là bao nhiêu cm?', '50 cm', ['10 cm', '5 cm', '100 cm'], '1 m = 100 cm, một nửa là 50 cm.'],
      [3, 'Giá trị của biểu thức 3 + 4 × 2 là bao nhiêu?', '11', ['14', '10', '24'], 'Nhân trước, cộng sau: 4 × 2 = 8, rồi 3 + 8 = 11.'],
      [3, 'Giá trị của biểu thức (3 + 4) × 2 là bao nhiêu?', '14', ['11', '10', '9'], 'Làm trong ngoặc trước: 7 × 2 = 14.'],
      [3, 'Hình chữ nhật dài 8 cm, rộng 3 cm. Diện tích là bao nhiêu?', '24 cm²', ['22 cm²', '11 cm²', '24 cm'], '8 × 3 = 24 cm².'],
      [3, 'Một năm thường có bao nhiêu tháng có 31 ngày?', '7', ['6', '5', '8'], 'Các tháng 1, 3, 5, 7, 8, 10, 12 có 31 ngày.'],
      [3, 'Một cửa hàng có 5 thùng sữa, mỗi thùng 8 hộp. Đã bán 15 hộp. Còn lại bao nhiêu hộp?', '25', ['40', '23', '35'], '5 × 8 = 40, rồi 40 − 15 = 25.']
    ],
    4: [
      [1, '1 tấn bằng bao nhiêu ki-lô-gam?', '1000 kg', ['10 kg', '100 kg', '10 000 kg'], '1 tấn = 1000 kg.'],
      [1, '1 tạ bằng bao nhiêu ki-lô-gam?', '100 kg', ['10 kg', '1000 kg', '50 kg'], '1 tạ = 100 kg.'],
      [1, 'Một thế kỷ có bao nhiêu năm?', '100 năm', ['10 năm', '50 năm', '1000 năm'], '1 thế kỷ = 100 năm.'],
      [1, 'Số nào chia hết cho 5?', '35', ['32', '34', '38'], 'Số chia hết cho 5 có chữ số tận cùng là 0 hoặc 5.'],
      [1, 'Góc nhỏ hơn góc vuông gọi là góc gì?', 'Góc nhọn', ['Góc tù', 'Góc bẹt', 'Góc vuông'], 'Góc nhọn bé hơn 90 độ.'],
      [1, 'Trung bình cộng của 10 và 20 là bao nhiêu?', '15', ['30', '10', '5'], '(10 + 20) : 2 = 15.'],
      [2, 'Số nào chia hết cho cả 2 và 5?', '40', ['25', '12', '35'], 'Số đó phải tận cùng là 0.'],
      [2, 'Số nào chia hết cho 3?', '123', ['124', '125', '128'], '1 + 2 + 3 = 6 mà 6 chia hết cho 3.'],
      [2, 'Trung bình cộng của 4, 6 và 8 là bao nhiêu?', '6', ['18', '8', '4'], '(4 + 6 + 8) : 3 = 18 : 3 = 6.'],
      [2, 'Phân số nào bằng 1/2?', '2/4', ['1/4', '2/3', '3/4'], 'Nhân cả tử số và mẫu số của 1/2 với 2.'],
      [2, 'Phân số nào lớn nhất trong 1/2, 1/3, 1/4, 1/5?', '1/2', ['1/3', '1/4', '1/5'], 'Tử số bằng nhau thì mẫu số càng bé, phân số càng lớn.'],
      [2, '1/4 của 20 là bao nhiêu?', '5', ['4', '16', '80'], '20 : 4 = 5.'],
      [2, 'Góc 120 độ là góc gì?', 'Góc tù', ['Góc nhọn', 'Góc vuông', 'Góc bẹt'], 'Góc tù lớn hơn 90 độ và nhỏ hơn 180 độ.'],
      [2, 'Năm 1945 thuộc thế kỷ nào?', 'Thế kỷ XX', ['Thế kỷ XIX', 'Thế kỷ XXI', 'Thế kỷ XVIII'], 'Từ năm 1901 đến năm 2000 là thế kỷ XX.'],
      [2, 'Làm tròn số 1.234 đến hàng trăm được số nào?', '1.200', ['1.300', '1.230', '1.000'], 'Chữ số hàng chục là 3, bé hơn 5 nên làm tròn xuống.'],
      [3, 'Diện tích hình bình hành có đáy 6 cm và chiều cao 4 cm là bao nhiêu?', '24 cm²', ['10 cm²', '20 cm²', '12 cm²'], 'Đáy nhân chiều cao: 6 × 4 = 24 cm².'],
      [3, 'Tổng hai số là 50, hiệu hai số là 10. Số lớn là số nào?', '30', ['20', '40', '25'], '(50 + 10) : 2 = 30. Số bé là 20.'],
      [3, 'Số lớn nhất có ba chữ số khác nhau là số nào?', '987', ['999', '998', '789'], 'Chọn các chữ số lớn nhất khác nhau: 9, 8, 7.'],
      [3, 'Chữ số 7 trong số 4.725 có giá trị bằng bao nhiêu?', '700', ['7', '70', '7000'], '7 nằm ở hàng trăm nên có giá trị 700.'],
      [3, '2 giờ bằng bao nhiêu phút?', '120 phút', ['100 phút', '200 phút', '90 phút'], '2 × 60 = 120 phút.']
    ],
    5: [
      [1, 'Phân số 1/2 viết thành số thập phân là số nào?', '0,5', ['0,2', '1,2', '0,12'], '1 : 2 = 0,5.'],
      [1, 'Phân số 1/4 viết thành số thập phân là số nào?', '0,25', ['0,4', '0,14', '2,5'], '1 : 4 = 0,25.'],
      [1, 'Số nào lớn nhất trong các số 0,5; 0,45; 0,09; 0,4?', '0,5', ['0,45', '0,09', '0,4'], 'So sánh từng hàng: 0,5 = 0,50 lớn hơn 0,45.'],
      [1, '50% của 80 là bao nhiêu?', '40', ['50', '30', '130'], '50% là một nửa: 80 : 2 = 40.'],
      [1, '1 ha bằng bao nhiêu mét vuông?', '10.000 m²', ['100 m²', '1000 m²', '100.000 m²'], '1 ha = 10.000 m².'],
      [1, '12,5 × 10 bằng bao nhiêu?', '125', ['1,25', '12,50', '1250'], 'Nhân với 10 thì dời dấu phẩy sang phải một chữ số.'],
      [2, '10% của 200 là bao nhiêu?', '20', ['10', '2', '190'], '200 : 10 = 20.'],
      [2, 'Tam giác có đáy 10 cm, chiều cao 6 cm. Diện tích là bao nhiêu?', '30 cm²', ['60 cm²', '16 cm²', '15 cm²'], '10 × 6 : 2 = 30 cm².'],
      [2, 'Thể tích hình lập phương có cạnh 3 cm là bao nhiêu?', '27 cm³', ['9 cm³', '18 cm³', '81 cm³'], '3 × 3 × 3 = 27 cm³.'],
      [2, 'Một ô tô đi 60 km trong 2 giờ. Vận tốc của ô tô là bao nhiêu?', '30 km/giờ', ['120 km/giờ', '62 km/giờ', '58 km/giờ'], 'Vận tốc = quãng đường : thời gian = 60 : 2.'],
      [2, '1,5 giờ bằng bao nhiêu phút?', '90 phút', ['150 phút', '15 phút', '105 phút'], '1 giờ = 60 phút, 0,5 giờ = 30 phút, cộng lại là 90 phút.'],
      [2, '3 m 5 cm viết thành mét là bao nhiêu?', '3,05 m', ['3,5 m', '3,005 m', '35 m'], '5 cm = 0,05 m.'],
      [2, 'Làm tròn số 4,57 đến hàng phần mười được số nào?', '4,6', ['4,5', '4,57', '5'], 'Chữ số hàng phần trăm là 7, từ 5 trở lên nên làm tròn lên.'],
      [3, 'Hình thang có đáy lớn 6 cm, đáy bé 4 cm, chiều cao 5 cm. Diện tích là bao nhiêu?', '25 cm²', ['50 cm²', '30 cm²', '20 cm²'], '(6 + 4) × 5 : 2 = 25 cm².'],
      [3, 'Hình tròn có bán kính 5 cm. Diện tích là bao nhiêu? (lấy số pi là 3,14)', '78,5 cm²', ['31,4 cm²', '15,7 cm²', '157 cm²'], '5 × 5 × 3,14 = 78,5 cm².'],
      [3, 'Hình tròn có bán kính 10 cm. Chu vi là bao nhiêu? (lấy số pi là 3,14)', '62,8 cm', ['31,4 cm', '314 cm', '6,28 cm'], '10 × 2 × 3,14 = 62,8 cm.'],
      [3, 'Hình hộp chữ nhật dài 5 cm, rộng 4 cm, cao 2 cm. Thể tích là bao nhiêu?', '40 cm³', ['11 cm³', '20 cm³', '80 cm³'], '5 × 4 × 2 = 40 cm³.'],
      [3, 'Một xe máy đi với vận tốc 40 km/giờ trong 3 giờ. Xe đi được bao nhiêu ki-lô-mét?', '120 km', ['43 km', '13 km', '80 km'], 'Quãng đường = vận tốc × thời gian = 40 × 3.'],
      [3, 'Tỉ số phần trăm của 20 và 50 là bao nhiêu?', '40%', ['25%', '60%', '30%'], '20 : 50 = 0,4 = 40%.'],
      [3, 'Hỗn số 2 1/2 viết thành phân số là phân số nào?', '5/2', ['3/2', '2/2', '4/2'], '2 = 4/2, cộng 1/2 được 5/2.']
    ]
  };

  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pickOne = a => a[Math.floor(Math.random() * a.length)];

  /* Viết số nguyên: lớp 4 trở xuống ngăn hàng nghìn bằng dấu chấm. */
  const fmtInt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  /* Số thập phân lưu dạng số nguyên chia 10 (một chữ số sau dấu phẩy). */
  const fmtDec = t => { const s = (t / 10).toFixed(1).replace('.', ','); return s.endsWith(',0') ? s.slice(0, -2) : s; };

  /* Tạo 3 đáp án sai khác đáp án đúng. ans là số nguyên (hoặc số nguyên chia scale), fmt đổi ra chữ. */
  function wrongs(ans, fmt, near) {
    const out = new Set(); const want = fmt(ans);
    const steps = shuffle([1, 2, 3, 10, 5, near || 4, 20, 100].filter(x => x > 0));
    let guard = 0;
    while (out.size < 3 && guard++ < 200) {
      const d = pickOne(steps) * (Math.random() < .5 ? 1 : -1);
      const v = ans + d;
      if (v >= 0 && fmt(v) !== want) out.add(fmt(v));
    }
    for (let k = 1; out.size < 3; k++) { const v = ans + 100 + k; if (fmt(v) !== want) out.add(fmt(v)); }
    return [...out];
  }
  const mk = (q, ans, fmt, l, e, near) => ({ q, a: fmt(ans), w: wrongs(ans, fmt, near), e, l });
  const plain = n => String(n);

  /* ---- Bộ sinh phép tính theo cấp (mức 1 đến 3) ---- */
  const GEN = {
    1: {
      1() { const a = rnd(1, 9), b = rnd(1, 10 - a); if (Math.random() < .5) return mk(a + ' + ' + b + ' = ?', a + b, plain, 1, a + ' thêm ' + b + ' là ' + (a + b) + '.', 2); const c = rnd(1, 10), d = rnd(0, c); return mk(c + ' − ' + d + ' = ?', c - d, plain, 1, c + ' bớt ' + d + ' còn ' + (c - d) + '.', 2); },
      2() { const t = rnd(0, 2); if (t === 0) { const a = rnd(2, 9), b = rnd(11 - a, 9); return mk(a + ' + ' + b + ' = ?', a + b, plain, 2, 'Cộng qua 10: ' + a + ' + ' + b + ' = ' + (a + b) + '.', 2); } if (t === 1) { const c = rnd(11, 18), d = rnd(c - 9, 9); return mk(c + ' − ' + d + ' = ?', c - d, plain, 2, 'Trừ qua 10: ' + c + ' − ' + d + ' = ' + (c - d) + '.', 2); } const a = rnd(1, 9), s = rnd(a + 1, 15); return mk('? + ' + a + ' = ' + s, s - a, plain, 2, 'Số cần tìm là ' + s + ' − ' + a + ' = ' + (s - a) + '.', 2); },
      3() { const t = rnd(0, 2); if (t === 0) { const a = rnd(1, 7) * 10 + rnd(0, 5), b = rnd(1, 2) * 10 + rnd(0, 4); return mk(a + ' + ' + b + ' = ?', a + b, plain, 3, 'Cộng chục với chục, đơn vị với đơn vị: ' + (a + b) + '.', 10); } if (t === 1) { const a = rnd(4, 9) * 10 + rnd(3, 9), b = rnd(1, 3) * 10 + rnd(0, 3); return mk(a + ' − ' + b + ' = ?', a - b, plain, 3, 'Trừ chục với chục, đơn vị với đơn vị: ' + (a - b) + '.', 10); } const a = rnd(5, 9), b = rnd(5, 9), c = rnd(1, 9); return mk(a + ' + ' + b + ' − ' + c + ' = ?', a + b - c, plain, 3, 'Làm từ trái sang phải: ' + (a + b) + ' − ' + c + ' = ' + (a + b - c) + '.', 3); }
    },
    2: {
      1() { const a = rnd(1, 7) * 10 + rnd(1, 4), b = rnd(1, 4); if (Math.random() < .5) return mk(a + ' + ' + b + ' = ?', a + b, plain, 1, a + ' + ' + b + ' = ' + (a + b) + '.', 2); return mk(a + ' − ' + b + ' = ?', a - b, plain, 1, a + ' − ' + b + ' = ' + (a - b) + '.', 2); },
      2() { const t = rnd(0, 2); if (t === 0) { const a = rnd(15, 59), b = rnd(10 - (a % 10) + 1, 9) + rnd(0, 3) * 10; const s = a + b; if (s > 100) return GEN[2][2](); return mk(a + ' + ' + b + ' = ?', s, plain, 2, 'Cộng có nhớ: ' + a + ' + ' + b + ' = ' + s + '.', 10); } if (t === 1) { const a = rnd(31, 95), b = rnd((a % 10) + 1, 9) + rnd(0, 2) * 10; if (b >= a) return GEN[2][2](); return mk(a + ' − ' + b + ' = ?', a - b, plain, 2, 'Trừ có nhớ: ' + a + ' − ' + b + ' = ' + (a - b) + '.', 10); } const k = pickOne([2, 5]), n = rnd(1, 9); return mk(k + ' × ' + n + ' = ?', k * n, plain, 2, 'Bảng nhân ' + k + ': ' + k + ' × ' + n + ' = ' + (k * n) + '.', k); },
      3() { if (Math.random() < .5) { const k = pickOne([3, 4]), n = rnd(1, 10); return mk(k + ' × ' + n + ' = ?', k * n, plain, 3, 'Bảng nhân ' + k + ': ' + k + ' × ' + n + ' = ' + (k * n) + '.', k); } const k = pickOne([2, 3, 4, 5]), n = rnd(1, 10); return mk(k * n + ' ÷ ' + k + ' = ?', n, plain, 3, 'Vì ' + k + ' × ' + n + ' = ' + (k * n) + ' nên ' + (k * n) + ' ÷ ' + k + ' = ' + n + '.', 2); }
    },
    3: {
      1() { const k = rnd(2, 9), n = rnd(1, 10); return mk(k + ' × ' + n + ' = ?', k * n, plain, 1, 'Bảng nhân ' + k + ': ' + k + ' × ' + n + ' = ' + (k * n) + '.', k); },
      2() { if (Math.random() < .5) { const k = rnd(2, 9), n = rnd(2, 10); return mk(k * n + ' ÷ ' + k + ' = ?', n, plain, 2, 'Vì ' + k + ' × ' + n + ' = ' + (k * n) + ' nên ' + (k * n) + ' ÷ ' + k + ' = ' + n + '.', 2); } const a = rnd(120, 650), b = rnd(110, 320); if (Math.random() < .5) return mk(a + ' + ' + b + ' = ?', a + b, plain, 2, a + ' + ' + b + ' = ' + (a + b) + '.', 10); const x = Math.max(a, b), y = Math.min(a, b); return mk(x + ' − ' + y + ' = ?', x - y, plain, 2, x + ' − ' + y + ' = ' + (x - y) + '.', 10); },
      3() { const t = rnd(0, 2); if (t === 0) { const a = rnd(12, 48), b = rnd(2, 9); return mk(a + ' × ' + b + ' = ?', a * b, plain, 3, a + ' × ' + b + ' = ' + (a * b) + '.', 10); } if (t === 1) { const b = rnd(2, 9), q = rnd(12, 99); return mk(b * q + ' ÷ ' + b + ' = ?', q, plain, 3, 'Vì ' + q + ' × ' + b + ' = ' + (b * q) + '.', 10); } const a = rnd(1200, 6500), b = rnd(1100, 3200); return mk(fmtInt(a) + ' + ' + fmtInt(b) + ' = ?', a + b, n => fmtInt(n), 3, fmtInt(a) + ' + ' + fmtInt(b) + ' = ' + fmtInt(a + b) + '.', 100); }
    },
    4: {
      1() { const a = rnd(12000, 68000), b = rnd(11000, 29000); if (Math.random() < .5) return mk(fmtInt(a) + ' + ' + fmtInt(b) + ' = ?', a + b, fmtInt, 1, fmtInt(a) + ' + ' + fmtInt(b) + ' = ' + fmtInt(a + b) + '.', 100); return mk(fmtInt(a + b) + ' − ' + fmtInt(b) + ' = ?', a, fmtInt, 1, fmtInt(a + b) + ' − ' + fmtInt(b) + ' = ' + fmtInt(a) + '.', 100); },
      2() { if (Math.random() < .5) { const a = rnd(12, 39), b = rnd(11, 29); return mk(a + ' × ' + b + ' = ?', a * b, plain, 2, a + ' × ' + b + ' = ' + (a * b) + '.', 10); } const b = rnd(3, 9), q = rnd(110, 480); return mk(fmtInt(b * q) + ' ÷ ' + b + ' = ?', q, fmtInt, 2, 'Vì ' + q + ' × ' + b + ' = ' + fmtInt(b * q) + '.', 10); },
      3() { if (Math.random() < .5) { const a = rnd(112, 389), b = rnd(12, 29); return mk(a + ' × ' + b + ' = ?', a * b, n => fmtInt(n), 3, a + ' × ' + b + ' = ' + fmtInt(a * b) + '.', 10); } const b = rnd(12, 35), q = rnd(21, 90); return mk(fmtInt(b * q) + ' ÷ ' + b + ' = ?', q, plain, 3, 'Vì ' + q + ' × ' + b + ' = ' + fmtInt(b * q) + '.', 10); }
    },
    5: {
      1() { const a = rnd(11, 99), b = rnd(11, 99); if (Math.random() < .5) return mk(fmtDec(a) + ' + ' + fmtDec(b) + ' = ?', a + b, fmtDec, 1, fmtDec(a) + ' + ' + fmtDec(b) + ' = ' + fmtDec(a + b) + '.', 10); const x = Math.max(a, b), y = Math.min(a, b); return mk(fmtDec(x) + ' − ' + fmtDec(y) + ' = ?', x - y, fmtDec, 1, fmtDec(x) + ' − ' + fmtDec(y) + ' = ' + fmtDec(x - y) + '.', 10); },
      2() { if (Math.random() < .5) { const a = rnd(12, 95), b = rnd(2, 9); return mk(fmtDec(a) + ' × ' + b + ' = ?', a * b, fmtDec, 2, fmtDec(a) + ' × ' + b + ' = ' + fmtDec(a * b) + '.', 10); } const p = pickOne([10, 20, 25, 50]), base = pickOne([40, 80, 120, 160, 200, 400]); return { q: p + '% của ' + base + ' là bao nhiêu?', a: String(base * p / 100), w: wrongs(base * p / 100, plain, 5), e: p + '% của ' + base + ' là ' + base + ' × ' + p + ' : 100 = ' + (base * p / 100) + '.', l: 2 }; },
      3() { if (Math.random() < .5) { const b = rnd(2, 9), q = rnd(11, 99); return mk(fmtDec(b * q) + ' ÷ ' + b + ' = ?', q, fmtDec, 3, 'Vì ' + fmtDec(q) + ' × ' + b + ' = ' + fmtDec(b * q) + '.', 10); } const a = rnd(11, 59) * 10 + 5, b = rnd(11, 59) * 10 + 5; const x = Math.max(a, b), y = Math.min(a, b); return mk(fmtDec(x) + ' − ' + fmtDec(y) + ' = ?', x - y, fmtDec, 3, fmtDec(x) + ' − ' + fmtDec(y) + ' = ' + fmtDec(x - y) + '.', 10); }
    }
  };

  /* Một lượt đố của cấp g: 5 câu từ kho (2 dễ, 2 vừa, 1 khó) và 5 phép tính mới (2 dễ, 2 vừa, 1 khó), xếp từ dễ đến khó. */
  function buildQuiz(g) {
    const bank = BANK[g], gen = GEN[g];
    const pickB = (l, n) => shuffle(bank.filter(x => x[0] === l)).slice(0, n).map(x => ({ q: x[1], a: x[2], w: x[3], e: x[4], l: x[0] }));
    const out = [].concat(pickB(1, 2), pickB(2, 2), pickB(3, 1));
    const seen = new Set(out.map(x => x.q));
    for (const [l, n] of [[1, 2], [2, 2], [3, 1]]) {
      let got = 0, guard = 0;
      while (got < n && guard++ < 100) { const x = gen[l](); if (!seen.has(x.q) && new Set([x.a].concat(x.w)).size === 4) { seen.add(x.q); out.push(x); got++; } }
    }
    out.sort((a, b) => a.l - b.l);
    return out.map(x => ({ q: x.q, a: x.a, e: x.e, opts: shuffle([x.a].concat(x.w)) }));
  }

  return { GRADES, BANK, GEN, buildQuiz };
});
