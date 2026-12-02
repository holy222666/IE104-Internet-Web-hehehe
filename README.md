# IE104-Internet&Web

Website nhà hàng Fiabesco Palace: `client/` là giao diện (HTML/CSS/JS thuần), `server/` là backend Express nối Supabase PostgreSQL.

## Chạy trên máy (local)

Cần Node.js 20 trở lên.

### 1. Backend

```bash
cd server
npm install
```

Tạo file `server/.env` bằng cách copy `server/.env.example`, rồi điền `DATABASE_URL`. File `.env` không nằm trong git, nên phải xin người giữ database (nhắn riêng, đừng commit).

```bash
npm start
```

Chạy đúng sẽ thấy 2 dòng:

```
🚀 Server đang chạy tại http://localhost:8000
✅ Kết nối Supabase PostgreSQL thành công!
```

Mở http://localhost:8000 thấy `{"status":"OK",...}` là server sống.

### 2. Frontend

Mở `client/index.html` bằng Live Server (VS Code). Trang Đặt bàn và Tra cứu gọi backend ở `http://localhost:8000`, nên backend phải đang chạy trên cùng máy.

## Lỗi thường gặp

| Hiện tượng | Nguyên nhân và cách sửa |
| --- | --- |
| `Thiếu DATABASE_URL trong file server/.env` | Chưa tạo `server/.env`, hoặc đặt nhầm chỗ (phải nằm trong `server/`). |
| `Cannot find module 'express'` | Chưa chạy `npm install` trong `server/`. |
| `ENOTFOUND` / `ETIMEDOUT` khi nối Supabase | Đang dùng chuỗi "Direct connection" (chỉ IPv6). Đổi sang chuỗi "Session pooler" ở nút Connect trên Supabase. |
| `password authentication failed` | Sai mật khẩu, hoặc mật khẩu có ký tự đặc biệt chưa URL-encode (`@` thành `%40`). |
| `Tenant or user not found` | Sai user/region của pooler, hoặc project Supabase bị tạm dừng (vào dashboard bấm Restore). |
| `relation "..." does not exist` | Database chưa có bảng. Phải dùng chung database của nhóm, không tự tạo project trống. |
| Cổng 8000 đang bị chiếm | Tắt terminal server cũ rồi chạy lại. |
| Web báo không tải được suất giờ / bảng giá | Backend chưa chạy, hoặc chạy ở cổng khác 8000. |

## Database

Backend dùng các bảng: `reservations`, `restaurant_tables`, `booking_slots`, `table_fee_types`, `setup_packages`, `table_zones`. File SQL tạo bảng chưa có trong repo; cả nhóm đang dùng chung một project Supabase.
