// Coordinates remain in world space; membership never changes electrical nets.
const layoutPixelsPerMm = 2;
function canRotateLayoutNode(node) {
  return (
    mechanicalKind(node) !== "enclosure" &&
    !(
      mechanicalKind(node) === "rail" &&
      project.nodes.some((n) => n.railId === node.id)
    )
  );
}
function railSupportsPart(node, rail) {
  const r = bounds(rail),
    b = bounds(node),
    vertical = r.height > r.width;
  return vertical
    ? Math.abs(b.x + b.width / 2 - r.x - r.width / 2) < 0.01 &&
        b.y >= r.y - 0.01 &&
        b.y + b.height <= r.y + r.height + 0.01
    : Math.abs(b.y + b.height / 2 - r.y - r.height / 2) < 0.01 &&
        b.x >= r.x - 0.01 &&
        b.x + b.width <= r.x + r.width + 0.01;
}
function applyLayoutRotation(node, angle) {
  const prior = node.rotation || 0;
  node.rotation = mechanicalKind(node) ? Math.round(angle / 90) * 90 : angle;
  const box = enclosureFor(node);
  if (box && !fitWithinEnclosure(node, box, false)) {
    node.rotation = prior;
    hint("Este ângulo ultrapassa o espaço útil da caixa.");
    return false;
  }
  if (node.railId) delete node.railId;
  return true;
}
function mechanicalKind(node) {
  return parts[node.key].kind;
}
function layoutDimensions(node) {
  return { ...(parts[node.key].layoutDefaults || {}), ...node.layout };
}
function physicalDimensions(node) {
  return mechanicalKind(node)
    ? layoutDimensions(node)
    : { ...componentDimensions[node.key], ...node.physicalSize };
}
function enclosureFor(node) {
  return node.parentId
    ? project.nodes.find(
        (n) => n.id === node.parentId && mechanicalKind(n) === "enclosure",
      )
    : undefined;
}
function usesPhysicalScale(node) {
  if (parts[node.key].annotation) return false;
  return !!mechanicalKind(node) || !!enclosureFor(node);
}
function visualScale(node) {
  return usesPhysicalScale(node)
    ? componentVisualBox(node).width / models[node.key].displayWidth
    : (node.sizeScale ?? 1);
}
function visibleInLayout(node) {
  return !node.hidden && !enclosureFor(node)?.hidden;
}
function componentVisualBox(node) {
  const [width, height] = size(node),
    ratio = parts[node.key].ratio;
  if (mechanicalKind(node) || !usesPhysicalScale(node))
    return { x: 0, y: 0, width, height };
  const w = Math.min(width, height * ratio),
    h = w / ratio;
  return { x: (width - w) / 2, y: (height - h) / 2, width: w, height: h };
}
function visualPoint(node, px, py) {
  const [w, h] = size(node),
    v = componentVisualBox(node);
  return [
    (100 * (v.x + (v.width * px) / 100)) / w,
    (100 * (v.y + (v.height * py) / 100)) / h,
  ];
}
function enclosureInterior(node) {
  const r = parts[node.key].interiorFor(layoutDimensions(node));
  return {
    x: node.x + r.x * layoutPixelsPerMm,
    y: node.y + r.y * layoutPixelsPerMm,
    width: r.width * layoutPixelsPerMm,
    height: r.height * layoutPixelsPerMm,
  };
}
function rectContains(outer, inner, tolerance = 0.01) {
  return (
    inner.x >= outer.x - tolerance &&
    inner.y >= outer.y - tolerance &&
    inner.x + inner.width <= outer.x + outer.width + tolerance &&
    inner.y + inner.height <= outer.y + outer.height + tolerance
  );
}
function rectanglesOverlap(a, b, gap = 0) {
  return (
    a.x < b.x + b.width + gap &&
    a.x + a.width + gap > b.x &&
    a.y < b.y + b.height + gap &&
    a.y + a.height + gap > b.y
  );
}
function descendantsOf(ids) {
  const result = new Set(ids);
  let count;
  do {
    count = result.size;
    for (const n of project.nodes)
      if (result.has(n.parentId) || result.has(n.railId)) result.add(n.id);
  } while (result.size !== count);
  return result;
}
function layoutDragDelta(items, dx, dy) {
  // Dragging a single part out is allowed; rails carry their mounted parts together.
  const moving = new Set(items.map((i) => i.node.id));
  if (!items.some((i) => mechanicalKind(i.node) === "rail")) return [dx, dy];
  let minX = -Infinity,
    maxX = Infinity,
    minY = -Infinity,
    maxY = Infinity;
  for (const item of items) {
    const box = enclosureFor(item.node);
    if (!box || moving.has(box.id)) continue;
    const inner = enclosureInterior(box),
      b = bounds({ ...item.node, x: item.x, y: item.y });
    minX = Math.max(minX, inner.x - b.x);
    maxX = Math.min(maxX, inner.x + inner.width - b.x - b.width);
    minY = Math.max(minY, inner.y - b.y);
    maxY = Math.min(maxY, inner.y + inner.height - b.y - b.height);
  }
  return [
    Math.max(minX, Math.min(maxX, dx)),
    Math.max(minY, Math.min(maxY, dy)),
  ];
}
function fitWithinEnclosure(node, box, clamp = true) {
  const inner = enclosureInterior(box),
    b = bounds(node);
  if ((physicalDimensions(node).depth || 0) > layoutDimensions(box).depth)
    return false;
  if (b.width > inner.width + 0.01 || b.height > inner.height + 0.01)
    return false;
  if (clamp) {
    node.x +=
      Math.max(inner.x, Math.min(b.x, inner.x + inner.width - b.width)) - b.x;
    node.y +=
      Math.max(inner.y, Math.min(b.y, inner.y + inner.height - b.height)) - b.y;
  }
  return rectContains(inner, bounds(node));
}
function findEnclosurePosition(node, box) {
  if ((physicalDimensions(node).depth || 0) > layoutDimensions(box).depth)
    return false;
  const inner = enclosureInterior(box),
    b = bounds(node),
    dx = node.x - b.x,
    dy = node.y - b.y;
  const occupied = project.nodes
    .filter(
      (n) =>
        n.id !== node.id &&
        !parts[n.key].annotation &&
        n.parentId === box.id &&
        (!mechanicalKind(n) ||
          mechanicalKind(n) === "duct" ||
          mechanicalKind(node) === "duct") &&
        !n.hidden,
    )
    .map(bounds);
  const gap = 6;
  for (
    let y = inner.y + gap;
    y + b.height <= inner.y + inner.height - gap + 0.01;
    y += 6
  )
    for (
      let x = inner.x + gap;
      x + b.width <= inner.x + inner.width - gap + 0.01;
      x += 6
    ) {
      const next = { x, y, width: b.width, height: b.height };
      if (!occupied.some((r) => rectanglesOverlap(r, next, gap))) {
        node.x = x + dx;
        node.y = y + dy;
        return true;
      }
    }
  return false;
}
function assignEnclosure(node, box, arrange = false) {
  if (mechanicalKind(node) === "enclosure" || !box) return false;
  const prior = { ...node };
  const [oldWidth, oldHeight] = size(node);
  node.parentId = box.id;
  delete node.railId;
  const [nextWidth, nextHeight] = size(node);
  if (!arrange) {
    node.x += (oldWidth - nextWidth) / 2;
    node.y += (oldHeight - nextHeight) / 2;
  }
  const ok = arrange
    ? placeOnAvailableRail(node, box) || findEnclosurePosition(node, box)
    : fitWithinEnclosure(node, box);
  if (!ok) {
    Object.keys(node).forEach((k) => delete node[k]);
    Object.assign(node, prior);
  }
  return ok;
}
function placeOnAvailableRail(node, box) {
  if (!componentDimensions[node.key]?.dinMount) return false;
  const prior = { x: node.x, y: node.y, rotation: node.rotation };
  for (const rail of project.nodes.filter(
    (n) =>
      mechanicalKind(n) === "rail" &&
      n.parentId === box.id &&
      visibleInLayout(n),
  )) {
    const r = bounds(rail),
      vertical = r.height > r.width;
    node.rotation = vertical ? 90 : 0;
    const b = bounds(node),
      offsetX = node.x - b.x,
      offsetY = node.y - b.y;
    const span = vertical ? r.height - b.height : r.width - b.width;
    for (let offset = 0; offset <= span; offset += 4) {
      node.x =
        (vertical ? r.x + r.width / 2 - b.width / 2 : r.x + offset) + offsetX;
      node.y =
        (vertical ? r.y + offset : r.y + r.height / 2 - b.height / 2) + offsetY;
      if (snapToRail(node, rail.id)) return true;
    }
  }
  Object.assign(node, prior);
  delete node.railId;
  return false;
}
function detachEnclosure(node) {
  const [w, h] = size(node),
    cx = node.x + w / 2,
    cy = node.y + h / 2;
  delete node.parentId;
  delete node.railId;
  const [nw, nh] = size(node);
  node.x = cx - nw / 2;
  node.y = cy - nh / 2;
}
function snapToRail(node, forceId) {
  if (mechanicalKind(node) || !componentDimensions[node.key]?.dinMount)
    return false;
  const originalMount = node.railId;
  const rails = project.nodes.filter(
    (n) => mechanicalKind(n) === "rail" &&
      n.parentId === node.parentId && visibleInLayout(n),
  );
  const b = bounds(node), cx = b.x + b.width / 2, cy = b.y + b.height / 2;
  for (const rail of rails) {
    if (forceId && rail.id !== forceId) continue;
    const r = bounds(rail), vertical = r.height > r.width;
    if (!forceId && (vertical
      ? Math.abs(cx - r.x - r.width / 2) > 32 || cy < r.y || cy > r.y + r.height
      : Math.abs(cy - r.y - r.height / 2) > 32 || cx < r.x || cx > r.x + r.width))
      continue;
    const prior = { x: node.x, y: node.y, rotation: node.rotation };
    node.rotation = vertical ? 90 : 0;
    const nb = bounds(node), box = enclosureFor(node);
    const occupied = project.nodes.filter((n) => n.id !== node.id &&
      n.parentId === node.parentId && !mechanicalKind(n) &&
      (visibleInLayout(n) || n.railId === rail.id)).map(bounds);
    const low = vertical ? r.y : r.x;
    const length = vertical ? r.height : r.width;
    const extent = vertical ? nb.height : nb.width;
    const current = vertical ? nb.y : nb.x;
    const clamp = (value) => Math.max(low, Math.min(value, low + length - extent));
    const alignedX = vertical ? prior.x + r.x + r.width / 2 - (nb.x + nb.width / 2) : prior.x;
    const alignedY = vertical ? prior.y : prior.y + r.y + r.height / 2 - (nb.y + nb.height / 2);
    const positions = new Set([forceId ? clamp(current) : current]);
    if (forceId) {
      positions.add(low);
      positions.add(low + length - extent);
      for (const other of occupied) {
        const start = vertical ? other.y : other.x;
        const span = vertical ? other.height : other.width;
        positions.add(start - extent - 2);
        positions.add(start + span + 2);
      }
      if (box) {
        const inner = enclosureInterior(box);
        positions.add(vertical ? inner.y : inner.x);
        positions.add(vertical ? inner.y + inner.height - extent : inner.x + inner.width - extent);
      }
    }
    for (const position of [...positions].sort((a, b) => Math.abs(a - current) - Math.abs(b - current))) {
      if (position < low - 0.001 || position + extent > low + length + 0.001) continue;
      node.x = alignedX + (vertical ? 0 : position - nb.x);
      node.y = alignedY + (vertical ? position - nb.y : 0);
      const mounted = bounds(node);
      if ((!box || fitWithinEnclosure(node, box, false)) &&
          !occupied.some((other) => rectanglesOverlap(other, mounted, 2 - 0.001))) {
        node.railId = rail.id;
        return true;
      }
    }
    Object.assign(node, prior);
  }
  if (forceId && originalMount !== undefined) node.railId = originalMount;
  else delete node.railId;
  return false;
}
function finishLayoutDrag(items) {
  const moved = new Set(items.map((i) => i.node.id));
  for (const { node } of items) {
    if (mechanicalKind(node) === "enclosure" || moved.has(node.parentId))
      continue;
    const [w, h] = size(node),
      cx = node.x + w / 2,
      cy = node.y + h / 2;
    const boxes = project.nodes.filter(
      (n) => mechanicalKind(n) === "enclosure" && !n.hidden,
    );
    const target = boxes.find((box) => {
      const r = enclosureInterior(box);
      return (
        cx >= r.x && cx <= r.x + r.width && cy >= r.y && cy <= r.y + r.height
      );
    });
    if (target && node.parentId !== target.id) {
      if (!assignEnclosure(node, target)) {
        const prior = items.find((i) => i.node.id === node.id);
        node.x = prior.x;
        node.y = prior.y;
        hint(
          "A peça não cabe na caixa em tamanho físico. Ajuste a caixa ou as medidas da peça.",
        );
      }
    } else if (!target && node.parentId) detachEnclosure(node);
    else if (target) fitWithinEnclosure(node, target);
    if (!moved.has(node.railId)) snapToRail(node);
  }
}
function validLayoutNode(node) {
  const kind = mechanicalKind(node);
  if (
    node.parentId !== undefined &&
    (typeof node.parentId !== "string" ||
      !/^[A-Za-z0-9_-]{1,20}$/.test(node.parentId) ||
      kind === "enclosure")
  )
    return false;
  if (
    node.railId !== undefined &&
    (typeof node.railId !== "string" ||
      !/^[A-Za-z0-9_-]{1,20}$/.test(node.railId) ||
      kind ||
      !componentDimensions[node.key]?.dinMount)
  )
    return false;
  if (kind && (node.rotation || 0) % 90 !== 0) return false;
  if (kind === "enclosure" && (node.rotation || 0) !== 0) return false;
  if (node.layout !== undefined) {
    if (
      !kind ||
      !node.layout ||
      typeof node.layout !== "object" ||
      Array.isArray(node.layout)
    )
      return false;
    if (
      !Object.entries(node.layout).every(
        ([k, v]) =>
          ["width", "height", "depth"].includes(k) &&
          Number.isFinite(v) &&
          v >= 5 &&
          v <= 2000,
      )
    )
      return false;
    const d = layoutDimensions(node);
    if (kind === "enclosure" && (d.width < 60 || d.height < 60)) return false;
    if (kind === "rail" && d.height !== 35) return false;
    if ((kind === "rail" || kind === "duct") && d.width < 20) return false;
    if (kind === "duct" && d.height < 20) return false;
  }
  if (
    node.physicalSize !== undefined &&
    (kind ||
      !node.physicalSize ||
      typeof node.physicalSize !== "object" ||
      Array.isArray(node.physicalSize) ||
      !Object.entries(node.physicalSize).every(
        ([k, v]) =>
          ["width", "height", "depth"].includes(k) &&
          Number.isFinite(v) &&
          v > 0 &&
          v <= 2000,
      ))
  )
    return false;
  return true;
}
function validLayoutProject(value) {
  return value.nodes.every((node) => {
    if (node.parentId) {
      const box = value.nodes.find((n) => n.id === node.parentId);
      if (!box || mechanicalKind(box) !== "enclosure" || box.id === node.id)
        return false;
    }
    if (node.railId) {
      const rail = value.nodes.find((n) => n.id === node.railId);
      if (
        !rail ||
        mechanicalKind(rail) !== "rail" ||
        rail.parentId !== node.parentId
      )
        return false;
    }
    return true;
  });
}
