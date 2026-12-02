# Báo cáo: không kết nối được server khi chạy local

Ngày 03/12/2026. Phạm vi: thư mục `server/` và chỗ `client/` gọi API.

## Tóm tắt

Code backend không sai logic. Server không chạy được trên máy khác vì repo thiếu những thứ cần để khởi động: file `.env` không nằm trong git, không có file mẫu, không có hướng dẫn, và không có lệnh `npm start`. Các thiếu sót này đã được sửa trong pull request #1. Hai việc còn lại phải do nhóm tự làm: gửi `DATABASE_URL` cho nhau và export file SQL tạo bảng.

Lưu ý: các thay đổi mới được kiểm tra cú pháp (`node --check`), chưa chạy thử với database thật vì người sửa không có `.env` của nhóm.

## Các lỗi tìm thấy

| # | Lỗi | Biểu hiện | Trạng thái |
| --- | --- | --- | --- |
| 1 | Thiếu `server/.env` (bị `.gitignore` chặn, không có file mẫu) | Server in `Thiếu DATABASE_URL` rồi thoát ngay | Đã thêm `.env.example` và hướng dẫn; mỗi người vẫn phải tự tạo `.env` |
| 2 | `dotenv` chỉ tìm `.env` ở thư mục đang đứng | Chạy `node server/index.js` từ gốc repo vẫn báo thiếu `DATABASE_URL` dù đã có `server/.env` | Đã sửa |
| 3 | Không có script `start`, README trống | `npm start` báo lỗi, người mới không biết chạy thế nào | Đã sửa |
| 4 | Lỗi kết nối Supabase không có giải thích | Chỉ thấy `ENOTFOUND` / `ETIMEDOUT` / `password authentication failed` | Đã thêm gợi ý sửa theo từng loại lỗi |
| 5 | Cổng bị chiếm làm server crash khó hiểu | Stack trace `EADDRINUSE` | Đã thêm thông báo rõ ràng |
| 6 | Route `/api/tra-cuu` được gắn sau `app.listen` | Vẫn chạy được nhưng dễ gây nhầm | Đã gom lên trước `listen` |
| 7 | `.gitignore` chỉ có trong `server/` | Dễ commit nhầm `.env` hoặc `node_modules` ở chỗ khác | Đã thêm `.gitignore` ở gốc repo |
| 8 | Repo không có file SQL tạo bảng | Ai tự tạo project Supabase riêng sẽ gặp `relation "..." does not exist` | **Chưa sửa**, cần người giữ database |
| 9 | Frontend gọi cứng `http://localhost:8000` | Trang Đặt bàn / Tra cứu chỉ chạy khi backend ở cùng máy, cổng 8000; đưa lên Netlify sẽ hỏng | **Chưa sửa**, server chỉ cảnh báo khi `PORT` khác 8000 |

## Phần đã sửa

- `server/db.js`
  - Nạp `.env` theo đường dẫn `server/.env`, chạy từ thư mục nào cũng được.
  - Thêm hàm `explainConnectionError` in gợi ý sửa khi không nối được database.
  - Khi thiếu `DATABASE_URL`, chỉ rõ cần copy `.env.example`.
- `server/index.js`
  - Gom toàn bộ `require` và route lên đầu, trước `app.listen`.
  - Báo rõ khi cổng bị chiếm; cảnh báo khi `PORT` khác 8000.
- `server/package.json`: thêm `npm start` và `npm run dev` (tự chạy lại khi sửa code).
- `server/.env.example`: file mẫu, có ghi chú cách lấy chuỗi kết nối.
- `.gitignore` (gốc repo): chặn `node_modules/` và mọi file `.env` trừ `.env.example`.
- `README.md`: hướng dẫn chạy và bảng lỗi thường gặp.

Không thay đổi logic API, không thay đổi frontend.

## Hướng dẫn chạy sau khi lấy code mới

1. Lấy code mới: `git checkout main` rồi `git pull`.
2. Vào thư mục server và cài thư viện:
   ```bash
   cd server
   npm install
   ```
3. Copy `server/.env.example` thành `server/.env`, điền `DATABASE_URL` (xin người giữ database, nhắn riêng, không commit).
4. Chạy `npm start`. Đúng thì thấy:
   ```
   🚀 Server đang chạy tại http://localhost:8000
   ✅ Kết nối Supabase PostgreSQL thành công!
   ```
5. Mở `client/index.html` bằng Live Server.

## Cách sửa khi vẫn gặp lỗi

| Thông báo | Cách sửa |
| --- | --- |
| `Thiếu DATABASE_URL` | Chưa có `server/.env`, hoặc file đặt sai chỗ, hoặc bị lưu thành `.env.txt`. |
| `Cannot find module 'express'` | Chưa chạy `npm install` trong `server/`. |
| `ENOTFOUND` / `ETIMEDOUT` | Đang dùng chuỗi "Direct connection" (`db.xxxx.supabase.co`, chỉ có IPv6). Vào Supabase > Connect, lấy chuỗi "Session pooler" (`...pooler.supabase.com`). |
| `password authentication failed` | Sai mật khẩu, hoặc mật khẩu có ký tự đặc biệt chưa URL-encode (`@` thành `%40`, `#` thành `%23`). |
| `Tenant or user not found` | Sai user/region trong chuỗi pooler, hoặc project Supabase bị tạm dừng: vào dashboard bấm Restore. |
| `relation "..." does not exist` | Database chưa có bảng. Dùng đúng `DATABASE_URL` của nhóm thay vì project tự tạo. |
| Cổng 8000 đang bị chiếm | Tắt terminal server cũ rồi chạy lại. |
| Web báo "Không tải được danh sách suất giờ" | Backend chưa chạy hoặc chạy ở cổng khác 8000. Mở http://localhost:8000 để kiểm tra. |

## Việc nhóm cần làm tiếp

1. Người giữ database gửi `DATABASE_URL` (loại Session pooler) cho các thành viên qua tin nhắn riêng.
2. Export schema và dữ liệu mẫu từ Supabase, thêm vào repo (ví dụ `server/schema.sql`). Các bảng đang dùng: `reservations`, `restaurant_tables`, `booking_slots`, `table_fee_types`, `setup_packages`, `table_zones`.
3. Trước khi deploy frontend: đưa địa chỉ backend ra một chỗ cấu hình chung thay vì ghi cứng `localhost:8000` trong `client/js/data/dat_ban.js` và `client/js/data/tra_cuu.js`.
