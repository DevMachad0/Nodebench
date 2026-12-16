function size(n) {
  if (parts[n.key].annotation) return projectLabelSize(n);
  if (typeof usesPhysicalScale === "function" && usesPhysicalScale(n)) {
    const d = physicalDimensions(n);
    return [d.width * layoutPixelsPerMm, d.height * layoutPixelsPerMm];
  }
  const w = models[n.key].displayWidth * (n.sizeScale ?? 1);
  return [w, w / parts[n.key].ratio];
}
function radians(degrees) {
  return ((degrees % 360) * Math.PI) / 180;
}
function pinPosition(n, px, py) {
  if (typeof visualPoint === "function") [px, py] = visualPoint(n, px, py);
  const [w, h] = size(n),
    dx = w * (px / 100 - 0.5),
    dy = h * (py / 100 - 0.5);
  const angle = radians(n.rotation || 0),
    cos = Math.cos(angle),
    sin = Math.sin(angle);
  const x = dx * cos - dy * sin,
    y = dx * sin + dy * cos;
  return [n.x + w / 2 + x, n.y + h / 2 + y];
}
function bounds(n) {
  const [w, h] = size(n),
    angle = radians(n.rotation || 0);
  const cos = Math.abs(Math.cos(angle)),
    sin = Math.abs(Math.sin(angle));
  const width = w * cos + h * sin,
    height = w * sin + h * cos;
  return { x: n.x + (w - width) / 2, y: n.y + (h - height) / 2, width, height };
}
function visualBounds(n) {
  if (typeof componentVisualBox !== "function") return bounds(n);
  const box = componentVisualBox(n), [w, h] = size(n);
  const angle = radians(n.rotation || 0), cos = Math.cos(angle), sin = Math.sin(angle);
  const dx = box.x + box.width / 2 - w / 2;
  const dy = box.y + box.height / 2 - h / 2;
  const width = box.width * Math.abs(cos) + box.height * Math.abs(sin);
  const height = box.width * Math.abs(sin) + box.height * Math.abs(cos);
  return { x: n.x + w / 2 + dx * cos - dy * sin - width / 2,
    y: n.y + h / 2 + dx * sin + dy * cos - height / 2, width, height };
}
function endpoint(id, i) {
  const n = project.nodes.find((n) => n.id === id),
    [, px, py] = parts[n.key].pins[i];
  return pinPosition(n, px, py);
}
function pointerPosition(e) {
  const rect = cv.getBoundingClientRect();
  return [
    (e.clientX - rect.left - tx) / scale,
    (e.clientY - rect.top - ty) / scale,
  ];
}

function wireSizeFactor(wire) {
  const a = project.nodes.find((node) => node.id === wire.a),
    b = project.nodes.find((node) => node.id === wire.b);
  return typeof visualScale === "function"
    ? Math.min(a ? visualScale(a) : 1, b ? visualScale(b) : 1)
    : Math.min(a?.sizeScale ?? 1, b?.sizeScale ?? 1);
}
