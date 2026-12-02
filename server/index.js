const express = require("express");
const cors = require("cors");
const { pool, explainConnectionError } = require("./db"); // db.js tự nạp server/.env
const datBanRouter = require("./routes/datBan");
const { router: traCuuRouter } = require("./routes/traCuu");

const app = express();

// Middleware dùng chung
app.use(cors()); // Cho phép Frontend (từ cổng Live Server / Netlify) gọi sang
app.use(express.json()); // Tự động đọc dữ liệu JSON từ req.body của các request POST/PATCH

// Route kiểm tra server còn sống hay không
app.get("/", (req, res) => {
  res.json({
    status: "OK",
    message: "Backend Fiabesco Palace đang hoạt động!",
  });
});

// Gắn toàn bộ nhánh Đặt bàn vào tiền tố /api/dat-ban
// -> /bang-gia, /suat, /ban-trong, và POST / sẽ tự nối sau /api/dat-ban
app.use("/api/dat-ban", datBanRouter);
app.use("/api/tra-cuu", traCuuRouter);

const PORT = process.env.PORT || 8000;

const server = app.listen(PORT, async () => {
  console.log(`🚀 Server đang chạy tại http://localhost:${PORT}`);
  if (String(PORT) !== "8000") {
    console.warn(
      "⚠️ Frontend đang gọi cứng http://localhost:8000 (client/js/data/dat_ban.js, tra_cuu.js). " +
        "Hãy để PORT=8000 hoặc sửa 2 file đó cho khớp.",
    );
  }
  try {
    await pool.query("SELECT 1");
    console.log("✅ Kết nối Supabase PostgreSQL thành công!");
  } catch (err) {
    console.error("❌ Kết nối Supabase THẤT BẠI:", err.message);
    console.error("   👉 " + explainConnectionError(err));
  }
});

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(
      `❌ Cổng ${PORT} đang bị chương trình khác chiếm. Tắt chương trình đó (hoặc terminal server cũ) rồi chạy lại.`,
    );
  } else {
    console.error("❌ Không khởi động được server:", err.message);
  }
  process.exit(1);
});
