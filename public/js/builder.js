const { categories, components } = JSON.parse(document.getElementById("data").textContent);
const $ = (id) => document.getElementById(id);
const money = new Intl.NumberFormat("vi-VN");
const vnd = (n) => money.format(n) + " đ";
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const ICONS = {
  cpu: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
  main: '<rect x="3" y="3" width="18" height="18" rx="2"/><rect x="7" y="7" width="6" height="6"/><path d="M16 7v10M7 17h6"/>',
  ram: '<path d="M3 7h18v9H3zM7 10v3M11 10v3M15 10v3M6 16v3M18 16v3"/>',
  vga: '<path d="M2 4v16M2 7h20v10H2"/><circle cx="9" cy="12" r="3"/><circle cx="17" cy="12" r="2"/>',
  ssd: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 17h8M8 7h8"/>',
  psu: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M13 8l-4 5h6l-4 4"/>',
  cooler: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M12 10V4M14 13l5 3M10 13l-5 3"/>',
  case: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M9 6h6M9 9h6"/><circle cx="12" cy="17" r="1.5"/>',
  monitor: '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
};
const icon = (k) => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">${ICONS[k]}</svg>`;

let build = {};
let current;
let undo = null;
let version = 0;

// Cấu hình lưu trên URL (?c=1,5,9) và localStorage
function load() {
  let saved = new URLSearchParams(location.search).get("c");
  try { saved ??= localStorage.getItem("pc"); } catch {}
  for (const id of (saved || "").split(",").map(Number)) {
    const part = components.find((p) => p.id === id);
    if (part) build[part.category] = part;
  }
}
const ids = () => Object.values(build).map((p) => p.id);
const total = () => Object.values(build).reduce((s, p) => s + p.price, 0);

