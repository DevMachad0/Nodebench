function wireColor(c) {
  return typeof c === "string" ? c.toLowerCase() : colors[c];
}
function visibleWire(w) {
  return (
    !w.hidden &&
    !project.nodes.some(
      (n) => !visibleInLayout(n) && (n.id === w.a || n.id === w.b),
    )
  );
}
let renderedWireRoutes = new Map();
function wires() {
  const s = $("wires");
  s.replaceChildren();
  const reserved = [],
    obstacles = routingObstacles(),
    handles = svg("g", {});
  let blocked = 0;
  const routes = new Map();
  project.wires.forEach((w, i) => {
    if (!visibleWire(w)) return;
    const [x, y] = endpoint(w.a, w.p),
      [u, v] = endpoint(w.b, w.q);
    const points = wireEditGesture
      ? (wireEditGesture.wire === w ? wireEditGesture.preview : wireEditGesture.routes.get(w)) || []
      : routeConnection(w, reserved, obstacles);
    routes.set(w, points);
    if (!points.length) blocked++;
    const factor = wireSizeFactor(w);
    reserved.push(...wireSegments(points, wireChannelSpacing * factor));
    const d = wirePath(points);
    const c = wireColor(w.c);
    const group = svg("g", {
      opacity: filterColor && filterColor !== c ? 0.15 : 1,
    });
    if (!points.length) {
      const title = svg("title", {});
      title.textContent =
        "Sem passagem livre. Afaste os componentes para acessar os bornes.";
      group.append(title);
    }
    s.append(group);
    group.append(
      svg("path", {
        d,
        fill: "none",
        stroke: "#080b0ae0",
        "stroke-width": 6 * factor,
        "stroke-linejoin": "round",
      }),
      svg("path", {
        d,
        fill: "none",
        stroke: c,
        "stroke-width": (selectedWireIndices().has(i) ? 5 : 3.2) * factor,
        "stroke-linejoin": "round",
      }),
    );
    const hit = svg("path", {
      d,
      fill: "none",
      stroke: "transparent",
      "stroke-width": Math.max(10 / scale, 6 * factor),
      class: "wirehit",
    });
    hit.onpointerdown = (e) => {
      if (mode === "pan" || e.button !== 0 || !e.isPrimary) return;
      e.preventDefault();
      e.stopPropagation();
      selectWire(i, e.shiftKey);
      if (e.shiftKey) { render(); return; }
      const core = cleanWireRoute(points.slice(1, -1));
      const position = pointerPosition(e);
      let closest = 0, distance = Infinity;
      for (let j = 0; j < core.length - 1; j++) {
        const a = core[j], b = core[j + 1];
        const x = Math.max(Math.min(a[0], b[0]), Math.min(Math.max(a[0], b[0]), position[0]));
        const y = Math.max(Math.min(a[1], b[1]), Math.min(Math.max(a[1], b[1]), position[1]));
        const next = Math.hypot(position[0] - x, position[1] - y);
        if (next < distance) { closest = j; distance = next; }
      }
      if (core.length > 1) startWireEdit(e, w, core, closest);
      selection();
      wires();
    };
    group.append(hit);
    if (mode !== "pan" && selectedWireIndices().size === 1 && selectedWireIndices().has(i))
      drawWireHandles(handles, w, simplifyWirePath(points.slice(1, -1)));
    for (const [a, b, id] of [
      [x, y, w.a],
      [u, v, w.b],
    ])
      group.append(
        svg("circle", {
          cx: a,
          cy: b,
          r: 3.4 * visualScale(project.nodes.find((n) => n.id === id)),
          fill: c,
          stroke: "#1a211b",
          "stroke-width": visualScale(project.nodes.find((n) => n.id === id)),
        }),
      );
  });
  s.append(handles);
  renderedWireRoutes = routes;
  $("routingStatus").hidden = blocked === 0;
  $("routingStatus").textContent =
    blocked +
    " conexão(ões) sem passagem livre. Afaste as peças sobrepostas para acessar os bornes.";
}
let wireEditGesture = null;
function renderWireRoutingControls() {
  const selected = [...selectedWireIndices()].map((i) => project.wires[i]).filter(Boolean);
  $("wireDuctField").hidden = !selected.length;
  if (!selected.length) return;
  const select = $("wireDuct");
  select.replaceChildren(new Option("Passar na canaleta…", ""));
  const ducts = availableWireDucts(commonWireEnclosure(selected[0]));
  for (const duct of ducts) select.add(new Option(displayName(duct), duct.id));
  select.disabled = !ducts.length;
  select.title = ducts.length ? "Escolha a canaleta para conduzir os fios selecionados" : "Adicione uma canaleta à montagem";
  select.value = selected.every((wire) => wire.ductId === selected[0].ductId) ? selected[0].ductId || "" : "";
}
$("wireDuct").onchange = () => {
  const ductId = $("wireDuct").value;
  if (!ductId) return;
  const selected = [...selectedWireIndices()].map((i) => project.wires[i]);
  const changes = selected.map((wire) => {
    const candidate = { ...wire, ductId, waypoints: undefined };
    const duct = availableWireDucts(commonWireEnclosure(wire)).find((node) => node.id === ductId);
    return duct && routeConnection(candidate, [], routingObstacles()).length ? wire : null;
  });
  if (changes.some((wire) => !wire)) {
    hint("Não há passagem livre até essa canaleta. Afaste as peças que bloqueiam o acesso.");
    renderWireRoutingControls();
    return;
  }
  remember();
  for (const wire of changes) { wire.ductId = ductId; delete wire.waypoints; }
  save();
  hint("Fios encaminhados pela canaleta");
};
function startWireEdit(e, wire, core, index) {
  wireEditGesture = {
    wire, core, index, start: pointerPosition(e), pointer: e.pointerId,
    before: wire.waypoints && structuredClone(wire.waypoints), beforeDuct: wire.ductId,
    routes: new Map(renderedWireRoutes), preview: renderedWireRoutes.get(wire),
  };
  pending = null;
  cv.setPointerCapture(e.pointerId);
}
function drawWireHandles(group, wire, core) {
  for (let i = 0; i < core.length - 1; i++) {
    const a = core[i], b = core[i + 1];
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) * scale < 18) continue;
    const handle = svg("rect", {
      x: (a[0] + b[0]) / 2 - 5 / scale,
      y: (a[1] + b[1]) / 2 - 5 / scale,
      width: 10 / scale, height: 10 / scale, rx: 2 / scale,
      fill: "#18231d", stroke: "#b3f58b", "stroke-width": 1.5 / scale,
      class: "wireHandle",
      style: "cursor:" + (a[1] === b[1] ? "ns-resize" : "ew-resize"),
    });
    const title = svg("title", {});
    title.textContent = "Arrastar trecho do fio";
    handle.append(title);
    handle.onpointerdown = (e) => {
      if (e.button !== 0 || !e.isPrimary || wireEditGesture) return;
      e.preventDefault();
      e.stopPropagation();
      startWireEdit(e, wire, core, i);
    };
    group.append(handle);
  }
}
function scaleWireHandles() {
  for (const handle of $("wires").querySelectorAll(".wireHandle")) {
    const x = Number(handle.getAttribute("x")) + Number(handle.getAttribute("width")) / 2;
    const y = Number(handle.getAttribute("y")) + Number(handle.getAttribute("height")) / 2;
    for (const [name, value] of Object.entries({
      x: x - 5 / scale, y: y - 5 / scale,
      width: 10 / scale, height: 10 / scale, rx: 2 / scale,
      "stroke-width": 1.5 / scale,
    })) handle.setAttribute(name, value);
  }
}
function restoreWireWaypoints(wire, points) {
  if (points === undefined) delete wire.waypoints;
  else wire.waypoints = points;
}
function finishWireEdit(commit = true) {
  const g = wireEditGesture;
  if (!g) return;
  if (g.frame) cancelAnimationFrame(g.frame);
  if (commit && g.pendingEvent) updateWireEdit(g.pendingEvent);
  wireEditGesture = null;
  cv.classList.remove("editingWire");
  document.querySelectorAll(".wireDuctTarget").forEach((el) => el.classList.remove("wireDuctTarget"));
  const after = g.wire.waypoints, afterDuct = g.snappedDuct?.id || g.wire.ductId;
  restoreWireWaypoints(g.wire, g.before);
  if (g.beforeDuct === undefined) delete g.wire.ductId;
  else g.wire.ductId = g.beforeDuct;
  if (commit && (JSON.stringify(after) !== JSON.stringify(g.before) || afterDuct !== g.beforeDuct)) {
    remember();
    restoreWireWaypoints(g.wire, after);
    if (afterDuct === undefined) delete g.wire.ductId;
    else g.wire.ductId = afterDuct;
    if (g.snappedDuct) delete g.wire.waypoints;
    save();
    hint(g.snappedDuct ? "Fio passando pela canaleta" : "Trajeto ajustado");
  } else render();
  if (cv.hasPointerCapture(g.pointer)) cv.releasePointerCapture(g.pointer);
}
function updateWireEdit(e) {
  const g = wireEditGesture;
  if (!g || g.pointer !== e.pointerId) return;
  const axis = g.core[g.index][1] === g.core[g.index + 1][1] ? 1 : 0;
  let delta = pointerPosition(e)[axis] - g.start[axis];
  if (!g.moved && Math.abs(delta) * scale < 3) return;
  g.moved = true;
  cv.classList.add("editingWire");
  const lane = g.core[g.index][axis] + delta;
  const duct = availableWireDucts(commonWireEnclosure(g.wire)).find((node) => {
    const box = bounds(node), horizontal = box.width >= box.height;
    const centre = horizontal ? box.y + box.height / 2 : box.x + box.width / 2;
    const other = 1 - axis, low = horizontal ? box.x : box.y, length = horizontal ? box.width : box.height;
    return (horizontal ? axis === 1 : axis === 0) && Math.abs(lane - centre) * scale < 8 &&
      Math.max(g.core[g.index][other], g.core[g.index + 1][other]) >= low &&
      Math.min(g.core[g.index][other], g.core[g.index + 1][other]) <= low + length;
  });
  if (duct) {
    const box = bounds(duct);
    delta = (axis === 1 ? box.y + box.height / 2 : box.x + box.width / 2) - g.core[g.index][axis];
  }
  const obstacles = routingObstacles();
  let candidate = moveWireSegment(g.core, g.index, delta).slice(1, -1);
  const covered = ([x, y]) => obstacles.some((box) =>
    x > box.x && x < box.x + box.width && y > box.y && y < box.y + box.height);
  if (candidate.some(covered)) {
    // Keep the dragged lane reachable when a corner passes over equipment.
    // Its midpoint guides the router around the obstructed corners.
    const a = [...g.core[g.index]], b = [...g.core[g.index + 1]];
    a[axis] += delta;
    b[axis] += delta;
    const midpoint = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (covered(midpoint)) {
      hint("Sem passagem livre nesse ponto");
      return;
    }
    candidate = [
      ...g.core.slice(1, Math.max(1, g.index)), a, midpoint, b,
      ...g.core.slice(g.index + 2, -1),
    ].filter((point) => !covered(point));
  }
  const previous = g.wire.waypoints;
  g.wire.waypoints = candidate;
  const enclosure = commonWireEnclosure(g.wire);
  const walls = enclosureRoutingWalls(enclosure);
  const stops = [g.core[0], ...candidate, g.core.at(-1)];
  const core = [stops[0]];
  for (let i = 1; i < stops.length; i++) {
    const leg = routeWire(stops[i - 1], stops[i], [], [...obstacles, ...walls]);
    if (!leg.length) { core.length = 0; break; }
    core.push(...leg.slice(1));
  }
  if (candidate.length > 256 || !core.length) {
    restoreWireWaypoints(g.wire, previous);
    hint("Sem passagem livre nesse ponto");
    return;
  }
  const cleaned = cleanWireRoute(core);
  delete g.wire.ductId;
  g.wire.waypoints = cleaned.slice(1, -1);
  g.preview = [endpoint(g.wire.a, g.wire.p), ...cleaned, endpoint(g.wire.b, g.wire.q)];
  g.snappedDuct = duct;
  document.querySelectorAll(".node.duct").forEach((el) => el.classList.toggle("wireDuctTarget", el.dataset.id === duct?.id));
  wires();
}
cv.addEventListener("pointermove", (e) => {
  const g = wireEditGesture;
  if (!g || g.pointer !== e.pointerId) return;
  g.pendingEvent = e;
  if (g.frame) return;
  g.frame = requestAnimationFrame(() => {
    g.frame = null;
    if (wireEditGesture !== g) return;
    const latest = g.pendingEvent;
    g.pendingEvent = null;
    if (latest) updateWireEdit(latest);
  });
});
cv.addEventListener("pointerup", (e) => {
  if (wireEditGesture?.pointer === e.pointerId) finishWireEdit();
});
for (const event of ["pointercancel", "lostpointercapture"])
  cv.addEventListener(event, (e) => {
    if (wireEditGesture?.pointer === e.pointerId) finishWireEdit(false);
  });
