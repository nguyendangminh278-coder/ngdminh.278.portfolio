# Kiểm thử Dang Minh Diaries

Chạy từ thư mục portfolio. Bộ kiểm thử mở chính tệp `index.html` với mạng tắt và dùng Chrome đã cài trên máy.

```powershell
npm install --prefix tests
npm test --prefix tests
```

Nếu dùng Edge, đặt `$env:PLAYTEST_BROWSER = 'msedge'` trước khi chạy.

## Các ca tự động

1. Mở index.html và kiểm tra bản đồ chiếm đủ chiều rộng lẫn chiều cao ở cửa sổ 1440 × 900 và điện thoại 390 × 844.
2. Bấm tên tại cửa About Me ngay khi đang ở xa. Mở được cả My Story và My Workflow với ảnh tải từ đĩa.
3. Bấm lần lượt cả sáu địa điểm. Mèo dẫn đường và nhân vật tự vào phòng. Phép thử theo dõi vùng di chuyển của cả mèo lẫn nhân vật trong từng khung hình. Kiểm tra Back và Forward với cổng My Work.
4. Nhấn phím mũi tên giữa lúc tự đi để giành lại điều khiển. Dùng phím mũi tên để qua cầu vào Contact Me và đi theo vòng đường tới My Cer. Mở đủ 17 cúp cùng tầng (gồm 4 mục PMO) và 3 giải thưởng, đi cầu thang hai chiều.
5. Tải lại và kiểm tra nhật ký giữ hai quyển sách đã mở cùng các cúp vừa xem. Lặp luồng tự đi và vào About Me bằng thao tác chạm.

6. Đi từ Sales lên vị trí quản lý, mở ảnh gốc, ghé trạm nghỉ, kiểm tra hai liên kết Stavian, logo FPT IS và cổng Future. Mở trực tiếp cảnh Seoul trên điện thoại rồi quay lại FPT IS.

7. Chọn bốn mùa, cho cừu ăn, mở 41 mục dự án, kiểm tra sáu nhóm trên điện thoại và chọn bốn nhánh kỹ năng. Kiểm tra lối về sảnh, nút sao chép và các liên kết Zalo, Instagram và YouTube TSA.

## Thử bằng tay

| Thao tác | Kết quả mong đợi |
| --- | --- |
| Bấm **My Cer** hoặc **Contact** phía trên | Mèo chạy trước, nhân vật theo đến đúng cửa |
| Bấm tên trên cửa | Vào phòng ngay. **Exit** đưa nhân vật về trước cửa |
| Đi lên cầu phía nam | Vào tháp Contact Me, hai bờ sông chặn nhân vật |
| Dừng cạnh suối hoặc vườn hoa | Có cá bơi, slime nhảy và hiệu ứng theo mùa. Ánh đèn thay đổi nhẹ |
