const path = require("path");
// Luôn đọc server/.env, kể cả khi chạy "node server/index.js" từ thư mục gốc
require("dotenv").config({ path: path.join(__dirname, ".env") });
const { Pool } = require("pg");

if (!process.env.DATABASE_URL) {
  console.error("❌ LỖI: Thiếu DATABASE_URL trong file server/.env");
  console.error(
    "   👉 Copy server/.env.example thành server/.env rồi điền chuỗi kết nối Supabase (xem README.md).",
  );
  process.exit(1);
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

pool.on("error", (err) => {
  console.error("⚠️ Lỗi kết nối ngầm PostgreSQL:", err.message);
});

/**
 * Gợi ý cách sửa theo mã lỗi kết nối thường gặp (in ra khi server khởi động)
 */
function explainConnectionError(err) {
  const code = err.code || "";
  const msg = err.message || "";

  if (["ENOTFOUND", "ETIMEDOUT", "ENETUNREACH", "EHOSTUNREACH"].includes(code)) {
    return (
      "Không tới được máy chủ database. Host dạng db.xxxx.supabase.co chỉ có IPv6, " +
      "nhiều mạng nhà/trường không hỗ trợ. Hãy dùng chuỗi 'Session pooler' " +
      "(host ...pooler.supabase.com) lấy ở nút Connect trên Supabase."
    );
  }
  if (code === "28P01" || /password authentication failed/i.test(msg)) {
    return (
      "Sai mật khẩu database. Nếu mật khẩu có ký tự đặc biệt (@ # / : ? ...) " +
      "thì phải URL-encode trong DATABASE_URL (ví dụ @ thành %40)."
    );
  }
  if (/tenant or user not found/i.test(msg)) {
    return (
      "Sai user hoặc sai region trong chuỗi pooler. User phải có dạng postgres.<project-ref>; " +
      "nếu project Supabase đang bị tạm dừng thì vào dashboard bấm Restore."
    );
  }
  if (code === "ECONNREFUSED") {
    return "Máy chủ database từ chối kết nối. Kiểm tra lại host và cổng trong DATABASE_URL.";
  }
  return "Kiểm tra lại DATABASE_URL trong server/.env (xem README.md).";
}

/**
 * Tự động nhả bàn cho các đơn đang giữ chỗ ('holding') quá 5 phút
 */
async function cleanupExpiredBookings(dbClient = pool) {
  const sql = `
    UPDATE reservations
    SET status = 'expired',
        updated_at = NOW()
    WHERE status = 'holding'
      AND hold_expires_at < NOW()
  `;
  await dbClient.query(sql);
}

module.exports = {
  pool,
  cleanupExpiredBookings,
  explainConnectionError,
};
