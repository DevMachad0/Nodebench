// Labels share selection, hierarchy and history with nodes, but are not components.
{
  const d = new BoardDrawing(180, 50);
  d.rect(2, 2, 176, 46, '#eeeede', 4);
  d.text(90, 32, 'Etiqueta', 18, '#26342d', 'middle');
  d.register('project-label', 'Etiqueta', 'Texto da montagem', 'Caixas e montagem', 180, 'ET');
  models['project-label'].internal = true;
  parts['project-label'].annotation = true;
}
function projectLabelSize(node) {
  const lines = (node.label || 'Etiqueta').split('\n');
  const width = Math.min(276, Math.max(112, Math.max(...lines.map(line => line.length)) * 8.4 + 24));
  const columns = Math.max(1, Math.floor((width - 24) / 8.4));
  const rows = lines.reduce((sum, line) => sum + Math.max(1, Math.ceil(line.length / columns)), 0);
  const factor = node.sizeScale ?? 1;
  return [width * factor, (rows * 20 + 20) * factor];
}
