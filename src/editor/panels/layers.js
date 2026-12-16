function showLayers(open) {
  if (open && window.innerWidth < 1050)
    document.querySelector("aside").classList.remove("show");
  $("layers").hidden = !open;
  $("toggleLayers").setAttribute("aria-expanded", String(open));
  if (typeof syncPanelLayout === "function") syncPanelLayout();
}
$("toggleLayers").onclick = () => showLayers($("layers").hidden);
$("closeLayers").onclick = () => showLayers(false);
$("showComponentNames").onchange = () => {
  remember();
  project.hideNames = !$("showComponentNames").checked;
  save();
};
$("prevColor").onclick = () =>
  $("swatches").scrollBy({ left: -100, behavior: "smooth" });
$("nextColor").onclick = () =>
  $("swatches").scrollBy({ left: 100, behavior: "smooth" });

function changeFilter(hex) {
  filterColor = hex;
  drawLayers();
  wires();
}
function drawSwatches() {
  const used = [...new Set(project.wires.map((w) => wireColor(w.c)))];
  if (!used.includes(filterColor)) filterColor = null;
  const strip = $("swatches"),
    offset = strip.scrollLeft;
  strip.replaceChildren();
  for (const hex of [null, ...used]) {
    const button = document.createElement("button");
    button.className = "swatch";
    button.setAttribute("aria-pressed", String(filterColor === hex));
    button.title = hex ? "Filtrar fios " + hex : "Todas as cores";
    button.setAttribute("aria-label", button.title);
    if (hex) button.style.setProperty("--swatch", hex);
    else button.textContent = "Todas";
    button.onclick = () => changeFilter(hex === filterColor ? null : hex);
    strip.append(button);
  }
  strip.scrollLeft = offset;
}
function layerRow(item, index, isWire) {
  const row = document.createElement("div"),
    select = document.createElement("button"),
    eye = document.createElement("button");
  const active = isWire
    ? selectedWireIndices().has(index)
    : picked instanceof Set && picked.has(item.id);
  row.className =
    "layerRow" + (active ? " current" : "") + (item.hidden ? " off" : "");
  if (!isWire && item.parentId) {
    row.classList.add("nested");
    row.title =
      "Dentro de " +
      nameForId(item.parentId) +
      (item.railId ? " · Trilho " + nameForId(item.railId) : "");
  }
  select.className = "layerSelect";
  select.setAttribute("aria-pressed", String(active));
  if (isWire) {
    const chip = document.createElement("i");
    chip.style.background = wireColor(item.c);
    select.append(
      chip,
      document.createTextNode(
        "Fio " +
          (index + 1) +
          " · " +
          nameForId(item.a) +
          " → " +
          nameForId(item.b),
      ),
    );
  } else {
    const img = document.createElement("img");
    img.src = componentImage(item);
    img.alt = "";
    select.append(
      img,
      document.createTextNode(
        displayName(item) +
          " · " +
          models[item.key].name +
          (componentValueText(item) ? " · " + componentValueText(item) : ""),
      ),
    );
  }
  select.onclick = (e) => {
    if (isWire) selectWire(index, e.shiftKey);
    else if (e.shiftKey && picked instanceof Set) {
      if (picked.has(item.id)) picked.delete(item.id);
      else picked.add(item.id);
    } else picked = new Set([item.id]);
    pending = null;
    render();
  };
  eye.className = "eye";
  eye.title =
    (item.hidden ? "Mostrar " : "Ocultar ") +
    (isWire ? "fio " + (index + 1) : displayName(item));
  eye.setAttribute("aria-label", eye.title);
  const icon = document.createElement("img");
  icon.src = item.hidden ? "assets/icons/eye-off.svg" : "assets/icons/eye.svg";
  icon.alt = "";
  icon.className = "icon";
  eye.append(icon);
  eye.onclick = () => {
    remember();
    item.hidden = !item.hidden;
    pending = null;
    save();
  };
  row.append(select);
  if (!isWire && !parts[item.key].annotation) {
    const names = document.createElement("button");
    names.className = "eye labelVisibility";
    names.textContent = "Aa";
    names.title = (item.hideName ? "Mostrar nome de " : "Ocultar nome de ") + displayName(item);
    names.setAttribute("aria-label", names.title);
    names.setAttribute("aria-pressed", String(!item.hideName));
    names.disabled = !!project.hideNames;
    names.onclick = () => {
      remember();
      item.hideName = !item.hideName;
      save();
    };
    row.append(names);
  }
  row.append(eye);
  return row;
}
function drawLayers() {
  $("showComponentNames").checked = !project.hideNames;
  drawSwatches();
  const list = $("layerList"),
    offset = list.scrollTop;
  list.replaceChildren();
  for (const group of ['Fios', 'Componentes', 'Etiquetas']) {
    const isWire = group === 'Fios';
    const items = isWire ? project.wires : project.nodes;
    let rows = items
      .map((item, index) => ({ item, index }))
      .reverse()
      .filter(
        ({ item }) =>
          isWire ? !filterColor || wireColor(item.c) === filterColor
            : !!parts[item.key].annotation === (group === 'Etiquetas'),
      );
    if (!isWire) {
      const ordered = [];
      for (const entry of rows.filter(({ item }) => !item.parentId || !rows.some(row => row.item.id === item.parentId))) {
        ordered.push(entry);
        ordered.push(
          ...rows.filter(({ item }) => item.parentId === entry.item.id),
        );
      }
      rows = ordered;
    }
    const title = document.createElement("h3");
    title.textContent = group + " · " + rows.length;
    list.append(title);
    for (const { item, index } of rows)
      list.append(layerRow(item, index, isWire));
  }
  list.scrollTop = offset;
}
function layerStack() {
  const wire = picked?.wire !== undefined;
  return {
    items: wire ? project.wires : project.nodes,
    selected: new Set(
      wire
        ? [...selectedWireIndices()].map((i) => project.wires[i])
        : selectedNodes(),
    ),
  };
}
function canShift(step) {
  const { items, selected } = layerStack();
  return items.some(
    (item, i) =>
      selected.has(item) && items[i + step] && !selected.has(items[i + step]),
  );
}
function shiftLayer(step) {
  if (!canShift(step)) return;
  const { items, selected } = layerStack();
  remember();
  for (
    let i = step > 0 ? items.length - 2 : 1;
    i >= 0 && i < items.length;
    i -= step
  ) {
    if (
      selected.has(items[i]) &&
      items[i + step] &&
      !selected.has(items[i + step])
    ) {
      [items[i], items[i + step]] = [items[i + step], items[i]];
    }
  }
  if (picked?.wire !== undefined)
    picked = {
      wire: items.indexOf([...selected][0]),
      wires: new Set([...selected].map((item) => items.indexOf(item))),
    };
  save();
}
$("raise").onclick = () => shiftLayer(1);
$("lower").onclick = () => shiftLayer(-1);
