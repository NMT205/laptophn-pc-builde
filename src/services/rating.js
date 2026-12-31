const categories = require("../config/categories");
const { check } = require("./compatibility");
const llm = require("./llm");

// Chấm điểm theo luật, chạy được không cần API key
function score(b) {
  const tips = check(b);
  let points = 10 - tips.length * 3;
  const missing = ["cpu", "main", "ram", "ssd", "psu", "case"].filter((k) => !b[k]);
  if (missing.length) {
    points -= missing.length;
    tips.push("Còn thiếu: " + missing.map((k) => categories[k]).join(", ") + ".");
  }
  if (b.cpu && b.vga) {
    const gap = b.cpu.specs.tier - b.vga.specs.tier;
    if (Math.abs(gap) > 1) {
      points -= 2;
      tips.push(gap < 0 ? "CPU yếu hơn card đồ họa, dễ nghẽn cổ chai. Nên nâng CPU." : "Card đồ họa yếu hơn CPU. Nên nâng card đồ họa.");
    }
  }
  if (b.ram && b.ram.specs.gb < 16) { points -= 1; tips.push("Nên dùng RAM từ 16GB."); }
  if (b.ssd && b.ssd.specs.gb < 1000) tips.push("Cài nhiều game thì nên chọn SSD 1TB.");
  return { score: Math.max(points, 0), tips: tips.length ? tips : ["Cấu hình cân đối."] };
}

// Nhận xét AI: chỉ chạy khi có GROQ_API_KEY và GROQ_MODEL
async function aiComment(b) {
  if (!llm.configured()) return null;
  const list = Object.entries(b).map(([k, p]) => `${categories[k]}: ${p.brand} ${p.name}`).join("\n");
  try {
    return await llm.chat([{ role: "user", content: `Nhận xét ngắn (tối đa 80 từ, tiếng Việt) về cấu hình PC, chỉ ra nghẽn cổ chai và gợi ý nâng cấp:\n${list}` }]);
  } catch (e) {
    console.error(e.message);
    return null;
  }
}
module.exports = { score, aiComment };
