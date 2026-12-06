import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

const app = express();
const PORT = 3000;

// Set up directory for persisting shared photos across container recycles
const SHARE_DIR = path.join("/tmp", "photobooth-shares");
if (!fs.existsSync(SHARE_DIR)) {
  try {
    fs.mkdirSync(SHARE_DIR, { recursive: true });
  } catch (err) {
    console.error("Failed to create share directory:", err);
  }
}

// In-memory cache for fast access
const sharedCache = new Map<string, { image: string; createdAt: number }>();

/**
 * Tác vụ định kỳ mỗi giờ dùng để dọn dẹp các ảnh chia sẻ quá 24 giờ trong bộ nhớ và trên ổ đĩa.
 * Created by: ntan - 06/12/2026
 */
setInterval(() => {
  const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
  for (const [id, value] of sharedCache.entries()) {
    if (value.createdAt < oneDayAgo) {
      sharedCache.delete(id);
      // Also try to delete from disk
      try {
        const filePath = path.join(SHARE_DIR, `${id}.txt`);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      } catch (e) {
        // Ignore
      }
    }
  }
}, 60 * 60 * 1000);

// Use a larger body size limit because base64 photos can be large
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ limit: "15mb", extended: true }));

/**
 * API POST /api/share: Lưu bức ảnh base64 vào cache và ổ đĩa tạm, trả về mã ID chia sẻ 8 ký tự.
 * @param req Yêu cầu HTTP chứa trường image dạng chuỗi
 * @param res Phản hồi HTTP trả về JSON chứa mã id
 * Created by: ntan - 06/12/2026
 */
app.post("/api/share", (req, res) => {
  const { image } = req.body;
  if (!image || typeof image !== "string") {
    return res.status(400).json({ error: "Missing image data" });
  }

  // Generate a short 8-character unique alphanumeric ID
  const id = Math.random().toString(36).substring(2, 10);
  const now = Date.now();

  // Save to memory
  sharedCache.set(id, { image, createdAt: now });

  // Save to disk
  try {
    const filePath = path.join(SHARE_DIR, `${id}.txt`);
    fs.writeFileSync(filePath, image, "utf8");
  } catch (err) {
    console.error("Failed to write share to disk:", err);
  }

  return res.json({ id });
});

/**
 * API GET /api/share/:id: Truy xuất ảnh chia sẻ từ bộ nhớ đệm hoặc đọc lại từ ổ đĩa theo mã ID.
 * @param req Yêu cầu HTTP chứa tham số id trên URL
 * @param res Phản hồi HTTP trả về dữ liệu ảnh hoặc lỗi 404 nếu hết hạn
 * Created by: ntan - 06/12/2026
 */
app.get("/api/share/:id", (req, res) => {
  const { id } = req.params;

  // Try memory first
  const cached = sharedCache.get(id);
  if (cached) {
    return res.json({ image: cached.image });
  }

  // Try disk
  try {
    const filePath = path.join(SHARE_DIR, `${id}.txt`);
    if (fs.existsSync(filePath)) {
      const image = fs.readFileSync(filePath, "utf8");
      // Populate memory cache for future requests
      sharedCache.set(id, { image, createdAt: Date.now() });
      return res.json({ image });
    }
  } catch (err) {
    console.error("Failed to read share from disk:", err);
  }

  return res.status(404).json({ error: "Photo not found or expired" });
});

/**
 * Khởi tạo máy chủ Express tích hợp Vite dev middleware (khi phát triển) hoặc phục vụ tệp tĩnh dist (khi production).
 * Created by: ntan - 06/12/2026
 */
async function startServer() {
  // Vite dev mode vs production mode static serving
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));

    /**
     * Điều hướng SPA fallback: trả về index.html cho mọi đường dẫn giao diện không thuộc /api/*.
     * @param req Yêu cầu HTTP
     * @param res Phản hồi HTTP gửi tệp index.html
     * @param next Hàm chuyển tiếp middleware nếu là route API
     * Created by: ntan - 06/12/2026
     */
    app.get("*", (req, res, next) => {
      if (req.path.startsWith("/api/")) {
        return next();
      }
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Photo Booth Backend] Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
