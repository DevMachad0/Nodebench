function normalizedAngle(angle) {
  return ((angle % 360) + 360) % 360;
}
function rotateNodes() {
  const nodes = selectedNodes().filter(canRotateLayoutNode);
  if (!nodes.length) {
    hint(
      "Caixas ficam alinhadas à montagem. Solte as peças do trilho antes de girá-lo.",
    );
    return;
  }
  dialog(
    '<h2>Ângulo da seleção</h2><form id="angleForm"><label>Ângulo em graus<input id="angle" type="number" step="any" required></label><button class="ok">Aplicar</button></form>',
  );
  $("angle").value = Number((nodes[0].rotation || 0).toFixed(2));
  $("angle").select();
  $("angleForm").onsubmit = (e) => {
    e.preventDefault();
    const angle = normalizedAngle($("angle").valueAsNumber);
    if (!Number.isFinite(angle)) return;
    if (nodes.some((node) => (node.rotation || 0) !== angle)) {
      remember();
      for (const node of nodes) applyLayoutRotation(node, angle);
      save();
    }
    $("modal").close();
  };
}
function attachRotationHandle(el, node) {
  if (!canRotateLayoutNode(node)) return;
  const handle = document.createElement("button");
  handle.className = "rotationHandle";
  handle.type = "button";
  handle.textContent = "↻";
  handle.title = "Arraste para girar · R para digitar o ângulo";
  handle.setAttribute("aria-label", "Girar " + displayName(node));
  if (!mechanicalKind(node)) {
    const visual = componentVisualBox(node), [width] = size(node), gap = 12 * visualScale(node);
    handle.style.top = visual.y - gap + "px";
    handle.style.right = width - visual.x - visual.width - gap + "px";
  }
  handle.onkeydown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      rotateNodes();
    }
  };
  handle.onpointerdown = (start) => {
    if (!start.isPrimary || start.button !== 0 || mode !== "select") return;
    start.stopPropagation();
    start.preventDefault();
    const [width, height] = size(node),
      cx = node.x + width / 2,
      cy = node.y + height / 2;
    const angleAt = (e) => {
      const [x, y] = pointerPosition(e);
      return (Math.atan2(y - cy, x - cx) * 180) / Math.PI;
    };
    const initial = angleAt(start),
      previous = node.rotation || 0;
    const label = $("tip");
    let finished = false;
    handle.setPointerCapture(start.pointerId);
    function move(e) {
      if (e.pointerId !== start.pointerId) return;
      let angle = normalizedAngle(previous + angleAt(e) - initial);
      if (mechanicalKind(node)) angle = Math.round(angle / 90) * 90;
      node.rotation = angle;
      el.style.transform = "rotate(" + angle + "deg)";
      updateNodeAnnotation(node);
      wires();
      const rect = cv.getBoundingClientRect();
      label.textContent = angle.toFixed(1) + "°";
      Object.assign(label.style, {
        display: "block",
        left: e.clientX - rect.left + 12 + "px",
        top: e.clientY - rect.top - 28 + "px",
      });
    }
    function finish(e, commit) {
      if (finished || e.pointerId !== start.pointerId) return;
      if (commit) move(e);
      finished = true;
      const finalAngle = node.rotation || 0;
      node.rotation = previous;
      label.style.display = "none";
      window.removeEventListener("keydown", escape, true);
      handle.onpointermove =
        handle.onpointerup =
        handle.onpointercancel =
        handle.onlostpointercapture =
          null;
      if (handle.hasPointerCapture(start.pointerId))
        handle.releasePointerCapture(start.pointerId);
      if (commit && Math.abs(finalAngle - previous) > 0.00001) {
        remember();
        applyLayoutRotation(node, finalAngle);
        save();
      } else render();
    }
    function escape(e) {
      if (e.key === "Escape") {
        e.stopImmediatePropagation();
        finish(start, false);
      }
    }
    window.addEventListener("keydown", escape, true);
    handle.onpointermove = move;
    handle.onpointerup = (e) => finish(e, true);
    handle.onpointercancel = handle.onlostpointercapture = (e) =>
      finish(e, false);
  };
  el.append(handle);
}