$("resetWireRoute").onclick = () => {
  const wires = [...selectedWireIndices()].map((i) => project.wires[i]);
  if (!wires.some((w) => w.waypoints?.length || w.ductId)) return;
  remember();
  for (const wire of wires) { delete wire.waypoints; delete wire.ductId; }
  save();
  hint("Trajeto automático restaurado");
};
let wireGesture = null;
function nearestPin(e) {
  const [x, y] = pointerPosition(e);
  // A board covering another board owns the pointer at that screen position.
  const topNode = document
    .elementFromPoint(e.clientX, e.clientY)
    ?.closest(".node");
  let best = null,
    limit = (e.pointerType === "touch" ? 15 : 9) / scale;
  for (const n of [...project.nodes].reverse()) {
    if (!visibleInLayout(n) || (topNode && topNode.dataset.id !== n.id))
      continue;
    const box = bounds(n);
    if (
      x < box.x - limit ||
      x > box.x + box.width + limit ||
      y < box.y - limit ||
      y > box.y + box.height + limit
    )
      continue;
    parts[n.key].pins.forEach(([name, px, py], i) => {
      const [u, v] = pinPosition(n, px, py),
        distance = Math.hypot(u - x, v - y);
      if (distance < limit) {
        limit = distance;
        best = { id: n.id, i, name, u, v };
      }
    });
  }
  return best;
}
cv.addEventListener(
  "pointerdown",
  (e) => {
    if (
      mode === "pan" ||
      e.button !== 0 ||
      !e.isPrimary ||
      e.target.closest(
        ".dock,.canvashead,#selection,.rotationHandle,.boardControl,.wireHandle",
      )
    )
      return;
    const pin = nearestPin(e);
    if (!pin) return;
    e.stopPropagation();
    e.preventDefault();
    wireGesture = {
      pin,
      pointer: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      moved: false,
    };
    cv.setPointerCapture(e.pointerId);
  },
  true,
);
function previewWire(e) {
  const g = wireGesture;
  if (!g || g.pointer !== e.pointerId) return;
  if (!g.moved && Math.hypot(e.clientX - g.x, e.clientY - g.y) < 4) return;
  g.moved = true;
  const target = nearestPin(e),
    [x, y] = target ? [target.u, target.v] : pointerPosition(e);
  const start = pending || g.pin,
    obstacles = routingObstacles(),
    occupied = project.wires.filter(visibleWire).reduce((segments, w) => {
      segments.push(
        ...wireSegments(
          routeConnection(w, segments, obstacles),
          wireChannelSpacing * wireSizeFactor(w),
        ),
      );
      return segments;
    }, []);
  const factor = target
    ? wireSizeFactor({ a: start.id, b: target.id })
    : (project.nodes.find((n) => n.id === start.id).sizeScale ?? 1);
  let preview;
  if (target)
    preview = routeConnection(
      { a: start.id, p: start.i, b: target.id, q: target.i },
      occupied,
      obstacles,
    );
  else {
    const access = terminalAccess(start.id, start.i, obstacles);
    const core = routeWire(
      access.exit,
      [x, y],
      occupied,
      obstacles,
      wireChannelSpacing * factor,
    );
    preview = core.length ? [access.point, ...core] : [];
  }
  if (!g.preview) {
    g.preview = svg("g", { "pointer-events": "none" });
    g.preview.append(
      svg("path", {
        stroke: wireColor(color),
        fill: "none",
        "stroke-width": 3,
        "stroke-linejoin": "round",
      }),
      svg("circle", {
        r: 6,
        fill: "#162119",
        stroke: wireColor(color),
        "stroke-width": 2,
      }),
    );
    $("wires").append(g.preview);
  }
  g.preview.firstChild.setAttribute("d", wirePath(preview));
  g.preview.firstChild.setAttribute("stroke-width", 3.2 * factor);
  g.preview.lastChild.setAttribute("r", 3.4 * factor);
  g.preview.lastChild.setAttribute("stroke-width", factor);
  g.preview.lastChild.setAttribute("cx", x);
  g.preview.lastChild.setAttribute("cy", y);
  const tip = $("tip"),
    rect = cv.getBoundingClientRect();
  tip.style.display = target ? "block" : "none";
  if (target) {
    tip.textContent = nameForId(target.id) + " · " + target.name;
    tip.style.left =
      Math.min(rect.width - 100, e.clientX - rect.left + 10) + "px";
    tip.style.top = e.clientY - rect.top - 30 + "px";
  }
}
function clearWireGesture() {
  if (!wireGesture) return;
  const { preview, pointer } = wireGesture;
  wireGesture = null;
  preview?.remove();
  $("tip").style.display = "none";
  if (cv.hasPointerCapture(pointer)) cv.releasePointerCapture(pointer);
}
function finishWire(e) {
  if (!wireGesture || e.pointerId !== wireGesture.pointer) return;
  previewWire(e);
  const { pin, moved } = wireGesture,
    target = nearestPin(e);
  clearWireGesture();
  if (!moved) {
    connect(pin.id, pin.i);
    return;
  }
  if (!target) {
    pending = null;
    render();
    hint("Solte o fio sobre um pino para conectar");
    return;
  }
  pending = pending || pin;
  connect(target.id, target.i);
}
cv.addEventListener("pointermove", previewWire);
cv.addEventListener("pointerup", finishWire);
for (const event of ["pointercancel", "lostpointercapture"])
  cv.addEventListener(event, (e) => {
    if (wireGesture?.pointer === e.pointerId) {
      clearWireGesture();
      pending = null;
      render();
    }
  });
function connect(id, i) {
  if (project.wires.length >= 3000) {
    hint("Limite de conexões atingido");
    return;
  }
  $("tip").style.display = "none";
  if (!pending) {
    pending = { id, i };
    hint("Clique no pino de destino · Esc cancela");
    render();
    return;
  }
  const a = pending;
  pending = null;
  if (
    !(a.id === id && a.i === i) &&
    !project.wires.some(
      (w) =>
        (w.a === a.id && w.p === a.i && w.b === id && w.q === i) ||
        (w.a === id && w.p === i && w.b === a.id && w.q === a.i),
    )
  ) {
    remember();
    project.wires.push(link(a.id, a.i, id, i, color));
    save();
    hint("Conexão criada");
  } else {
    render();
    hint("Conexão cancelada");
  }
}
