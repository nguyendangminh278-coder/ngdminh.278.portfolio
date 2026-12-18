# Dang Minh Diaries

Mở `index.html` hoặc `Nền portfolio/index.html` rồi bấm **START**. Đường vòng tròn nối năm địa điểm. Cầu phía nam dẫn đến tháp Contact Me giữa sông. Nhân vật có thể vào từng tòa nhà và quay lại đúng điểm đã vào.

| Phím | Tác dụng |
| --- | --- |
| Mũi tên hoặc WASD | Đi |
| E | Vào cửa, xem kỷ vật hoặc ngồi bàn trà |
| Nút địa điểm phía trên | Đi theo mèo tới cửa |
| Đốm sáng ở cửa hoặc kỷ vật | Vào phòng hoặc mở kỷ vật ngay |
| J | Mở nhật ký và chỉ đường |
| M | Bật hoặc tắt tiếng |
| Esc | Đóng sách hoặc ra ngoài |
| ← và → khi đọc | Lật trang |

Nhật ký lưu tiến độ tìm **37 kỷ vật** trên trình duyệt. Khi trình duyệt hạn chế lưu dữ liệu từ file cục bộ, tiến độ vẫn hoạt động trong phiên hiện tại. Liên kết tới các website, email và tài liệu trực tuyến mở bằng trình duyệt.

- **Thư phòng Trăng** có hai sách My Story và My Workflow. Một sách giữ năm trang ảnh gốc. Sách còn lại có hai trang Visual Story và các mốc Work Journey.
- **Kho bản thảo** có dự án nhóm, dự án cá nhân, truyền thông, phân tích và website.
- **My Cer** có 13 cúp chứng chỉ chia thành năm nhóm. Chọn cúp để mở ảnh hoặc đi lại gần và nhấn E. Đi lên cầu thang giữa phòng hoặc bấm Giải thưởng để xem ba cúp trên tầng hai.
- **My Work** có chín đảo nối bằng cầu thang. Dùng phím mũi tên hoặc chọn biểu tượng để đi từ Sales lên đỉnh HỌC IZ, xuống trạm nghỉ rồi leo lên FPT IS. Nhấn E để mở sách, ghé trạm nghỉ hoặc bước qua cổng Future. Trong sách, vuốt ngang, dùng phím mũi tên hoặc chọn chương. Mở kỷ vật để xem ảnh tư liệu gốc. Mở thẳng bằng `Giao diện chính/index.html#work`, `#work-book` hoặc `#future`.
- **Xưởng tinh thạch** và **Trạm bưu tín** chứa kỹ năng và thông tin liên hệ.

`Giao diện chính/sky.js` dựng đường đi và các cảnh My Work. `rooms/sky/rest.png` là cảnh trạm nghỉ do Adobe Firefly tạo. Các đảo, nền trời, tranh chín chương và cảnh Seoul do ImageGen tạo. Rồng nước dùng mô hình có sẵn trong `assets/3d` với Three.js khi xem qua HTTP và rồng pixel khi mở tệp trực tiếp hoặc thiếu WebGL. Phông Bungee đi kèm giấy phép OFL trong `rooms/sky`.

`Giao diện chính/game-content.js` gắn nội dung vào các kỷ vật. `game-rooms.js` định nghĩa phòng, đạo cụ và va chạm khi đi trong nhà. `game-desk.js` phụ trách lật trang và nhật ký. `world.js` giữ bản đồ ngoài trời và các cửa. `rooms/` chứa nội thất, sprite và bản lưu tư liệu gốc.

Có thể mở file trực tiếp hoặc chạy máy chủ tĩnh từ thư mục dự án.

```powershell
python -m http.server 8769 --bind 127.0.0.1
```

Hình ảnh nội thất và atlas được tạo bằng ImageGen rồi xuất về kích thước pixel của game. [Hồ sơ hình ảnh](Giao%20di%E1%BB%87n%20ch%C3%ADnh/rooms/ART.md)

[Ca kiểm thử tự động và thử bằng tay](tests/README.md)
