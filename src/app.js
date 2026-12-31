const path = require("node:path");
const express = require("express");
const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.locals.vnd = (n) => new Intl.NumberFormat("vi-VN").format(n) + " đ";
app.locals.categories = require("./config/categories");

app.use(express.static(path.join(__dirname, "../public")));
app.use(express.urlencoded({ extended: false }));
app.use(express.json({ limit: "20kb" }));
app.use("/", require("./routes/index"));
app.use("/api", require("./routes/api"));
app.use("/admin", require("./routes/admin"));

app.use((req, res) => res.status(404).render("error", { message: "Không tìm thấy trang." }));
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || 500;
  const message = status < 500 ? "Yêu cầu không hợp lệ." : "Có lỗi máy chủ, vui lòng thử lại.";
  if (req.originalUrl.startsWith("/api")) return res.status(status).json({ error: message });
  res.status(status).render("error", { message });
});
module.exports = app;
