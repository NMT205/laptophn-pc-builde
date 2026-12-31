const Component = require("../models/component");
const Quote = require("../models/quote");
const categories = require("../config/categories");

const NUMERIC = ["watt", "tier", "gb", "power"];
const SPECS = ["socket", "ramType", "form", "fits", ...NUMERIC];
const REQUIRED = { cpu: ["socket", "watt", "tier"], main: ["socket", "ramType", "form"], ram: ["ramType", "gb"], vga: ["watt", "tier"], ssd: ["gb"], psu: ["power"], case: ["fits"] };

function parse(body) {
  const category = String(body.category);
  const specs = {};
  for (const k of SPECS) {
    const v = String(body[k] || "").trim();
    if (v) specs[k] = NUMERIC.includes(k) ? Number(v) : v;
  }
  const data = { category, brand: String(body.brand || "").trim(), name: String(body.name || "").trim(), price: Number(body.price), specs, promo: body.promo === "on" };
  const missing = (REQUIRED[category] || []).filter((k) => !specs[k]);
  let error = "";
  if (!Object.hasOwn(categories, category) || !data.brand || !data.name || !(Number.isInteger(data.price) && data.price > 0))
    error = "Nhập đủ loại, hãng, tên và giá lớn hơn 0.";
  else if (missing.length) error = "Thiếu thông số: " + missing.join(", ");
  return { data, error };
}
const form = (res, item, error = "", status = 200) => res.status(status).render("admin/form", { item, error, specKeys: SPECS });

exports.index = (req, res) => res.render("admin/index", { components: Component.all(), quotes: Quote.all() });
exports.newForm = (req, res) => form(res, { specs: {} });
exports.editForm = (req, res, next) => {
  const item = Component.find(Number(req.params.id));
  return item ? form(res, item) : next();
};
exports.save = (req, res) => {
  const { data, error } = parse(req.body || {});
  const id = Number(req.params.id);
  if (error) return form(res, { ...data, id }, error, 400);
  if (id) Component.update(id, data);
  else Component.create(data);
  res.redirect("/admin");
};
exports.remove = (req, res) => {
  Component.remove(Number(req.params.id));
  res.redirect("/admin");
};
