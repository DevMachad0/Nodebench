function add(k, x, y) {
  if (!Object.hasOwn(models, k)) return;
  if (project.nodes.length >= 150) {
    hint("Limite de 150 componentes");
    return;
  }
  const target =
    x === undefined
      ? selectedNodes().find((n) => mechanicalKind(n) === "enclosure") ||
        enclosureFor(selectedNodes()[0] || {})
      : null;
  let noSpace = false;
  if (target && ['rail', 'duct'].includes(parts[k].kind)) {
    addEnclosureAccessory(target, k);
    return;
  }
  remember();
  let i = 1;
  const prefix = models[k].prefix;
  while (project.nodes.some((n) => n.id === prefix + i)) i++;
  const n = { key: k, id: prefix + i, x: 0, y: 0 },
    [w, h] = size(n);
  if (parts[k].annotation) n.label = 'Etiqueta';
  n.x = (x ?? cv.clientWidth / 2) / scale - tx / scale - w / 2;
  n.y = (y ?? cv.clientHeight / 2) / scale - ty / scale - h / 2;
  if (x === undefined && y === undefined) placeWithoutOverlap(n);
  project.nodes.push(n);
  if (mechanicalKind(n) !== "enclosure") {
    const [nw, nh] = size(n),
      cx = n.x + nw / 2,
      cy = n.y + nh / 2;
    const box =
      target ||
      project.nodes.find(
        (box) =>
          mechanicalKind(box) === "enclosure" &&
          !box.hidden &&
          rectContains(enclosureInterior(box), {
            x: cx,
            y: cy,
            width: 0,
            height: 0,
          }),
      );
    if (box && ['rail', 'duct'].includes(parts[k].kind)) {
      n.layout = { ...parts[k].layoutDefaults, width: Math.max(20, parts[box.key].interiorFor(layoutDimensions(box)).width - 12) };
    }
    if (box && !assignEnclosure(n, box, true)) noSpace = true;
    if (n.parentId) snapToRail(n);
  }
  picked = new Set([n.id]);
  pending = null;
  mode = "select";
  document.querySelector("aside").classList.remove("show");
  syncPanelLayout();
  save();
  const box = bounds(n);
  if (
    tx + box.x * scale < 30 ||
    ty + box.y * scale < 55 ||
    tx + (box.x + box.width) * scale > cv.clientWidth - 30 ||
    ty + (box.y + box.height) * scale > cv.clientHeight - 90
  )
    fit();
  hint(
    noSpace
      ? "Componente adicionado fora: não há espaço livre na caixa em tamanho físico."
      : models[k].name + " adicionado",
  );
}
function placeWithoutOverlap(node) {
  const startX = node.x,
    startY = node.y;
  const occupied = project.nodes.filter((n) => !n.hidden).map(bounds);
  const [width, height] = size(node),
    gap = 42;
  for (let ring = 0; ring <= project.nodes.length; ring++) {
    for (let offset = -ring; offset <= ring; offset++) {
      for (const direction of [-1, 1]) {
        node.x = startX + offset * (width + gap);
        node.y = startY + direction * ring * (height + gap);
        const box = bounds(node);
        if (
          !occupied.some(
            (b) =>
              box.x < b.x + b.width + gap &&
              box.x + box.width + gap > b.x &&
              box.y < b.y + b.height + gap &&
              box.y + box.height + gap > b.y,
          )
        )
          return;
      }
    }
  }
}
function hint(msg) {
  clearTimeout(timer);
  $("notice").textContent = msg;
  $("notice").style.display = "block";
  timer = setTimeout(() => ($("notice").style.display = "none"), 2600);
}
function setMode(m) {
  mode = m;
  pending = null;
  render();
  if (m === "wire") hint("Arraste de um pino até o outro para conectar");
}
function remove() {
  if (picked === null) return;
  remember();
  if (picked instanceof Set) {
    picked = descendantsOf(picked);
    project.nodes = project.nodes.filter((n) => !picked.has(n.id));
    project.wires = project.wires.filter(
      (w) => !picked.has(w.a) && !picked.has(w.b),
    );
  } else {
    const indices = selectedWireIndices();
    project.wires = project.wires.filter((w, i) => !indices.has(i));
  }
  picked = pending = null;
  save();
}
function dialog(html) {
  $("dialogbody").innerHTML = html;
  $("modal").showModal();
}
$("rename").onclick = () => {
  dialog(
    '<h2>Renomear projeto</h2><form id="renameform"><input id="newname" maxlength="120" aria-label="Nome do projeto" required><button class="ok">Salvar nome</button></form>',
  );
  $("newname").value = project.name;
  $("newname").select();
  $("renameform").onsubmit = (e) => {
    e.preventDefault();
    if (!$("newname").value.trim()) return;
    remember();
    project.name = $("newname").value.trim();
    save();
    $("modal").close();
  };
};
$("help").onclick = () =>
  dialog(
    "<h2>Como usar a bancada</h2><p>Arraste peças da biblioteca. Para ligar as peças, segure um pino, arraste o fio até o pino de destino e solte. Você também pode clicar nos dois pinos em sequência.</p><p><kbd>V</kbd> Selecionar &nbsp; <kbd>H</kbd> Mover bancada &nbsp; <kbd>W</kbd> Fio</p><p><kbd>F</kbd> Enquadrar &nbsp; <kbd>Delete</kbd> Excluir seleção</p><p>Arraste em uma área vazia para selecionar as peças que o retângulo tocar. Segure Shift para acrescentar peças. Use Shift + clique para selecionar várias peças, ou Ctrl+A para selecionar tudo. Arraste uma peça selecionada para mover o conjunto. Ctrl+C e Ctrl+V copiam e colam a seleção com as ligações internas. Puxe a alça no canto superior direito da peça para girar. Pressione R para digitar um ângulo e F2 para nomear uma peça.</p><p>Selecione um fio e pressione <kbd>C</kbd> para mudar sua cor. Use a roda do mouse para ajustar o zoom.</p>",
  );
