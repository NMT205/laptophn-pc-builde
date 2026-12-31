// Gợi ý cấu hình theo game (dùng $, esc, vnd từ builder.js)
$("gameForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const button = e.target.querySelector("button");
  const out = $("gameResult");
  button.disabled = true;
  out.textContent = "Đang tìm cấu hình…";
  try {
    const r = await api("game", { game: e.target.game.value });
    out.innerHTML = r.found
      ? `<p><b>${esc(r.game)}</b>: ${esc(r.requirements)}</p>
        <div class="options">${r.options.map((o) => `<article class="option">
          <h3>${esc(o.label)}</h3>
          <p class="price">${vnd(o.total)}</p>
          <ul>${o.parts.map((p) => `<li>${esc(p.category)}: ${esc(p.name)}</li>`).join("")}</ul>
          <p class="muted">${esc(o.note)}</p>
          ${o.errors.length ? `<p class="bad">${esc(o.errors.join(" "))}</p>` : ""}
          ${o.ids.length ? `<a class="btn primary" href="/?c=${o.ids.join(",")}">Dùng cấu hình này</a>` : ""}
        </article>`).join("")}</div>
        <p class="muted">Gợi ý do AI đưa ra, hãy đối chiếu yêu cầu chính thức của game.</p>`
      : "<p>Không nhận ra game này. Hãy nhập đúng tên đầy đủ.</p>";
  } catch (err) {
    out.innerHTML = `<p class="bad">${esc(err.message)}</p>`;
  }
  button.disabled = false;
});
