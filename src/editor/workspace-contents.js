let contentRequest = 0;
function contentBytes(bytes) {
  return bytes >= 1048576 ? (bytes / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.ceil(bytes / 1024)) + ' KB';
}
function contentType(file) {
  return file.mimeType.startsWith('video/') ? 'VÍDEO' : file.mimeType === 'application/pdf' ? 'PDF'
    : file.mimeType.startsWith('image/') ? 'IMAGEM' : file.mimeType.startsWith('audio/') ? 'ÁUDIO' : 'DOCUMENTO';
}
async function loadWsContents() {
  const token = ++contentRequest, s = ws.contents;
  $('wsContentStatus').textContent = 'Carregando conteúdos...';
  try {
    const result = await api(`/api/contents?page=${s.page}&search=${encodeURIComponent(s.search)}`);
    if (token !== contentRequest) return;
    $('wsContentStatus').textContent = ws.user.role === 'admin' ? 'Publique materiais e escolha quais alunos terão acesso.' : 'Materiais disponibilizados para você pelo administrador.';
    const list = $('wsContentList'); list.replaceChildren();
    if (!result.items.length) {
      const empty = document.createElement('p'); empty.className = 'content-empty';
      empty.textContent = s.search ? 'Nenhum conteúdo encontrado para esta busca.' : 'Nenhum conteúdo disponível por enquanto.'; list.append(empty);
    }
    for (const record of result.items) {
      const card = document.createElement('article'); card.className = 'content-card';
      card.innerHTML = `<div class="content-card-top"><span class="content-mark">▤</span><span class="ws-muted">${formatDate(record.createdAt)}</span></div>
        <h2>${escapeHtml(record.title)}</h2><p class="content-description">${escapeHtml(record.description)}</p>
        <div class="content-tags">${[...new Set(record.attachments.map(contentType))].map(type => `<span class="ws-badge">${type}</span>`).join('')}<span class="ws-muted">${record.attachments.length} anexo(s)</span></div>
        ${ws.user.role === 'admin' ? `<p class="ws-muted">${record.audience === 'all' ? 'Todos os alunos' : record.recipientIds.length + ' aluno(s) selecionado(s)'}</p>` : ''}
        <div class="content-actions"><button class="ws-btn primary" type="button" data-open>Acessar conteúdo</button>${ws.user.role === 'admin' ? '<button class="ws-btn small" type="button" data-edit>Editar</button><button class="ws-btn small danger" type="button" data-delete>Excluir</button>' : ''}</div>`;
      card.querySelector('[data-open]').onclick = () => openWsContent(record.id);
      if (ws.user.role === 'admin') {
        card.querySelector('[data-edit]').onclick = () => editWsContent(record.id);
        card.querySelector('[data-delete]').onclick = () => deleteWsContent(record);
      }
      list.append(card);
    }
    wsPager($('wsContentPager'), result, page => { s.page = page; loadWsContents(); });
  } catch (error) { if (token === contentRequest && !wsAuthGuard(error)) $('wsContentStatus').textContent = error.message; }
}
async function editWsContent(id) {
  if (ws.user?.role !== 'admin') return;
  const host = $('wsContentEditor'); host.hidden = false; host.textContent = 'Carregando formulário...';
  $('wsContentDetails').hidden = true;
  try {
    const [{ items: students }, result] = await Promise.all([api('/api/contents/recipients'), id ? api('/api/contents/' + id) : Promise.resolve({ content: null })]);
    const record = result.content;
    host.innerHTML = `<div class="content-editor"><div class="ws-section-head"><h2>${record ? 'Editar conteúdo' : 'Novo conteúdo'}</h2><button class="ws-btn small" type="button" data-cancel>Fechar</button></div>
      <form id="wsContentForm" class="ws-formgrid">
      <label>Título<input name="title" maxlength="160" required placeholder="Ex.: Aula 01 — Introdução ao Arduino"></label>
      <label>Descrição<textarea name="description" rows="3" maxlength="5000" required placeholder="Explique o conteúdo e como utilizar os materiais."></textarea></label>
      <div class="content-form-columns"><div><label>Quem receberá este conteúdo?<select name="audience"><option value="all">Todos os alunos</option><option value="selected">Selecionar alunos</option></select></label>
      <div id="wsContentRecipientFields" hidden><label>Buscar aluno<input type="search" id="wsContentRecipientSearch" placeholder="Nome ou e-mail"></label>
      <label>Alunos destinatários<select name="recipientIds" multiple size="6" aria-label="Alunos destinatários"></select></label>
      <p class="ws-muted">Use Ctrl (ou ⌘) para selecionar vários alunos. <span id="wsContentSelectedCount"></span></p></div></div>
      <div><label>${record ? 'Adicionar anexos' : 'Anexos'}<input type="file" name="files" multiple ${record ? '' : 'required'} accept=".pdf,.doc,.docx,.odt,.txt,.ppt,.pptx,.xls,.xlsx,.mp4,.webm,.mov,.m4v,.mp3,.ogg,.png,.jpg,.jpeg"></label>
      <p class="ws-muted">Até 10 arquivos por envio, 500 MB por arquivo e 1 GB no total. Vídeos, PDFs, documentos, planilhas, apresentações e imagens.</p>
      <ul class="content-file-names" data-file-names></ul>
      ${record ? `<p class="ws-muted">Anexos publicados:</p><ul class="content-file-names">${record.attachments.map(file => `<li>${escapeHtml(file.originalName)}</li>`).join('')}</ul>` : ''}</div></div>
      <p class="ws-error" role="alert"></p><p class="ws-muted" data-upload-status role="status"></p>
      <div class="content-actions"><button class="ws-btn primary" type="submit">${record ? 'Salvar alterações' : 'Publicar conteúdo'}</button><button class="ws-btn" type="button" data-cancel>Cancelar</button></div></form></div>`;
    const form = $('wsContentForm'), field = name => form.elements.namedItem(name);
    field('title').value = record?.title ?? ''; field('description').value = record?.description ?? ''; field('audience').value = record?.audience ?? 'all';
    for (const student of students) {
      const option = document.createElement('option'); option.value = student.id; option.textContent = `${student.name} · ${student.email}`;
      option.selected = record?.recipientIds.includes(student.id) ?? false; field('recipientIds').append(option);
    }
    const syncAudience = () => {
      $('wsContentRecipientFields').hidden = field('audience').value !== 'selected';
      $('wsContentSelectedCount').textContent = field('recipientIds').selectedOptions.length + ' selecionado(s).';
    };
    field('audience').onchange = field('recipientIds').onchange = syncAudience; syncAudience();
    $('wsContentRecipientSearch').oninput = e => {
      for (const option of field('recipientIds').options) option.hidden = !option.textContent.toLocaleLowerCase().includes(e.target.value.toLocaleLowerCase());
    };
    field('files').onchange = () => {
      const list = form.querySelector('[data-file-names]'); list.replaceChildren();
      for (const file of field('files').files) { const li = document.createElement('li'); li.textContent = file.name + ' · ' + contentBytes(file.size); list.append(li); }
    };
    host.querySelectorAll('[data-cancel]').forEach(button => button.onclick = () => { host.hidden = true; host.replaceChildren(); });
    form.onsubmit = async event => {
      event.preventDefault();
      const error = form.querySelector('.ws-error'), status = form.querySelector('[data-upload-status]'); error.textContent = '';
      const ids = [...field('recipientIds').selectedOptions].map(option => option.value);
      if (field('audience').value === 'selected' && !ids.length) { error.textContent = 'Selecione pelo menos um aluno.'; return; }
      const files = [...field('files').files];
      if (files.length > 10 || files.some(file => file.size > 500 * 1024 * 1024) || files.reduce((sum, file) => sum + file.size, 0) > 1024 * 1024 * 1024) {
        error.textContent = 'Limite: 10 arquivos, 500 MB por arquivo e 1 GB por envio.'; return;
      }
      const body = new FormData();
      for (const name of ['title', 'description', 'audience']) body.set(name, field(name).value);
      body.set('recipientIds', JSON.stringify(ids)); for (const file of files) body.append('files', file);
      const buttons = [...host.querySelectorAll('button')]; buttons.forEach(button => button.disabled = true);
      status.textContent = files.length ? 'Enviando arquivos... Aguarde a conclusão para sair desta página.' : 'Salvando alterações...';
      try {
        await api('/api/contents' + (id ? '/' + id : ''), { method: id ? 'PUT' : 'POST', body });
        host.hidden = true; host.replaceChildren(); ws.contents.page = 1;
        await loadWsContents(); hint(record ? 'Conteúdo atualizado' : 'Conteúdo publicado');
      } catch (failure) { buttons.forEach(button => button.disabled = false); status.textContent = ''; if (!wsAuthGuard(failure)) error.textContent = failure.message; }
    };
    host.scrollIntoView({ behavior: 'smooth', block: 'start' }); field('title').focus();
  } catch (error) { host.textContent = error.message; wsAuthGuard(error); }
}
async function openWsContent(id) {
  const host = $('wsContentDetails'); $('wsContentEditor').hidden = true; host.hidden = false; host.textContent = 'Carregando conteúdo...';
  try {
    const { content } = await api('/api/contents/' + id);
    host.innerHTML = `<div class="content-details"><div class="ws-section-head"><h2>${escapeHtml(content.title)}</h2><button class="ws-btn small" type="button" data-close>Fechar</button></div><p class="content-full-description">${escapeHtml(content.description)}</p><div class="content-attachments"></div></div>`;
    host.querySelector('[data-close]').onclick = () => { host.hidden = true; host.replaceChildren(); };
    for (const file of content.attachments) {
      if (!/^\/attachments\/[a-f0-9]{24}\/[^/]+$/i.test(file.url)) continue;
      const article = document.createElement('article'); article.className = 'content-attachment';
      article.innerHTML = `<div class="content-file-head"><div><span class="ws-badge">${contentType(file)}</span><h3>${escapeHtml(file.originalName)}</h3><small class="ws-muted">${contentBytes(file.size)}</small></div><div class="content-actions"><a class="ws-btn small" target="_blank" rel="noopener" href="${escapeHtml(file.url)}">Abrir arquivo</a><a class="ws-btn primary small" href="${escapeHtml(file.url)}?download=1" download>Baixar</a></div></div>`;
      let preview;
      if (file.mimeType.startsWith('video/')) { preview = document.createElement('video'); preview.controls = true; preview.preload = 'metadata'; }
      else if (file.mimeType === 'application/pdf') { preview = document.createElement('iframe'); preview.title = file.originalName; preview.loading = 'lazy'; }
      else if (file.mimeType.startsWith('image/')) { preview = document.createElement('img'); preview.alt = file.originalName; preview.loading = 'lazy'; }
      else if (file.mimeType.startsWith('audio/')) { preview = document.createElement('audio'); preview.controls = true; preview.preload = 'none'; }
      if (preview) { preview.src = file.url; preview.className = 'content-preview'; article.append(preview); }
      else { const note = document.createElement('p'); note.className = 'ws-muted'; note.textContent = 'Baixe este documento para abrir no aplicativo compatível do seu dispositivo.'; article.append(note); }
      host.querySelector('.content-attachments').append(article);
    }
    host.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (error) { host.textContent = error.message; wsAuthGuard(error); }
}
async function deleteWsContent(record) {
  if (!confirm(`Excluir "${record.title}" e todos os seus anexos?`)) return;
  try { await api('/api/contents/' + record.id, { method: 'DELETE' }); $('wsContentDetails').hidden = $('wsContentEditor').hidden = true; await loadWsContents(); }
  catch (error) { if (!wsAuthGuard(error)) hint(error.message); }
}
$('wsNewContent').onclick = () => editWsContent();
$('wsContentSearch').oninput = () => {
  clearTimeout($('wsContentSearch').searchTimer);
  $('wsContentSearch').searchTimer = setTimeout(() => { ws.contents.search = $('wsContentSearch').value.trim(); ws.contents.page = 1; loadWsContents(); }, 260);
};
