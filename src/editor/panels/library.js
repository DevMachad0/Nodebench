function catalog() {
  const normalized = (text) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase();
  const list = $("catalog"),
    query = normalized($("search").value.trim());
  list.replaceChildren();
  let total = 0;
  for (const cat of new Set(Object.values(models).map((m) => m.category))) {
    const entries = Object.entries(models).filter(
      ([k, m]) =>
        !m.legacy &&
        !m.internal &&
        m.category === cat &&
        normalized([m.name, m.detail, m.category, ...(m.keywords || [])].join(" "))
          .includes(query),
    );
    if (!entries.length) continue;
    total += entries.length;
    const group = document.createElement("section");
    group.className = "group";
    group.innerHTML =
      "<h3>" +
      cat.toUpperCase() +
      "<span>" +
      String(entries.length).padStart(2, "0") +
      '</span></h3><div class="cards"></div>';
    for (const [k, m] of entries) {
      const b = document.createElement("button");
      b.className = "card";
      b.dataset.key = k;
      b.draggable = true;
      b.title = "Adicionar " + m.name;
      b.innerHTML =
        '<div class="cardimg"><img draggable="false" class="' +
        (k === "esp" ? "tall" : "") +
        '" src="' +
        parts[k].image +
        '" alt=""></div><strong>' +
        m.name +
        "</strong><sub>" +
        m.detail +
        "</sub>";
      b.onclick = () => add(k);
      b.ondragstart = (e) => e.dataTransfer.setData("text/plain", k);
      group.lastChild.append(b);
    }
    list.append(group);
  }
  $("total").textContent = String(total).padStart(2, "0");
  if (!total)
    list.innerHTML = '<p class="empty">Nenhum componente encontrado.</p>';
}
