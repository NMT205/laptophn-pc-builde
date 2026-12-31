const { createHash, timingSafeEqual } = require("node:crypto");
const hash = (s) => createHash("sha256").update(s).digest();

module.exports = (req, res, next) => {
  const { ADMIN_USER = "admin", ADMIN_PASS } = process.env;
  if (!ADMIN_PASS) return res.status(503).render("error", { message: "Đặt ADMIN_PASS trong file .env để dùng trang quản trị." });
  const given = Buffer.from((req.headers.authorization || "").split(" ")[1] || "", "base64").toString();
  if (!timingSafeEqual(hash(given), hash(`${ADMIN_USER}:${ADMIN_PASS}`)))
    return res.set("WWW-Authenticate", 'Basic realm="admin", charset="UTF-8"').status(401).send("Cần đăng nhập.");
  // Chặn form gửi từ trang khác (CSRF)
  const origin = req.headers.origin;
  if (req.method === "POST" && origin && new URL(origin).host !== req.headers.host) return res.sendStatus(403);
  next();
};
