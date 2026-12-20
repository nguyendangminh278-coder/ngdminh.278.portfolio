# Dang Minh Diaries

Mở `index.html` để vào thẳng bản đồ. Khi thanh tải đạt 100%, bản đồ và nhân vật cùng xuất hiện. Đường vòng tròn nối năm địa điểm. Cầu phía nam dẫn đến tháp Contact Me giữa sông. Nhân vật có thể vào từng tòa nhà và quay lại đúng điểm đã vào.

| Phím | Tác dụng |
| --- | --- |
| Mũi tên hoặc WASD | Đi |
| E | Xem kỷ vật, ngồi bàn trà hoặc cho cừu ăn ở cạnh chuồng |
| Nút địa điểm phía trên | Đi theo mèo và tự vào phòng khi đến cửa |
| Tên trên cửa hoặc kỷ vật | Vào phòng hoặc mở kỷ vật ngay |
| J | Mở nhật ký và chỉ đường |
| M | Bật hoặc tắt tiếng |
| Esc | Đóng sách hoặc ra ngoài |
| ← và → khi đọc | Lật trang |

Nhật ký lưu tiến độ tìm **43 kỷ vật** trên trình duyệt. Khi trình duyệt hạn chế lưu dữ liệu từ file cục bộ, tiến độ vẫn hoạt động trong phiên hiện tại. Liên kết tới các website, email và tài liệu trực tuyến mở bằng trình duyệt.

- **About Me** có hai lối đi. My Story minh họa năm kỷ niệm bằng tranh pixel và giữ lại năm trang ảnh gốc. My Workflow trình chiếu tám mốc công việc trên một dải thiên hà, kèm hai trang Visual Story.
- **My Project** có 41 mục trên bảng Quest Board, chia thành sáu nhóm, gồm 19 mục GitHub. Nút Main hall đưa người chơi về sảnh.
- **My Cer** trưng bày 17 cúp trên cùng một sàn, gồm chứng chỉ Scrum và ba phiếu kết quả thi PMO. Chọn cúp hoặc đi lại gần và nhấn E. Cầu thang giữa phòng dẫn lên ba giải thưởng.
- **My Work** có chín đảo nối bằng cầu thang. Dùng phím mũi tên hoặc chọn biểu tượng để đi từ Sales lên đỉnh HỌC IZ, xuống trạm nghỉ rồi leo lên FPT IS. Nhấn E để mở sách. Lật sách đến trạm nghỉ hoặc Future sẽ mở toàn cảnh. Đi sang trái từ HSA hoặc qua tháp sau Future để về sảnh. Mở thẳng bằng `Giao diện chính/index.html#work`, `#work-book` hoặc `#future`.
- **My Skill** có bốn nhánh trên cây tri thức. Chọn một nhánh để xem kỹ năng và công cụ. Chọn Main hall để trở về sảnh.
- **Contact Me** có ba lối đi. Strategy HQ có LinkedIn, email và Zalo công việc. Mystic Sanctuary có Facebook cá nhân và Instagram. Creative Studio có Zalo công việc, LiMiE, YouTube Tài liệu ôn thi TSA và TikTok. Bấm Copy để sao chép địa chỉ.
- **Feed sheep** ở cạnh About Me cho hai chú cừu ăn. Có thể bấm vào chuồng từ xa hoặc nhấn E khi đến gần.

Bản đồ dùng giờ Hà Nội và [Open-Meteo](https://open-meteo.com/) để mô phỏng ánh sáng và thời tiết. Từ 10°C trở xuống, trong làng có tuyết. Bấm nhiệt độ hoặc Weather để xem thử bốn mùa, chọn Automatic để trở lại chế độ tự động. Khi mở tệp ngoại tuyến, hiệu ứng dựa vào lịch. Cổng dịch chuyển sử dụng thuật toán của [PixelFX](https://github.com/patch-gg/pixelfx) theo giấy phép MIT.

`Giao diện chính/sky.js` dựng đường đi và các cảnh My Work. `rooms/sky/rest.png` là cảnh trạm nghỉ do Adobe Firefly tạo. Các đảo, nền trời, tranh chín chương và cảnh Seoul do ImageGen tạo. Các tầng mây chuyển động theo tốc độ khác nhau. Phông Bungee đi kèm giấy phép OFL trong `rooms/sky`.

`Giao diện chính/game-content.js` gắn nội dung vào các kỷ vật. `game-rooms.js` định nghĩa phòng, đạo cụ và va chạm khi đi trong nhà. `game-desk.js` phụ trách lật trang và nhật ký. `world.js` giữ bản đồ ngoài trời và các cửa. `rooms/` chứa nội thất, sprite và bản lưu tư liệu gốc.

Có thể mở file trực tiếp hoặc chạy máy chủ tĩnh từ thư mục dự án.

```powershell
python -m http.server 8769 --bind 127.0.0.1
```

[Cách xử lý bản đồ và tranh kỷ niệm bằng Pixel Art Fixer](Giao%20di%E1%BB%87n%20ch%C3%ADnh/rooms/pixel/README.md)

Hình ảnh nội thất và atlas được tạo bằng ImageGen rồi xuất về kích thước pixel của game. [Hồ sơ hình ảnh](Giao%20di%E1%BB%87n%20ch%C3%ADnh/rooms/ART.md)

[Ca kiểm thử tự động và thử bằng tay](tests/README.md)
