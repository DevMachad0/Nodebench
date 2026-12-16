function selectedWireIndices() {
  if (picked?.wires instanceof Set) return picked.wires;
  return picked?.wire !== undefined ? new Set([picked.wire]) : new Set();
}
function selectWire(index, additive = false) {
  const indices = additive ? new Set(selectedWireIndices()) : new Set();
  if (additive && indices.has(index)) indices.delete(index);
  else indices.add(index);
  picked = indices.size
    ? { wire: indices.has(index) ? index : [...indices][0], wires: indices }
    : null;
  pending = null;
}
function selectedNodes() {
  return picked instanceof Set
    ? project.nodes.filter((n) => picked.has(n.id))
    : [];
}
function selectAll() {
  mode = "select";
  pending = null;
  picked = project.nodes.length
    ? new Set(project.nodes.map((n) => n.id))
    : null;
  render();
}
let filterColor = null;
function selection() {
  drawLayers();
  const wire = picked?.wire !== undefined,
    nodes = selectedNodes();
  $("selection").hidden = !wire && !nodes.length;
  $("colorField").hidden = !wire;
  $("wireEditHint").hidden = $("resetWireRoute").hidden = !wire;
  $("resetWireRoute").disabled = ![...selectedWireIndices()].some(
    (i) => project.wires[i]?.waypoints?.length || project.wires[i]?.ductId,
  );
  renderWireRoutingControls();
  if (wire) $("recolor").value = wireColor(project.wires[picked.wire].c);
  $("raise").disabled = !canShift(1);
  $("lower").disabled = !canShift(-1);
  $("renamePart").hidden = nodes.length !== 1;
  $("pinout").hidden = nodes.length !== 1 || !parts[nodes[0].key].pins.length;
  $("editValues").hidden = nodes.length !== 1 || !parts[nodes[0].key].valueKind;
  $("rotate").hidden = $("duplicate").hidden = !nodes.length;
  $("scaleField").hidden = !nodes.length;
  for (const id of ["partScale", "shrinkPart", "growPart"])
    $(id).disabled = nodes.some(usesPhysicalScale);
  const sizes = new Set(nodes.map((n) => Math.round((n.sizeScale ?? 1) * 100)));
  $("partScale").value = sizes.size === 1 ? [...sizes][0] : "";
  $("partScale").placeholder = sizes.size > 1 ? "Vários" : "";
  renderPassiveValues();
  renderBoardConfiguration();
  renderEnclosureProperties();
  $("selectedName").textContent = wire
    ? selectedWireIndices().size > 1
      ? selectedWireIndices().size + " fios selecionados"
      : "Fio " + (picked.wire + 1)
    : nodes.length === 1
      ? displayName(nodes[0])
      : nodes.length + " peças";
}
function selectForDrag(e, n) {
  if (mode !== "select" || !e.isPrimary || e.button !== 0) return;
  e.preventDefault();
  e.stopPropagation();
  if (e.shiftKey) {
    if (!(picked instanceof Set)) picked = new Set();
    if (picked.has(n.id)) picked.delete(n.id);
    else picked.add(n.id);
    render();
    return;
  }
  if (!(picked instanceof Set) || !picked.has(n.id)) picked = new Set([n.id]);
  selection();
  const items = [];
  const moving = descendantsOf(picked);
  const elements = new Map([...$("nodes").children].map((el) => [el.dataset.id, el]));
  for (const [id, el] of elements) el.classList.toggle("selected", picked.has(id));
  // Mounted parts belong to the moving assembly even when their layer is hidden.
  for (const node of project.nodes) {
    if (moving.has(node.id))
      items.push({ node, el: elements.get(node.id), x: node.x, y: node.y });
  }
  drag = { items, x: e.clientX, y: e.clientY };
  (parts[n.key].annotation ? e.currentTarget : cv).setPointerCapture(e.pointerId);
}
let copied = null;
function copyNodes() {
  const included = descendantsOf(picked instanceof Set ? picked : []);
  const nodes = project.nodes.filter((n) => included.has(n.id));
  if (!nodes.length) return false;
  copied = structuredClone({
    nodes,
    wires: project.wires.filter((w) => included.has(w.a) && included.has(w.b)),
  });
  return true;
}
function pasteNodes() {
  if (!copied) return;
  if (
    project.nodes.length + copied.nodes.length > 150 ||
    project.wires.length + copied.wires.length > 3000
  ) {
    hint("Limite da bancada atingido");
    return;
  }
  remember();
  const ids = new Map();
  for (const n of copied.nodes) {
    const prefix = models[n.key].prefix;
    let i = 1;
    while (project.nodes.some((node) => node.id === prefix + i)) i++;
    const id = prefix + i;
    ids.set(n.id, id);
    project.nodes.push({ ...n, id, x: n.x + 32, y: n.y + 32 });
  }
  for (const w of copied.wires)
    project.wires.push({ ...w, a: ids.get(w.a), b: ids.get(w.b),
      ...(w.ductId ? { ductId: ids.get(w.ductId) || w.ductId } : {}),
      ...(w.waypoints ? { waypoints: w.waypoints.map(([x, y]) => [x + 32, y + 32]) } : {}),
    });
  for (const id of ids.values()) {
    const node = project.nodes.find((n) => n.id === id);
    if (node.parentId) node.parentId = ids.get(node.parentId) || node.parentId;
    if (node.railId) node.railId = ids.get(node.railId) || undefined;
    if (
      node.parentId &&
      !ids.has(copied.nodes.find((n) => ids.get(n.id) === id)?.parentId)
    ) {
      const box = enclosureFor(node);
      if (box && !findEnclosurePosition(node, box)) detachEnclosure(node);
    }
  }
  picked = new Set(ids.values());
  pending = null;
  mode = "select";
  save();
}
$("rotate").onclick = rotateNodes;
$("all").onclick = selectAll;
$("duplicate").onclick = () => {
  if (copyNodes()) pasteNodes();
};