$("open").onclick = () => $("file").click();
$("file").onchange = async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  try {
    const v = upgradeProject(JSON.parse(await f.text()));
    if (!valid(v)) throw Error();
    if (typeof importCloudProject === "function" && cloud.enabled) {
      await importCloudProject(v);
    } else {
      remember();
      project = v;
      picked = pending = null;
      save();
      fit();
      hint("Projeto aberto");
    }
  } catch {
    hint("Arquivo de projeto inválido");
  }
  e.target.value = "";
};
$("export").onclick = () => {
  const url = URL.createObjectURL(
      new Blob([JSON.stringify(project, null, 2)], {
        type: "application/json",
      }),
    ),
    a = document.createElement("a");
  a.href = url;
  a.download = project.name + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  hint("Projeto exportado");
};
$("search").oninput = catalog;
$("lib").onclick = () =>
  document.querySelector("aside").classList.toggle("show");
$("grid").onclick = () => cv.classList.toggle("plain");
$("undo").onclick = () => historyMove(past, future);
$("redo").onclick = () => historyMove(future, past);
$("fit").onclick = fit;
$("out").onclick = () => zoom(1 / 1.2);
$("in").onclick = () => zoom(1.2);
for (const m of ["select", "pan", "wire"]) $(m).onclick = () => setMode(m);
$("new").onclick = () => {
  dialog(
    '<h2>Novo projeto</h2><form id="create"><input id="newname" value="Circuito sem título" maxlength="120" aria-label="Nome do projeto" required><button class="ok">Criar bancada vazia</button></form>',
  );
  $("newname").select();
  $("create").onsubmit = async (e) => {
    e.preventDefault();
    const title = $("newname").value.trim();
    if (!title) return;
    const blank = { schemaVersion: projectSchemaVersion, name: title, nodes: [], wires: [] };
    if (typeof createCloudProject === "function" && cloud.enabled) {
      const created = await createCloudProject(title, blank);
      if (created) $("modal").close();
      return;
    }
    remember();
    project = blank;
    pending = picked = null;
    save();
    fit();
    $("modal").close();
  };
};
$("delete").onclick = remove;
$("recolor").onchange = (e) => {
  const selected = [...selectedWireIndices()].map((i) => project.wires[i]);
  if (
    !selected.length ||
    selected.every((w) => wireColor(w.c) === e.target.value)
  )
    return;
  remember();
  color = e.target.value;
  for (const wire of selected) wire.c = color;
  if (filterColor) filterColor = color;
  save();
};

$("acknowledgeReview").onclick = () => {
  remember();
  delete project.reviewNotes;
  save();
};
