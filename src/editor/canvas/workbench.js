function updateNodeAnnotation(node) {
  const annotation = $("annotations").querySelector(
    '[data-node="' + node.id + '"]',
  );
  if (!annotation) return;
  const box = visualBounds(node);
  annotation.style.left = box.x + "px";
  annotation.style.top =
    box.y - (usesPhysicalScale(node) && !mechanicalKind(node) ? 22 : 35) + "px";
  annotation.style.setProperty(
    "--label-width",
    Math.max(35, box.width - 6) + "px",
  );
}
function render() {
  clearWireGesture();
  selection();
  $("projectReview").hidden = !project.reviewNotes?.length;
  $("projectReview").querySelector("span").textContent =
    project.reviewNotes?.join(" ") || "";
  const nodes = $("nodes");
  nodes.replaceChildren();
  $("annotations").replaceChildren();
  $("name").textContent = project.name;
  for (const n of project.nodes) {
    if (!visibleInLayout(n)) continue;
    const el = document.createElement("div"),
      [w, h] = size(n);
    el.dataset.id = n.id;
    el.className =
      "node" + (picked instanceof Set && picked.has(n.id) ? " selected" : "");
    const kind = mechanicalKind(n);
    if (kind) el.classList.add(kind);
    else if (!parts[n.key].annotation) el.classList.add("electronic");
    Object.assign(el.style, {
      left: n.x + "px",
      top: n.y + "px",
      width: w + "px",
      height: h + "px",
    });
    el.style.setProperty("--component-scale", visualScale(n));
    el.style.zIndex =
      kind === "enclosure"
        ? "-2"
        : kind
          ? "-1"
          : n.key === "bread" || n.key === "bread-legacy"
            ? "0"
            : "1";
    el.style.transform = "rotate(" + (n.rotation || 0) + "deg)";
    if (parts[n.key].annotation) {
      renderProjectLabel(el, n);
      nodes.append(el);
      continue;
    }
    el.innerHTML =
      '<img draggable="false" alt="' +
      models[n.key].name +
      '" src="' +
      componentImage(n) +
      '"><div class="tag"><span class="ref"></span>' +
      models[n.key].name +
      "</div>";
    if (!kind) {
      const surface = document.createElement("div"), visual = componentVisualBox(n);
      surface.className = "componentSurface";
      Object.assign(surface.style, {
        left: visual.x + "px", top: visual.y + "px",
        width: visual.width + "px", height: visual.height + "px",
      });
      el.append(surface);
    }
    const tag = el.querySelector(".tag");
    tag.hidden = !!(project.hideNames || n.hideName);
    tag.querySelector(".ref").textContent = displayName(n);
    if (kind === "rail") {
      tag.classList.add("railDragHandle");
      tag.title = "Arrastar trilho e componentes atribuídos";
      tag.onpointerdown = (e) => selectForDrag(e, n);
    }
    const annotation = document.createElement("div");
    annotation.className = "nodeAnnotation";
    if (usesPhysicalScale(n) && !mechanicalKind(n))
      annotation.classList.add("physical");
    annotation.dataset.node = n.id;
    annotation.append(tag);
    const value = componentValueText(n);
    if (value) {
      const label = document.createElement("span");
      label.className = "componentValue";
      label.textContent = value;
      annotation.append(label);
    }
    if (
      kind === "enclosure" ||
      (usesPhysicalScale(n) && picked instanceof Set && picked.has(n.id))
    ) {
      const d = physicalDimensions(n),
        label = document.createElement("span");
      label.className = "layoutSize";
      label.textContent = d.width + " × " + d.height + " mm";
      annotation.append(label);
    }
    $("annotations").append(annotation);
    updateNodeAnnotation(n);
    if (kind !== "enclosure") attachRotationHandle(el, n);
    attachMechanicalLengthHandle(el, n);
    attachBoardControls(el, n);
    parts[n.key].pins.forEach(([name, x, y], i) => {
      const p = document.createElement("span");
      p.className =
        "pin" + (pending?.id === n.id && pending.i === i ? " start" : "");
      p.dataset.pin = i;
      p.title = name;
      const [px, py] = visualPoint(n, x, y);
      p.style.left = px + "%";
      p.style.top = py + "%";
      p.onpointerenter = (e) => {
        if (drag) return;
        const r = cv.getBoundingClientRect();
        $("tip").textContent = displayName(n) + " · " + name;
        Object.assign($("tip").style, {
          display: "block",
          left: Math.min(r.width - 110, e.clientX - r.left + 10) + "px",
          top: e.clientY - r.top - 28 + "px",
        });
      };
      p.onpointerleave = () => {
        $("tip").style.display = "none";
      };
      el.append(p);
    });
    if (kind === "enclosure") {
      const handle = document.createElement("button");
      handle.className = "enclosureMove";
      handle.textContent = "Mover caixa";
      handle.setAttribute("aria-label", "Mover " + displayName(n));
      handle.onpointerdown = (e) => selectForDrag(e, n);
      el.append(handle);
      el.onpointerdown = (e) => {
        const [px, py] = pointerPosition(e),
          r = enclosureInterior(n);
        if (
          px >= r.x &&
          px <= r.x + r.width &&
          py >= r.y &&
          py <= r.y + r.height
        )
          return;
        selectForDrag(e, n);
      };
    } else el.onpointerdown = (e) => selectForDrag(e, n);
    nodes.append(el);
  }
  wires();
  $("counts").textContent =
    project.nodes.filter(n => !parts[n.key].annotation).length +
    " componentes   ·   " +
    project.wires.length +
    " conexões" +
    (project.nodes.some(n => parts[n.key].annotation)
      ? "   ·   " + project.nodes.filter(n => parts[n.key].annotation).length + " etiquetas" : "");
  $("undo").disabled = !past.length;
  $("redo").disabled = !future.length;
  for (const id of ["pan", "select", "wire"])
    $(id).classList.toggle("active", mode === id);
  cv.style.cursor =
    mode === "pan" ? "grab" : mode === "wire" ? "crosshair" : "default";
}
function transform() {
  world.style.setProperty('--view-scale', scale);
  world.style.transform =
    "translate(" + tx + "px," + ty + "px) scale(" + scale + ")";
  $("zoom").textContent = Math.round(scale * 100) + "%";
  scaleWireHandles();
}
function fit() {
  if (!project.nodes.some(visibleInLayout)) {
    tx = cv.clientWidth / 2;
    ty = cv.clientHeight / 2;
    scale = 1;
    transform();
    return;
  }
  const boxes = project.nodes.filter(visibleInLayout).map(bounds),
    l = Math.min(...boxes.map((b) => b.x)),
    t = Math.min(...boxes.map((b) => b.y)) - 37,
    r = Math.max(...boxes.map((b) => b.x + b.width)),
    b = Math.max(...boxes.map((b) => b.y + b.height)) + 34;
  scale = Math.max(
    0.08,
    Math.min(
      1.35,
      (cv.clientWidth - 82) / (r - l),
      (cv.clientHeight - 155) / (b - t),
    ),
  );
  tx = (cv.clientWidth - (r - l) * scale) / 2 - l * scale;
  ty = (cv.clientHeight - (b - t) * scale) / 2 - t * scale - 4;
  transform();
}
function zoom(f, x = cv.clientWidth / 2, y = cv.clientHeight / 2) {
  const next = Math.max(0.08, Math.min(4, scale * f));
  tx = x - ((x - tx) * next) / scale;
  ty = y - ((y - ty) * next) / scale;
  scale = next;
  transform();
}
cv.onpointerdown = (e) => {
  if (e.target.closest("button,.dock,#selection")) return;
  if (mode === "pan" || e.button === 1) {
    e.preventDefault();
    drag = { pan: true, x: e.clientX, y: e.clientY, left: tx, top: ty };
    cv.setPointerCapture(e.pointerId);
  } else if (mode === "select" && e.button === 0 && e.isPrimary) {
    e.preventDefault();
    const [x, y] = pointerPosition(e);
    drag = {
      box: true,
      x: e.clientX,
      y: e.clientY,
      startX: x,
      startY: y,
      prior: picked,
      base: e.shiftKey && picked instanceof Set ? new Set(picked) : new Set(),
      pointer: e.pointerId,
    };
    pending = null;
    cv.setPointerCapture(e.pointerId);
  } else {
    picked = pending = null;
    render();
  }
};
cv.onpointermove = (e) => {
  if (!drag) return;
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y;
  if (drag.box) {
    if (e.pointerId === drag.pointer) updateBox(e);
    return;
  }
  if (drag.pan) {
    tx = drag.left + dx;
    ty = drag.top + dy;
    transform();
    return;
  }
  if (!drag.moved) {
    if (Math.abs(dx) + Math.abs(dy) < 3) return;
    remember();
    drag.moved = true;
    drag.wireRoutes = project.wires.filter((wire) => wire.waypoints?.length &&
      drag.items.some((item) => item.node.id === wire.a) &&
      drag.items.some((item) => item.node.id === wire.b))
      .map((wire) => ({ wire, points: structuredClone(wire.waypoints) }));
  }
  const [moveX, moveY] = layoutDragDelta(drag.items, dx / scale, dy / scale);
  for (const item of drag.items) {
    item.node.x = item.x + moveX;
    item.node.y = item.y + moveY;
    if (item.el) {
      item.el.style.left = item.node.x + "px";
      item.el.style.top = item.node.y + "px";
    }
    updateNodeAnnotation(item.node);
  }
  moveDraggedWireRoutes(drag);
  wires();
};
function moveDraggedWireRoutes(gesture) {
  for (const { wire, points } of gesture.wireRoutes || []) {
    const a = gesture.items.find((item) => item.node.id === wire.a),
      b = gesture.items.find((item) => item.node.id === wire.b);
    const dx = a.node.x - a.x, dy = a.node.y - a.y;
    if (Math.abs(dx - (b.node.x - b.x)) < 0.001 &&
        Math.abs(dy - (b.node.y - b.y)) < 0.001)
      wire.waypoints = points.map(([x, y]) => [x + dx, y + dy]);
    else wire.waypoints = structuredClone(points);
  }
}
function endDrag(e) {
  if (drag?.box) {
    if (e.pointerId !== drag.pointer) return;
    if (e.type === "pointerup") updateBox(e);
    else picked = drag.prior;
    $("marquee").hidden = true;
    drag = null;
    render();
    return;
  }
  if (drag?.moved) {
    finishLayoutDrag(drag.items);
    moveDraggedWireRoutes(drag);
    save();
  }
  drag = null;
}
cv.onpointerup = cv.onpointercancel = endDrag;
function updateBox(e) {
  const d = drag,
    [x, y] = pointerPosition(e),
    left = Math.min(d.startX, x),
    top = Math.min(d.startY, y);
  const width = Math.abs(x - d.startX),
    height = Math.abs(y - d.startY);
  const active = Math.hypot(width, height) * scale > 3;
  const ids = new Set(d.base);
  if (active)
    for (const n of project.nodes) {
      const b = visualBounds(n);
      if (
        visibleInLayout(n) &&
        (mechanicalKind(n) !== "enclosure" ||
          rectContains({ x: left, y: top, width, height }, b)) &&
        b.x <= left + width &&
        b.x + b.width >= left &&
        b.y <= top + height &&
        b.y + b.height >= top
      )
        ids.add(n.id);
    }
  picked = ids.size ? ids : null;
  const box = $("marquee");
  box.hidden = !active;
  Object.assign(box.style, {
    left: tx + left * scale + "px",
    top: ty + top * scale + "px",
    width: width * scale + "px",
    height: height * scale + "px",
  });
  for (const el of $("nodes").children)
    el.classList.toggle("selected", ids.has(el.dataset.id));
}
cv.onwheel = (e) => {
  e.preventDefault();
  const r = cv.getBoundingClientRect();
  zoom(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top);
};
cv.ondragover = (e) => e.preventDefault();
cv.ondrop = (e) => {
  e.preventDefault();
  const r = cv.getBoundingClientRect();
  add(
    e.dataTransfer.getData("text/plain"),
    e.clientX - r.left,
    e.clientY - r.top,
  );
};
