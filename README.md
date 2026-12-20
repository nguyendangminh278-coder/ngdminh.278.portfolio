# Dang Minh Diaries

Mở `index.html` để vào thẳng bản đồ. Khi thanh tải đạt 100%, bản đồ và nhân vật cùng xuất hiện. Đường vòng tròn nối năm địa điểm. Cầu phía nam dẫn đến tháp Contact Me giữa sông. Nhân vật có thể vào từng tòa nhà và quay lại đúng điểm đã vào.

| Phím | Tác dụng |
| --- | --- |
| Mũi tên hoặc WASD | Đi |
| E | Xem kỷ vật hoặc ngồi bàn trà |
| Nút địa điểm phía trên | Đi theo mèo và tự vào phòng khi đến cửa |
| Tên trên cửa hoặc kỷ vật | Vào phòng hoặc mở kỷ vật ngay |
| J | Mở nhật ký và chỉ đường |
| M | Bật hoặc tắt tiếng |
| Esc | Đóng sách hoặc ra ngoài |
| ← và → khi đọc | Lật trang |

Nhật ký lưu tiến độ tìm **42 kỷ vật** trên trình duyệt. Khi trình duyệt hạn chế lưu dữ liệu từ file cục bộ, tiến độ vẫn hoạt động trong phiên hiện tại. Liên kết tới các website, email và tài liệu trực tuyến mở bằng trình duyệt.

- **About Me** có hai sách My Story và My Workflow. Một sách giữ năm trang ảnh gốc. Sách còn lại có hai trang Visual Story và các mốc Work Journey.
- **My Project** trưng bày 19 nhiệm vụ trên bảng Quest Board, chia thành 5 nhóm.
- **My Cer** có 13 cúp chứng chỉ và một khu PMO với chứng chỉ Scrum cùng ba phiếu kết quả thi. Các cúp chính được chia thành năm nhóm. Chọn cúp để mở ảnh hoặc đi lại gần và nhấn E. Đi lên cầu thang giữa phòng hoặc bấm Giải thưởng để xem ba cúp trên tầng hai.
- **My Work** có chín đảo nối bằng cầu thang. Dùng phím mũi tên hoặc chọn biểu tượng để đi từ Sales lên đỉnh HỌC IZ, xuống trạm nghỉ rồi leo lên FPT IS. Nhấn E để mở sách, ghé trạm nghỉ hoặc bước qua cổng Future. Trong sách, vuốt ngang, dùng phím mũi tên hoặc chọn chương. Mở kỷ vật để xem ảnh tư liệu gốc. Mở thẳng bằng `Giao diện chính/index.html#work`, `#work-book` hoặc `#future`.
- **My Skill** cho phép chọn một trong bốn nhóm kỹ năng để xem chi tiết ngay.
- **Contact Me** có ba lối đi. Strategy HQ dẫn tới LinkedIn và email, Mystic Sanctuary tới Facebook cá nhân, Creative Studio tới Zalo công việc.

Bản đồ dùng giờ Hà Nội và [Open-Meteo](https://open-meteo.com/) để mô phỏng ánh sáng và thời tiết. Từ 10°C trở xuống, trong làng có tuyết. Bấm nhiệt độ hoặc Weather để xem thử bốn mùa, chọn Automatic để trở lại chế độ tự động. Khi mở tệp ngoại tuyến, hiệu ứng dựa vào lịch. Cổng dịch chuyển sử dụng thuật toán của [PixelFX](https://github.com/patch-gg/pixelfx) theo giấy phép MIT.

`Giao diện chính/sky.js` dựng đường đi và các cảnh My Work. `rooms/sky/rest.png` là cảnh trạm nghỉ do Adobe Firefly tạo. Các đảo, nền trời, tranh chín chương và cảnh Seoul do ImageGen tạo. Các tầng mây chuyển động theo tốc độ khác nhau. Phông Bungee đi kèm giấy phép OFL trong `rooms/sky`.

`Giao diện chính/game-content.js` gắn nội dung vào các kỷ vật. `game-rooms.js` định nghĩa phòng, đạo cụ và va chạm khi đi trong nhà. `game-desk.js` phụ trách lật trang và nhật ký. `world.js` giữ bản đồ ngoài trời và các cửa. `rooms/` chứa nội thất, sprite và bản lưu tư liệu gốc.

Có thể mở file trực tiếp hoặc chạy máy chủ tĩnh từ thư mục dự án.

```powershell
python -m http.server 8769 --bind 127.0.0.1
```

Hình ảnh nội thất và atlas được tạo bằng ImageGen rồi xuất về kích thước pixel của game. [Hồ sơ hình ảnh](Giao%20di%E1%BB%87n%20ch%C3%ADnh/rooms/ART.md)

[Ca kiểm thử tự động và thử bằng tay](tests/README.md)
