PIXEL PORTFOLIO — BỘ LAYER WEB
================================
Ảnh nguồn: 1808 × 870 px (tỉ lệ 2.078:1). Không phải 16:9.

MỞ THỬ: Mở index.html trực tiếp bằng trình duyệt. Bấm START để sang bản đồ trong thư mục Giao diện chính. Trang không cần máy chủ hoặc thư viện.

assets/ : 15 PNG riêng; nền opaque, các đối tượng khác RGBA nền trong suốt.
layers.json : tọa độ x/y, width/height theo ảnh gốc, z (thứ tự xếp lớp). Để responsive, dùng tỷ lệ x / 1808 và y / 870 như HTML mẫu.
reference/original.png : ảnh gốc.
reference/recomposed.png : ảnh ghép lại từ các layer.
reference/*_visible_only.png : các lá bài có phần che bởi nhân vật; file này chỉ giữ pixel nhìn thấy.

CÁCH DÙNG
- Giữ các vị trí theo layers.json hoặc index.html. Nhân vật có z-index 50, lá bài 20, chữ 30, nút START 45.
- Nút START là liên kết HTML nằm trên đúng vùng ảnh của nút.
- Trên máy tính, khung giữ tỉ lệ 1808/870. Bố cục dọc trên điện thoại dùng lại các lớp chữ, nhân vật, nền và nút START.

GIỚI HẠN
Ảnh nguồn là PNG phẳng, không phải PSD hay file thiết kế có layer thật. Layer được tách bằng mask; nền phía sau vật thể được phục dựng gần đúng. Những phần lá bài bị nhân vật che (đặc biệt Zodiac) được nội suy/đối xứng từ chi tiết còn nhìn thấy, không phải pixel nguyên gốc; tránh dịch chuyển nhân vật quá xa nếu chưa vẽ lại phần che khuất. Một vài cạnh tóc, bóng chữ và hiệu ứng sáng có thể khác nhẹ so với ảnh gốc. Sao và tinh vân thuộc background, chưa tách thành từng ngôi sao. Các chi tiết sách, đèn, cây và bệ đá được gộp chung một lớp.
