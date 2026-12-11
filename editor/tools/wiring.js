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
function wires() {
  const s = $("wires");
  s.replaceChildren();
  const reserved = [],
    obstacles = routingObstacles();
  let blocked = 0;
  project.wires.forEach((w, i) => {
    if (!visibleWire(w)) return;
    const [x, y] = endpoint(w.a, w.p),
      [u, v] = endpoint(w.b, w.q);
    const points = routeConnection(w, reserved, obstacles);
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
      if (mode === "pan") return;
      e.preventDefault();
      e.stopPropagation();
      selectWire(i, e.shiftKey);
      showLayers(true);
      render();
    };
    group.append(hit);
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
  $("routingStatus").hidden = blocked === 0;
  $("routingStatus").textContent =
    blocked +
    " conexão(ões) sem passagem livre. Afaste as peças sobrepostas para acessar os bornes.";
}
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
        ".dock,.canvashead,#selection,.rotationHandle,.boardControl",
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
