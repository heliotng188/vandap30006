# Lịch vấn đáp 30/06 — trang sinh viên tự tra cứu

Trang tĩnh cho sinh viên xem giờ vấn đáp Đồ án Tổ chức triển khai dự án, chiều 30/06/2026 (lớp 67KT2 và 67KT7). 

Sinh viên nhập MSSV hoặc họ tên để ra giờ có mặt và khung giờ vào phòng. Trang không hiển thị phân công giảng viên.

## Cấu trúc

```
.
├── index.html
├── data.js            lịch (đã loại thông tin giảng viên)
├── assets/
│   ├── styles.css
│   └── app.js
└── README.md
```

## Deploy lên GitHub Pages

Qua web (không cần git):

1. Tạo repository mới, ví dụ `van-dap-30-06`, để Public.
2. Add file → Upload files, kéo thả `index.html`, `data.js`, `README.md` và thư mục `assets`, rồi Commit.
3. Settings → Pages → Source: Deploy from a branch, branch `main`, thư mục `/ (root)`, Save.
4. Sau khoảng một phút trang chạy tại `https://<tài-khoản>.github.io/van-dap-30-06/`.

Qua git:

```bash
git init && git add . && git commit -m "Lich van dap 29-06"
git branch -M main
git remote add origin https://github.com/<tài-khoản>/van-dap-30-06.git
git push -u origin main
```

Gửi link cho sinh viên, hoặc tạo QR trỏ tới link để dán ngoài phòng.

## Khi lịch đổi

Toàn bộ dữ liệu nằm trong `data.js` (`window.SCHEDULE`), gồm `meta` và `waves` (các khung giờ, mỗi khung có danh sách sinh viên với `mssv, ten, lop, nhom, vao, checkin`). Sửa trực tiếp rồi commit lại. File được sinh từ lịch 29/06 và đã chủ động bỏ thông tin giảng viên, nên xem mã nguồn cũng không lộ ai chấm ai.
