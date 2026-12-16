function mechanicalLengthLimits(node) {
  const [width, height] = size(node), angle = radians(node.rotation || 0);
  const dx = Math.round(Math.cos(angle)), dy = Math.round(Math.sin(angle));
  const anchorX = node.x + width / 2 - dx * width / 2;
  const anchorY = node.y + height / 2 - dy * width / 2;
  let min = 20, max = 2000;
  const box = enclosureFor(node);
  if (box) {
    const r = enclosureInterior(box);
    const available = dx > 0 ? r.x + r.width - anchorX
      : dx < 0 ? anchorX - r.x : dy > 0 ? r.y + r.height - anchorY : anchorY - r.y;
    max = Math.min(max, available / layoutPixelsPerMm);
  }
  if (mechanicalKind(node) === 'rail') {
    for (const child of project.nodes.filter(n => n.railId === node.id)) {
      const b = bounds(child);
      const end = (b.x + b.width / 2 - anchorX) * dx + (b.y + b.height / 2 - anchorY) * dy
        + Math.abs(dx) * b.width / 2 + Math.abs(dy) * b.height / 2;
      min = Math.max(min, end / layoutPixelsPerMm);
    }
  }
  return { min, max };
}
function mechanicalLengthCandidate(node, length) {
  const dimensions = layoutDimensions(node);
  const delta = (length - dimensions.width) * layoutPixelsPerMm;
  const angle = radians(node.rotation || 0);
  const next = {
    ...node, layout: { ...dimensions, width: length },
    x: node.x + delta * (Math.cos(angle) - 1) / 2,
    y: node.y + delta * Math.sin(angle) / 2,
  };
  const box = enclosureFor(node);
  if (!validLayoutNode(next) || (box && !fitWithinEnclosure(next, box, false)) ||
    project.nodes.some(child => child.railId === node.id && !railSupportsPart(child, next))) return null;
  return next;
}
function fitMechanicalLength(node) {
  const { min, max } = mechanicalLengthLimits(node);
  const next = mechanicalLengthCandidate(node, Math.floor(max * 10) / 10);
  if (!next || max < min) { hint('Não há espaço para ajustar o comprimento nesta posição.'); return; }
  remember();
  Object.assign(node, next);
  save();
}
function attachMechanicalLengthHandle(el, node) {
  if (!['rail', 'duct'].includes(mechanicalKind(node))) return;
  const handle = document.createElement('button');
  handle.className = 'lengthResize';
  handle.type = 'button';
  handle.textContent = '↔';
  if (Math.abs(Math.sin(radians(node.rotation || 0))) > .5) handle.style.cursor = 'ns-resize';
  handle.title = 'Arraste para ajustar o comprimento';
  handle.setAttribute('aria-label', 'Ajustar comprimento de ' + displayName(node));
  handle.onpointerdown = start => {
    if (!start.isPrimary || start.button !== 0 || mode !== 'select') return;
    start.preventDefault(); start.stopPropagation();
    const previous = structuredClone(node), dimensions = layoutDimensions(node);
    const limits = mechanicalLengthLimits(node), angle = radians(node.rotation || 0);
    let finished = false;
    handle.setPointerCapture(start.pointerId);
    function move(e) {
      if (e.pointerId !== start.pointerId) return;
      const delta = ((e.clientX - start.clientX) * Math.cos(angle) +
        (e.clientY - start.clientY) * Math.sin(angle)) / scale / layoutPixelsPerMm;
      const length = Math.max(limits.min, Math.min(limits.max, Math.round(dimensions.width + delta)));
      const next = mechanicalLengthCandidate(previous, length);
      if (!next) return;
      Object.assign(node, next);
      const [width, height] = size(node);
      Object.assign(el.style, { left: node.x + 'px', top: node.y + 'px', width: width + 'px', height: height + 'px' });
      el.querySelector('img').src = componentImage(node);
      updateNodeAnnotation(node);
      const label = $('annotations').querySelector('[data-node="' + node.id + '"] .layoutSize');
      if (label) label.textContent = length + ' × ' + dimensions.height + ' mm';
      const r = cv.getBoundingClientRect();
      $('tip').textContent = 'Comprimento: ' + Number(length.toFixed(1)) + ' mm';
      Object.assign($('tip').style, { display: 'block', left: e.clientX - r.left + 12 + 'px', top: e.clientY - r.top - 28 + 'px' });
      wires();
    }
    function finish(e, commit) {
      if (finished || e.pointerId !== start.pointerId) return;
      if (commit) move(e);
      finished = true;
      const next = structuredClone(node);
      for (const key of Object.keys(node)) delete node[key];
      Object.assign(node, previous);
      $('tip').style.display = 'none';
      window.removeEventListener('keydown', escape, true);
      handle.onpointermove = handle.onpointerup = handle.onpointercancel = handle.onlostpointercapture = null;
      if (handle.hasPointerCapture(start.pointerId)) handle.releasePointerCapture(start.pointerId);
      if (commit && Math.abs(layoutDimensions(next).width - dimensions.width) > .001) {
        remember(); Object.assign(node, next); save();
      } else render();
    }
    function escape(e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); finish(start, false); }
    }
    window.addEventListener('keydown', escape, true);
    handle.onpointermove = move;
    handle.onpointerup = e => finish(e, true);
    handle.onpointercancel = handle.onlostpointercapture = e => finish(e, false);
  };
  el.append(handle);
}
