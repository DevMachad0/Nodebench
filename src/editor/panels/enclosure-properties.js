function layoutMessage(text) {
  hint(text);
}
function updatePhysicalDimensions(node, dimensions) {
  const before = structuredClone(node),
    kind = mechanicalKind(node);
  remember();
  if (kind) node.layout = dimensions;
  else node.physicalSize = dimensions;
  const box = enclosureFor(node);
  const children = project.nodes.filter((n) => n.parentId === node.id);
  if (
    !validLayoutNode(node) ||
    (box && !fitWithinEnclosure(node, box, false)) ||
    (kind === "enclosure" &&
      children.some((n) => !fitWithinEnclosure(n, node, false))) ||
    (kind === "rail" &&
      project.nodes.some(
        (n) => n.railId === node.id && !railSupportsPart(n, node),
      ))
  ) {
    Object.keys(node).forEach((k) => delete node[k]);
    Object.assign(node, before);
    past.pop();
    layoutMessage(
      "As medidas não comportam a montagem atual. Aumente a caixa ou reposicione as peças.",
    );
    render();
    return;
  }
  if (node.railId) snapToRail(node, node.railId);
  save();
}
function addEnclosureAccessory(box, key) {
  if (project.nodes.length >= 150) return;
  remember();
  let i = 1;
  const prefix = models[key].prefix;
  while (project.nodes.some((n) => n.id === prefix + i)) i++;
  const r = enclosureInterior(box),
    d = parts[key].layoutDefaults,
    kind = parts[key].kind;
  const node = {
    id: prefix + i,
    key,
    parentId: box.id,
    x: r.x + 12,
    y: r.y + (kind === 'rail' ? r.height / 2 - d.height : 12),
    layout: { ...d, width: Math.max(20, r.width / layoutPixelsPerMm - 12) },
  };
  project.nodes.push(node);
  if (
    !(kind === 'duct'
      ? findEnclosurePosition(node, box)
      : fitWithinEnclosure(node, box))
  ) {
    project.nodes.pop();
    past.pop();
    hint(
      "A caixa não comporta este acessório. Confira largura, altura e profundidade.",
    );
    return;
  }
  picked = new Set([node.id]);
  save();
}
function arrangeEnclosure(box, includeLoose = false) {
  remember();
  const candidates = project.nodes.filter(
    (n) =>
      n.id !== box.id &&
      !mechanicalKind(n) &&
      (includeLoose ? !n.parentId : n.parentId === box.id),
  );
  const original = new Map(candidates.map((n) => [n.id, structuredClone(n)]));
  if (!includeLoose)
    for (const n of candidates) {
      delete n.parentId;
      delete n.railId;
    }
  let fitted = 0;
  for (const node of candidates) {
    if (assignEnclosure(node, box, true)) {
      fitted++;
      snapToRail(node);
    } else Object.assign(node, original.get(node.id));
  }
  save();
  hint(
    fitted +
      " de " +
      candidates.length +
      " peças organizadas em tamanho físico. " +
      (fitted < candidates.length ? "As demais mantiveram a posição." : ""),
  );
}
function renderEnclosureProperties() {
  const panel = $("enclosurePanel"),
    nodes = selectedNodes().filter(n => !parts[n.key].annotation);
  panel.replaceChildren();
  panel.hidden = !nodes.length;
  if (!nodes.length) return;
  const title = document.createElement("h3");
  title.textContent = "Montagem e medidas";
  panel.append(title);
  const single = nodes.length === 1 ? nodes[0] : null,
    kind = single && mechanicalKind(single);
  if (single) {
    const d = physicalDimensions(single);
    if (d.width && d.height) {
      const summary = document.createElement("p");
      summary.className = "layoutHint";
      summary.textContent =
        (single.physicalSize
          ? "Medida personalizada · "
          : d.approximate
            ? "Medida estimada · "
            : "Medida de referência · ") +
        d.width +
        " × " +
        d.height +
        (d.depth ? " × " + d.depth : "") +
        " mm";
      panel.append(summary);
      if (d.note) {
        const note = document.createElement("p");
        note.className = "layoutHint";
        note.textContent = d.note;
        panel.append(note);
      }
      if (d.depthApproximate) {
        const note = document.createElement("p");
        note.className = "layoutHint";
        note.textContent =
          "Profundidade estimada. Confira conectores, espaçadores e acessórios.";
        panel.append(note);
      }
      if (d.sources?.length) {
        const link = document.createElement("a");
        link.className = "layoutHint";
        link.textContent = "Referência das medidas ↗";
        link.href = d.sources[0].url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        panel.append(link);
      }
      const form = document.createElement("form");
      form.id = "physicalDimensions";
      form.className = "dimensionGrid";
      for (const [key, label] of [
        [
          "width",
          kind === "rail" || kind === "duct" ? "Comprimento" : "Largura",
        ],
        ["height", kind === "rail" ? "Perfil" : "Altura"],
        ["depth", "Profundidade"],
      ]) {
        const field = document.createElement("label"),
          input = document.createElement("input");
        field.textContent = label + " (mm)";
        input.type = "number";
        input.step = "any";
        input.min = kind === "enclosure" && key !== "depth" ? 60 :
          key === 'width' && (kind === 'rail' || kind === 'duct') ? 20 : 0.1;
        input.max = 2000;
        input.name = key;
        input.value = d[key] || 10;
        input.required = true;
        input.disabled = kind === "rail" && key === "height";
        field.append(input);
        form.append(field);
      }
      const apply = document.createElement("button");
      apply.textContent = "Aplicar medidas";
      apply.className = "layoutAction";
      form.append(apply);
      form.onsubmit = (e) => {
        e.preventDefault();
        const next = {};
        for (const key of ["width", "height", "depth"])
          next[key] = Number(form.elements.namedItem(key).value);
        updatePhysicalDimensions(single, next);
      };
      panel.append(form);
    }
    if (kind === 'rail' || kind === 'duct') {
      const note = document.createElement('p');
      note.className = 'layoutHint';
      note.textContent = 'Comprimento de corte personalizado: digite a medida em milímetros ou arraste a alça na ponta da peça. A seção do perfil é independente do comprimento.';
      panel.append(note);
      if (enclosureFor(single)) {
        const fit = document.createElement('button');
        fit.className = 'layoutAction';
        fit.textContent = 'Ajustar comprimento à caixa';
        fit.onclick = () => fitMechanicalLength(single);
        panel.append(fit);
      }
    }
    if (kind === "enclosure") {
      const inner = parts[single.key].interiorFor(layoutDimensions(single));
      const note = document.createElement("p");
      note.className = "layoutHint";
      note.textContent =
        "Área útil: " +
        inner.width +
        " × " +
        inner.height +
        " mm. Escala física comum. Peças mais profundas que a caixa não entram. Reserve folgas para fixação, tampa, ventilação e cabos na montagem física.";
      panel.append(note);
      for (const [label, action] of [
        [
          "Adicionar trilho DIN",
          () => addEnclosureAccessory(single, "rail-din"),
        ],
        [
          "Adicionar canaleta",
          () => addEnclosureAccessory(single, "wiring-duct"),
        ],
        ["Organizar peças da caixa", () => arrangeEnclosure(single)],
        ["Trazer componentes soltos", () => arrangeEnclosure(single, true)],
      ]) {
        const button = document.createElement("button");
        button.className = "layoutAction";
        button.textContent = label;
        button.onclick = action;
        panel.append(button);
      }
      return;
    }
  }
  const boxes = project.nodes.filter(
    (n) => mechanicalKind(n) === "enclosure" && !n.hidden,
  );
  const field = document.createElement("label");
  field.textContent = "Caixa de montagem";
  const select = document.createElement("select");
  select.id = "enclosureParent";
  const addOption = (value, text) => {
    const opt = document.createElement("option");
    opt.value = value;
    opt.textContent = text;
    select.append(opt);
  };
  addOption("", "Solto na bancada");
  for (const box of boxes)
    addOption(box.id, displayName(box) + " · " + models[box.key].name);
  if (single) select.value = single.parentId || "";
  field.append(select);
  panel.append(field);
  const assign = document.createElement("button");
  assign.textContent = "Aplicar à seleção";
  assign.className = "layoutAction";
  assign.onclick = () => {
    const box = project.nodes.find((n) => n.id === select.value);
    remember();
    let failures = 0;
    for (const n of nodes) {
      if (mechanicalKind(n) === "enclosure") continue;
      if (!box) detachEnclosure(n);
      else if (n.parentId !== box.id && !assignEnclosure(n, box, true))
        failures++;
      else snapToRail(n);
    }
    save();
    if (failures)
      hint(failures + " peça(s) não couberam no espaço livre da caixa.");
  };
  panel.append(assign);
  if (single && componentDimensions[single.key]?.dinMount) {
    const label = document.createElement("label");
    label.textContent = "Fixação em trilho DIN";
    const rail = document.createElement("select");
    rail.id = "mountRail";
    const none = document.createElement("option");
    none.value = "";
    none.textContent = "Sem fixação";
    rail.append(none);
    for (const n of project.nodes.filter(
      (n) =>
        mechanicalKind(n) === "rail" &&
        n.parentId === single.parentId &&
        !n.hidden,
    )) {
      const opt = document.createElement("option");
      opt.value = n.id;
      opt.textContent = displayName(n);
      rail.append(opt);
    }
    rail.value = single.railId || "";
    rail.onchange = () => {
      remember();
      if (!rail.value) delete single.railId;
      else if (!snapToRail(single, rail.value))
        hint(
          "Não há espaço livre nesse trilho para encaixar a peça dentro da caixa.",
        );
      save();
    };
    label.append(rail);
    panel.append(label);
  }
  const help = document.createElement("p");
  help.className = "layoutHint";
  help.textContent = single?.parentId
    ? "Tamanho físico bloqueado na caixa. Arraste para fora para voltar à escala livre. Disjuntores e equipamentos DIN encaixam ao se aproximar do trilho."
    : "Dentro de uma caixa, a peça usa suas medidas em milímetros. Ajuste medidas estimadas conforme o equipamento físico.";
  panel.append(help);
}
