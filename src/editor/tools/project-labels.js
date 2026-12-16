function editProjectLabel(node) {
  const el = [...$('nodes').children].find(el => el.dataset.id === node.id);
  if (!el || el.querySelector('textarea')) return;
  const text = el.querySelector('.projectLabelText');
  const input = document.createElement('textarea');
  input.className = 'projectLabelInput';
  input.setAttribute('aria-label', 'Texto da etiqueta');
  input.maxLength = 80;
  input.value = node.label || 'Etiqueta';
  let finished = false;
  const finish = (apply) => {
    if (finished) return;
    finished = true;
    const next = input.value.trim() || 'Etiqueta';
    if (apply && next !== (node.label || 'Etiqueta')) {
      remember();
      node.label = next;
      // Keep the edited label inside its parent if the new text is wider.
      const box = enclosureFor(node);
      if (box && !fitWithinEnclosure(node, box)) detachEnclosure(node);
      save();
    } else render();
  };
  input.onpointerdown = e => e.stopPropagation();
  input.onkeydown = e => {
    e.stopPropagation();
    if (e.key === 'Escape') { e.preventDefault(); finish(false); }
    else if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); finish(true); }
  };
  input.onblur = () => finish(true);
  text.replaceChildren(input);
  input.focus();
  input.select();
}
function renderProjectLabel(el, node) {
  el.classList.add('projectLabel');
  el.style.zIndex = '3';
  el.style.setProperty('--label-scale', node.sizeScale ?? 1);
  const text = document.createElement('div');
  text.className = 'projectLabelText';
  text.textContent = node.label || 'Etiqueta';
  text.title = 'Arraste para mover · Duplo clique ou F2 para editar';
  el.append(text);
  el.onpointerdown = e => selectForDrag(e, node);
  el.ondblclick = e => { e.stopPropagation(); editProjectLabel(node); };
  attachRotationHandle(el, node);
}
$('addLabel').onclick = () => {
  if (project.nodes.length >= 150) { hint('Limite da bancada atingido'); return; }
  add('project-label');
  editProjectLabel(selectedNodes()[0]);
};
