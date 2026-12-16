function displayName(node) {
  return node.label || node.id;
}
function nameForId(id) {
  return displayName(project.nodes.find((node) => node.id === id));
}
function renamePart() {
  const nodes = selectedNodes();
  if (nodes.length !== 1) return;
  const node = nodes[0];
  if (parts[node.key].annotation) { editProjectLabel(node); return; }
  dialog(
    '<h2>Nome do componente</h2><form id="partForm"><input id="partName" aria-label="Nome do componente" maxlength="80"><button class="ok">Salvar nome</button></form>',
  );
  const input = $("partName");
  input.value = displayName(node);
  input.select();
  $("partForm").onsubmit = (e) => {
    e.preventDefault();
    const label = input.value.trim() || node.id;
    if (label !== displayName(node)) {
      remember();
      node.label = label;
      save();
    }
    $("modal").close();
  };
}
$("renamePart").onclick = renamePart;

function resizeSelectedParts(scaleForNode) {
  const nodes = selectedNodes();
  if (!nodes.length) return;
  if (nodes.some(usesPhysicalScale)) {
    hint(
      "Na caixa, o tamanho segue as medidas em milímetros. Use o zoom para ampliar a vista.",
    );
    return;
  }
  const updates = nodes.map((node) => ({
    node,
    scale: Math.max(0.1, Math.min(3, scaleForNode(node))),
  }));
  if (updates.every(({ node, scale }) => scale === (node.sizeScale ?? 1)))
    return;
  remember();
  for (const { node, scale } of updates) {
    const [oldWidth, oldHeight] = size(node);
    node.sizeScale = scale;
    const [width, height] = size(node);
    node.x += (oldWidth - width) / 2;
    node.y += (oldHeight - height) / 2;
  }
  save();
}
$("partScale").onchange = (e) => {
  const percent = e.target.valueAsNumber;
  if (!Number.isFinite(percent) || percent < 10 || percent > 300) {
    selection();
    return;
  }
  resizeSelectedParts(() => percent / 100);
};
$("shrinkPart").onclick = () =>
  resizeSelectedParts((node) => (node.sizeScale ?? 1) * 0.8);
$("growPart").onclick = () =>
  resizeSelectedParts((node) => (node.sizeScale ?? 1) * 1.25);
