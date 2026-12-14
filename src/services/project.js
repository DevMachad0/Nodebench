const colors = ["#8ddb6c", "#e6bd5f", "#eb7668", "#7ca8ce", "#ab88e4"];
const demo = {
  schemaVersion: projectSchemaVersion,
  name: "Sensor de distância",
  nodes: [
    { id: "U1", key: "uno", x: 40, y: 157 },
    { id: "S1", key: "hc", x: 512, y: 36 },
    { id: "B1", key: "bread", x: 458, y: 273 },
  ],
  wires: [],
};
const topRails = parts.bread.pins
  .map((p, i) => ({ p, i }))
  .filter((v) => v.p[2] < 16);
function rail(row, col) {
  const ys = [...new Set(topRails.map((v) => Math.round(v.p[2])))].sort(
    (a, b) => a - b,
  );
  return topRails
    .filter((v) => Math.round(v.p[2]) === ys[row])
    .sort((a, b) => a.p[1] - b.p[1])[col].i;
}
function link(a, p, b, q, c, r) {
  return { a, p, b, q, c, r };
}
demo.wires = [
  link("U1", 19, "S1", 1, 0, "signal1"),
  link("U1", 20, "S1", 2, 1, "signal2"),
  link("U1", 39, "B1", rail(0, 1), 2, "power1"),
  link("U1", 40, "B1", rail(1, 2), 3, "power2"),
  link("S1", 0, "B1", rail(0, 10), 2, "drop1"),
  link("S1", 3, "B1", rail(1, 17), 3, "drop2"),
];
const emptyProject = () => ({
  schemaVersion: projectSchemaVersion,
  name: "",
  nodes: [],
  wires: [],
});
const keyStore = "nodebench-v1";
let project = emptyProject(),
  past = [],
  future = [],
  picked = null,
  pending = null,
  mode = "select",
  scale = 1,
  tx = 0,
  ty = 0,
  drag = null,
  timer,
  color = 0;
const cv = $("canvas"),
  world = $("world"),
  ns = "http://www.w3.org/2000/svg";
function validNode(node) {
  return (
    node &&
    Object.hasOwn(models, node.key) &&
    typeof node.id === "string" &&
    (node.hideName === undefined || typeof node.hideName === "boolean") &&
    /^[A-Za-z0-9_-]{1,20}$/.test(node.id) &&
    (node.label === undefined ||
      (typeof node.label === "string" && node.label.length <= 80)) &&
    (node.sizeScale === undefined ||
      (Number.isFinite(node.sizeScale) &&
        node.sizeScale >= 0.1 &&
        node.sizeScale <= 3)) &&
    validBoardConfiguration(node) &&
    validLayoutNode(node) &&
    validComponentProperties(node) &&
    Number.isFinite(node.x) &&
    Number.isFinite(node.y) &&
    (node.rotation === undefined || Number.isFinite(node.rotation))
  );
}
function valid(projectFile) {
  if (
    !projectFile ||
    typeof projectFile.name !== "string" ||
    projectFile.name.length > 120 ||
    (projectFile.hideNames !== undefined && typeof projectFile.hideNames !== "boolean")
  )
    return false;
  const { nodes, wires } = projectFile;
  if (
    !Array.isArray(nodes) ||
    nodes.length > 150 ||
    !nodes.every(validNode) ||
    !validLayoutProject(projectFile)
  )
    return false;
  const nodeById = new Map(nodes.map((n) => [n.id, n]));
  if (
    nodeById.size !== nodes.length ||
    !Array.isArray(wires) ||
    wires.length > 3000
  )
    return false;
  function hasPin(id, index) {
    const node = nodeById.get(id);
    return node && Number.isInteger(index) && !!parts[node.key].pins[index];
  }
  return wires.every(
    (w) =>
      w &&
      hasPin(w.a, w.p) &&
      hasPin(w.b, w.q) &&
      validWireWaypoints(w.waypoints) &&
      (w.ductId === undefined || (typeof w.ductId === "string" && /^[A-Za-z0-9_-]{1,20}$/.test(w.ductId))) &&
      (w.r === undefined || typeof w.r === "string") &&
      ((Number.isInteger(w.c) && Boolean(colors[w.c])) ||
        (typeof w.c === "string" && /^#[a-f0-9]{6}$/i.test(w.c))),
  );
}
function validWireWaypoints(points) {
  return points === undefined ||
    (Array.isArray(points) && points.length <= 256 &&
      points.every((point) => Array.isArray(point) && point.length === 2 &&
        point.every(Number.isFinite)));
}
let localPersistence = false;
function enableLocalPersistence() {
  localPersistence = true;
  let loaded = null;
  try {
    const v = upgradeProject(JSON.parse(localStorage.getItem(keyStore)));
    if (valid(v)) loaded = v;
  } catch {}
  project = loaded ?? structuredClone(demo);
  render();
  fit();
}
function save() {
  project.schemaVersion = projectSchemaVersion;
  if (localPersistence) {
    try {
      localStorage.setItem(keyStore, JSON.stringify(project));
    } catch {
      $("saved").textContent = "Armazenamento indisponível";
    }
  }
  render();
}
function remember() {
  past.push(JSON.stringify(project));
  if (past.length > 60) past.shift();
  future = [];
}
function historyMove(from, to) {
  if (!from.length) return;
  to.push(JSON.stringify(project));
  project = JSON.parse(from.pop());
  picked = pending = null;
  save();
}
