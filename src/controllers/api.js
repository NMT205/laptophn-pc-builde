const Component = require("../models/component");
const Quote = require("../models/quote");
const { check, watts } = require("../services/compatibility");
const rating = require("../services/rating");
const advisor = require("../services/advisor");
const llm = require("../services/llm");

// Luôn đọc linh kiện và giá từ DB, không tin dữ liệu từ trình duyệt
function toBuild(ids) {
  const build = {};
  for (const id of Array.isArray(ids) ? ids.slice(0, 20) : []) {
    const c = Number.isInteger(id) && Component.find(id);
    if (c) build[c.category] = c;
  }
  return build;
}

exports.check = (req, res) => {
  const build = toBuild(req.body?.ids);
  res.json({ errors: check(build), watts: watts(build) });
};

exports.rate = async (req, res) => {
  const build = toBuild(req.body?.ids);
  if (!Object.keys(build).length) return res.status(400).json({ error: "Hãy chọn linh kiện trước." });
  res.json({ ...rating.score(build), ai: await rating.aiComment(build) });
};

exports.quote = (req, res) => {
  const customer = String(req.body?.customer || "").trim().slice(0, 80);
  const phone = String(req.body?.phone || "").trim();
  const parts = Object.values(toBuild(req.body?.ids));
  if (!customer || !/^0\d{9}$/.test(phone)) return res.status(400).json({ error: "Nhập họ tên và số điện thoại 10 chữ số." });
  if (!parts.length) return res.status(400).json({ error: "Hãy chọn linh kiện trước." });
  Quote.create({ customer, phone, items: parts.map((p) => p.name), total: parts.reduce((s, p) => s + p.price, 0) });
  res.status(201).json({ message: "Đã gửi yêu cầu. Cửa hàng sẽ liên hệ lại." });
};

exports.game = async (req, res) => {
  const game = String(req.body?.game || "").trim().slice(0, 80);
  if (!game) return res.status(400).json({ error: "Nhập tên game." });
  if (!llm.configured())
    return res.status(503).json({ error: "Chưa cấu hình GROQ_API_KEY và GROQ_MODEL trong .env." });
  try {
    res.json(await advisor.suggest(game));
  } catch (e) {
    console.error(e.message);
    res.status(502).json({ error: "AI chưa trả lời được. Hãy thử lại sau." });
  }
};