async function api(path, body) {
  const res = await fetch("/api/" + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

async function render() {
  const mine = ++version;
  $("slots").innerHTML = Object.entries(categories).map(([k, label]) => {
    const p = build[k];
    return `<li class="slot${p ? " filled" : ""}">${icon(k)}
      <div class="info"><b>${p ? esc(p.name) : label}</b><small>${p ? `${label}, ${esc(p.brand)}` : "Chưa chọn"}</small></div>
      ${p ? `<span class="price">${vnd(p.price)}</span>` : ""}
      <div class="buttons">${p
        ? `<button class="btn" data-pick="${k}" aria-label="Đổi ${label}">Đổi</button><button class="btn" data-del="${k}" aria-label="Xóa ${label}">Xóa</button>`
        : `<button class="btn primary" data-pick="${k}" aria-label="Chọn ${label}">Chọn</button>`}</div></li>`;
  }).join("");

  const n = ids().length;
  const all = Object.keys(categories).length;
  $("total").textContent = vnd(total());
  $("count").textContent = `Đã chọn ${n}/${all} linh kiện`;
  $("meter").style.transform = `scaleX(${n / all})`;
  $("result").innerHTML = "";
  for (const id of ["rate", "share", "csv", "print"]) $(id).disabled = !n;
  history.replaceState(null, "", n ? "?c=" + ids().join(",") : location.pathname);
  try { localStorage.setItem("pc", ids().join(",")); } catch {}

  if (!n) { $("check").innerHTML = ""; $("power").textContent = ""; return; }
  try {
    const { errors, watts } = await api("check", { ids: ids() });
    if (mine !== version) return;
    $("power").textContent = `Nguồn khuyến nghị: từ ${watts}W`;
    $("check").innerHTML = errors.length
      ? `<ul class="bad">${errors.map((e) => `<li>${esc(e)}</li>`).join("")}</ul>`
      : '<p class="ok">Chưa phát hiện lỗi tương thích.</p>';
  } catch {
    $("check").innerHTML = '<p class="bad">Không kiểm tra được. Hãy tải lại trang.</p>';
  }
}

function showItems() {
  const q = $("q").value.trim().toLowerCase();
  const brand = $("brand").value;
  const list = components
    .filter((p) => p.category === current && (!brand || p.brand === brand)
      && `${p.brand} ${p.name} ${Object.values(p.specs).join(" ")}`.toLowerCase().includes(q))
    .sort((a, b) => b.promo - a.promo || (a.price - b.price) * $("sort").value);
  $("items").innerHTML = list.map((p) => `<li class="item">${icon(current)}
    <div class="info"><b>${esc(p.name)}</b><small>${esc([p.brand, ...Object.entries(p.specs).filter(([k]) => k !== "tier").map(([k, v]) => k === "watt" || k === "power" ? v + "W" : k === "gb" ? v + "GB" : v)].join(", "))}</small>${p.promo ? '<div class="hot">Khuyến mãi</div>' : ""}</div>
    <span class="price">${vnd(p.price)}</span>
    <div class="buttons"><button class="btn primary" data-add="${p.id}" aria-label="Thêm ${esc(p.name)}">Thêm</button></div></li>`).join("")
    || "<li>Không có linh kiện phù hợp. Thử bỏ bớt bộ lọc.</li>";
}

document.addEventListener("click", (e) => {
  const { pick, del, add } = e.target.closest("button")?.dataset || {};
  if (pick) {
    current = pick;
    $("pickerTitle").textContent = "Chọn " + categories[pick];
    $("q").value = "";
    const brands = [...new Set(components.filter((p) => p.category === pick).map((p) => p.brand))];
    $("brand").innerHTML = '<option value="">Tất cả hãng</option>' + brands.map((b) => `<option>${esc(b)}</option>`).join("");
    showItems();
    $("picker").showModal();
  }
  if (del) { delete build[del]; render(); }
  if (add) { const p = components.find((x) => x.id === Number(add)); build[p.category] = p; $("picker").close(); render(); }
});
for (const id of ["q", "brand", "sort"]) $(id).addEventListener("input", showItems);
$("close").onclick = () => $("picker").close();

// Làm mới có thể hoàn tác
$("reset").onclick = () => {
  if (undo) { build = undo; undo = null; }
  else if (ids().length) { undo = build; build = {}; }
  $("reset").textContent = undo ? "Hoàn tác" : "Làm mới";
  render();
};
$("slots").addEventListener("click", () => { undo = null; $("reset").textContent = "Làm mới"; });
$("items").addEventListener("click", () => { undo = null; $("reset").textContent = "Làm mới"; });

$("rate").onclick = async () => {
  const mine = version;
  $("rate").disabled = true;
  $("result").textContent = "Đang đánh giá…";
  try {
    const r = await api("rate", { ids: ids() });
    if (mine === version) $("result").innerHTML = `<p class="score">${r.score}/10 điểm</p><ul>${r.tips.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>${r.ai ? `<p>${esc(r.ai)}</p>` : ""}`;
  } catch {
    $("result").textContent = "Không đánh giá được. Hãy thử lại.";
  }
  $("rate").disabled = !ids().length;
};

$("share").onclick = async () => {
  try { await navigator.clipboard.writeText(location.href); $("result").textContent = "Đã sao chép liên kết cấu hình."; }
  catch { $("result").textContent = "Hãy sao chép địa chỉ trên thanh trình duyệt."; }
};
$("print").onclick = () => print();
$("csv").onclick = () => {
  const cell = (v) => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
  const rows = [["Loại", "Tên", "Giá"], ...Object.values(build).map((p) => [categories[p.category], p.name, p.price]), ["Tổng", "", total()]];
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["\ufeff" + rows.map((r) => r.map(cell).join(",")).join("\n")], { type: "text/csv" }));
  a.download = "cau-hinh-pc.csv";
  a.click();
  URL.revokeObjectURL(a.href);
};

$("quote").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target;
  const button = form.querySelector("button");
  button.disabled = true;
  $("sent").textContent = "Đang gửi…";
  try {
    const r = await api("quotes", { customer: form.customer.value, phone: form.phone.value, ids: ids() });
    $("sent").className = "ok";
    $("sent").textContent = r.message;
    form.reset();
  } catch (err) {
    $("sent").className = "bad";
    $("sent").textContent = err.message;
  }
  button.disabled = false;
});

load();
render();
