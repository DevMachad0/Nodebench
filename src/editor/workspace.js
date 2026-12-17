/*
 * Workspace unificado do Nodebench:
 * - Menu lateral retrátil persistente entre Painel (Visão geral, Projetos, Usuários, Minha conta) e Editor (Bancada).
 * - Transições suaves sem recarregar a página.
 * - Painel deslizante animado (slide-over drawer) com detalhes e edição do projeto, sincronizado em tempo real com a bancada.
 */
const ws = {
  user: null,
  view: "overview",
  drawerProjectId: null,
  projects: { page: 1, search: "", scope: "mine", sort: "updated" },
  users: { page: 1, search: "", role: "", status: "" },
  contents: { page: 1, search: '' },
};

const wsMeta = {
  contents: { eyebrow: 'MATERIAIS DE APOIO', title: 'Conteúdos', subtitle: 'Documentos, vídeos e materiais compartilhados para suas aulas' },
  overview: { eyebrow: "PAINEL", title: "Visão geral", subtitle: "Resumo dos projetos e atividades no banco de dados" },
  projects: { eyebrow: "BANCO DE DADOS", title: "Projetos", subtitle: "Gerencie, visualize detalhes ou abra qualquer circuito na bancada" },
  users: { eyebrow: "ADMINISTRAÇÃO", title: "Usuários", subtitle: "Cadastro, permissões e redefinição de senha" },
  account: { eyebrow: "PERFIL", title: "Minha conta", subtitle: "Informações da sua conta e alteração de senha" },
};

const wsProjectSvg = `<svg class="rail-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/></svg>`;

function wsDebounce(fn, ms = 260) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
}

function wsRoleBadges(user) {
  let html = `<span class="ws-badge ${user.role}">${roleLabels[user.role] ?? user.role}</span>`;
  if (!user.active) html += `<span class="ws-badge off">Desativado</span>`;
  if (user.mustChangePassword) html += `<span class="ws-badge warn">Senha provisória</span>`;
  return `<div class="ws-badgegroup">${html}</div>`;
}

function wsPager(el, { page, limit, total }, onPage) {
  const pages = Math.max(1, Math.ceil(total / limit));
  el.innerHTML = `<span>${total} registro(s) · página ${page} de ${pages}</span>
    <button class="ws-btn small" data-p="${page - 1}" ${page <= 1 ? "disabled" : ""} type="button">Anterior</button>
    <button class="ws-btn small" data-p="${page + 1}" ${page >= pages ? "disabled" : ""} type="button">Próxima</button>`;
  el.querySelectorAll("button").forEach((b) => (b.onclick = () => onPage(Number(b.dataset.p))));
}

function wsAuthGuard(error) {
  if (error.code === "UNAUTHENTICATED") goToLogin();
  else if (error.code === "PASSWORD_CHANGE_REQUIRED") location.href = "login.html";
  else return false;
  return true;
}

// ---------------------------------------------------------------- navegação unificada

function setMobileRail(open) {
  $("appRail").classList.toggle("mobile-open", open);
  $("railBackdrop").hidden = !open;
}

$("railToggle").onclick = () => {
  if (window.innerWidth <= 960) {
    setMobileRail(!$("appRail").classList.contains("mobile-open"));
  } else {
    $("appRail").classList.toggle("collapsed");
  }
};
$("railBackdrop").onclick = () => setMobileRail(false);
$("brandLink").onclick = (event) => {
  if (!cloud.enabled) return;
  event.preventDefault();
  setView("overview");
};

async function setView(name, { projectId, createNew } = {}) {
  if (!cloud.enabled) return;
  if (name === "users" && ws.user?.role !== "admin") name = "overview";
  setMobileRail(false);

  // Ao sair do editor com alterações pendentes, sincroniza em segundo plano antes de atualizar listas.
  if (ws.view === "editor" && name !== "editor" && cloud.dirty && cloud.id) {
    await saveToCloud();
  }

  ws.view = name;
  const isEditor = name === "editor";

  document.body.classList.toggle("mode-editor", isEditor);
  document.body.classList.toggle("mode-workspace", !isEditor);
  $("workspaceView").hidden = isEditor;
  $("appRail").classList.toggle("collapsed", isEditor);

  document.querySelectorAll("#appRail .rail-item").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === name);
  });

  $("wsNewProjectTop").hidden = isEditor || name === "users" || name === "account" || name === 'contents';
  $("wsNewUserTop").hidden = name !== "users";
  $("editorAppName").textContent = isEditor ? "Bancada de circuitos" : (wsMeta[name]?.title ?? "Painel");

  if (isEditor) {
    if (projectId) {
      await openCloudProject(projectId);
    } else if (createNew) {
      await createCloudProject("Novo projeto", { schemaVersion: projectSchemaVersion, name: "Novo projeto", nodes: [], wires: [] });
    } else if (!cloud.id) {
      try {
        const list = await api("/api/projects?limit=1");
        if (list.items.length) await openCloudProject(list.items[0].id);
        else await createCloudProject("Novo projeto", { schemaVersion: projectSchemaVersion, name: "Novo projeto", nodes: [], wires: [] });
      } catch (error) {
        setCanvasLoading(false);
        if (!wsAuthGuard(error)) hint(error.message);
      }
    } else {
      setCanvasLoading(false);
      syncCloudUi();
      requestAnimationFrame(() => fit());
    }
    return;
  }

  // Atualiza URL sem recarregar
  const url = new URL(location.href);
  url.searchParams.delete("project");
  url.searchParams.delete("novo");
  url.searchParams.set("view", name);
  history.replaceState(null, "", url);

  const meta = wsMeta[name] ?? wsMeta.overview;
  $("wsEyebrow").textContent = meta.eyebrow;
  $("wsTitle").textContent = meta.title;
  $("wsSubtitle").textContent = meta.subtitle;
  document.querySelectorAll("[data-ws-panel]").forEach((p) => (p.hidden = p.dataset.wsPanel !== name));

  ({ overview: loadWsOverview, projects: loadWsProjects, users: loadWsUsers, account: loadWsAccount, contents: loadWsContents })[name]?.();
}

document.querySelectorAll("#appRail .rail-item").forEach((btn) => {
  btn.onclick = () => setView(btn.dataset.view);
});
$("wsSeeAllProjects").onclick = () => setView("projects");

async function refreshWorkspaceCounts() {
  try {
    const stats = await api("/api/stats");
    const projTotal = ws.user?.role === "admin" ? stats.projects.total : stats.projects.mine;
    $("railProjectsCount").textContent = projTotal;
    $("railProjectsCount").hidden = false;
    if (stats.users) {
      $("railUsersCount").textContent = stats.users.total;
      $("railUsersCount").hidden = false;
    }
    return stats;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------- Visão geral

async function loadWsOverview() {
  try {
    const [stats, recent] = await Promise.all([
      api("/api/stats"),
      api(`/api/projects?limit=6&scope=${ws.user.role === "admin" ? "all" : "mine"}`),
    ]);
    const projTotal = ws.user.role === "admin" ? stats.projects.total : stats.projects.mine;
    $("railProjectsCount").textContent = projTotal;
    $("railProjectsCount").hidden = false;
    if (stats.users) {
      $("railUsersCount").textContent = stats.users.total;
      $("railUsersCount").hidden = false;
    }
    const cards = [
      { label: "Meus projetos", value: stats.projects.mine, caption: "Salvos na sua conta", dot: "" },
    ];
    if (stats.users) {
      cards.push(
        { label: "Projetos no banco", value: stats.projects.total, caption: "Total de todos os usuários", dot: "blue" },
        { label: "Usuários ativos", value: stats.users.total - stats.users.inactive, caption: `${stats.users.admins} admin · ${stats.users.alunos} aluno(s)`, dot: "" },
        { label: "Troca de senha", value: stats.users.pendingPassword, caption: `${stats.users.inactive} conta(s) desativada(s)`, dot: stats.users.pendingPassword ? "amber" : "" },
      );
    }
    $("wsStatCards").innerHTML = cards
      .map((c) => `<div class="ws-statcard">
        <div class="ws-stathead"><span>${c.label}</span><span class="ws-dot ${c.dot}"></span></div>
        <strong>${Number(c.value) || 0}</strong>
        <small>${c.caption}</small>
      </div>`)
      .join("");
    renderWsProjectRows($("wsRecentTable"), recent.items, ws.user.role === "admin");
  } catch (error) {
    if (!wsAuthGuard(error)) $("wsStatCards").innerHTML = `<p class="ws-error">${escapeHtml(error.message)}</p>`;
  }
}

// ---------------------------------------------------------------- Projetos

function renderWsProjectRows(table, items, showOwner) {
  table.innerHTML = `<thead><tr>
    <th>Projeto</th>
    ${showOwner ? "<th>Responsável</th>" : ""}
    <th>Montagem</th>
    <th>Atualizado em</th>
    <th></th>
  </tr></thead>
  <tbody>${
    items.length
      ? items.map((p) => `<tr class="clickable ${p.id === cloud.id ? "active-row" : ""}" data-row-id="${p.id}">
          <td>
            <div class="ws-cell-main">
              <span class="ws-proj-icon">${wsProjectSvg}</span>
              <div class="ws-cell-text">
                <strong>${escapeHtml(p.name)}${p.id === cloud.id ? ' <span class="ws-badge">Aberto</span>' : ""}</strong>
                <span class="sub">${p.description ? escapeHtml(p.description) : `Criado em ${formatDate(p.createdAt)}`}</span>
              </div>
            </div>
          </td>
          ${showOwner ? `<td>
            <div class="ws-cell-main">
              <span class="ws-avatar sm">${escapeHtml(userInitials(p.owner?.name ?? "?"))}</span>
              <div class="ws-cell-text">
                <strong>${escapeHtml(p.owner?.name ?? "—")}</strong>
                <span class="sub">${escapeHtml(p.owner?.email ?? "")}</span>
              </div>
            </div>
          </td>` : ""}
          <td><span class="ws-metric">${p.nodes} peças · ${p.wires} fios</span></td>
          <td class="ws-date">${formatDate(p.updatedAt)}</td>
          <td class="actions">
            <button class="ws-btn small primary" data-act="open" data-id="${p.id}" type="button">Abrir</button>
            <button class="ws-btn small" data-act="details" data-id="${p.id}" type="button">Editar</button>
            <button class="ws-btn small danger" data-act="delete" data-id="${p.id}" data-name="${escapeHtml(p.name)}" type="button">Excluir</button>
          </td>
        </tr>`).join("")
      : `<tr><td class="ws-emptyrow" colspan="${showOwner ? 5 : 4}">Nenhum projeto encontrado no banco de dados.</td></tr>`
  }</tbody>`;

  table.querySelectorAll("tbody tr[data-row-id]").forEach((row) => {
    row.onclick = (event) => {
      if (event.target.closest("button")) return;
      openProjectDrawer(row.dataset.rowId);
    };
  });
  table.querySelectorAll("[data-act=open]").forEach((b) => {
    b.onclick = () => {
      closeProjectDrawer();
      setView("editor", { projectId: b.dataset.id });
    };
  });
  table.querySelectorAll("[data-act=details]").forEach((b) => {
    b.onclick = () => openProjectDrawer(b.dataset.id);
  });
  table.querySelectorAll("[data-act=delete]").forEach((b) => {
    b.onclick = () => deleteWsProject(b.dataset.id, b.dataset.name);
  });
}

async function loadWsProjects() {
  const s = ws.projects;
  const query = new URLSearchParams({ page: s.page, search: s.search, scope: s.scope, sort: s.sort });
  try {
    const result = await api("/api/projects?" + query);
    renderWsProjectRows($("wsProjectTable"), result.items, ws.user.role === "admin" && s.scope === "all");
    wsPager($("wsProjectPager"), result, (page) => ((s.page = page), loadWsProjects()));
  } catch (error) {
    if (!wsAuthGuard(error)) $("wsProjectTable").innerHTML = `<tr><td class="ws-error">${escapeHtml(error.message)}</td></tr>`;
  }
}

function openNewProjectModal() {
  dialog(`<h2>Novo projeto</h2>
    <form id="wsCreateProjectForm" class="ws-formgrid">
      <label>Nome do projeto <input name="name" maxlength="120" required placeholder="Ex.: Controlador de temperatura"></label>
      <label>Descrição (opcional) <textarea name="description" maxlength="500" rows="3" placeholder="Resumo do circuito ou objetivo da aula"></textarea></label>
      <p class="ws-error" role="alert"></p>
      <button class="ws-btn primary" type="submit">Criar e abrir na bancada</button>
    </form>`);
  $("wsCreateProjectForm").onsubmit = async (event) => {
    event.preventDefault();
    const form = event.target;
    const btn = event.submitter;
    const name = form.name.value.trim();
    const description = form.description.value.trim();
    if (!name) return;
    btn.disabled = true;
    try {
      const { project: record } = await api("/api/projects", {
        method: "POST",
        body: { name, description, data: { schemaVersion: projectSchemaVersion, name, nodes: [], wires: [] } },
      });
      $("modal").close();
      closeProjectDrawer();
      refreshWorkspaceCounts();
      await setView("editor", { projectId: record.id });
    } catch (error) {
      btn.disabled = false;
      if (!wsAuthGuard(error)) form.querySelector(".ws-error").textContent = error.message;
    }
  };
}

$("railNewProject").onclick = openNewProjectModal;
$("wsNewProjectTop").onclick = openNewProjectModal;

async function deleteWsProject(id, name) {
  if (!confirm(`Excluir o projeto "${name}"? Esta ação não pode ser desfeita.`)) return;
  try {
    await api("/api/projects/" + id, { method: "DELETE" });
    if (cloud.id === id) {
      cloud.id = null;
      cloud.description = "";
      project = emptyProject();
      render();
      syncCloudUi();
    }
    if (ws.drawerProjectId === id) closeProjectDrawer();
    refreshWorkspaceCounts();
    if (ws.view === "projects") loadWsProjects();
    if (ws.view === "overview") loadWsOverview();
    if (ws.view === "editor") setView("projects");
  } catch (error) {
    if (!wsAuthGuard(error)) alert(error.message);
  }
}

$("wsProjectSearch").oninput = wsDebounce(() => {
  ws.projects.search = $("wsProjectSearch").value.trim();
  ws.projects.page = 1;
  loadWsProjects();
});
$("wsProjectScopeGroup").querySelectorAll("button").forEach((btn) => {
  btn.onclick = () => {
    ws.projects.scope = btn.dataset.scope;
    ws.projects.page = 1;
    $("wsProjectScopeGroup").querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === btn));
    loadWsProjects();
  };
});
$("wsProjectSort").onchange = () => ((ws.projects.sort = $("wsProjectSort").value), (ws.projects.page = 1), loadWsProjects());

// ---------------------------------------------------------------- Painel deslizante animado do projeto (Drawer)

function closeProjectDrawer() {
  ws.drawerProjectId = null;
  $("projectDrawer").classList.remove("open");
  $("projectDrawer").setAttribute("aria-hidden", "true");
  $("drawerBackdrop").classList.remove("open");
  setTimeout(() => {
    if (!$("projectDrawer").classList.contains("open")) $("drawerBackdrop").hidden = true;
  }, 260);
}

$("drawerClose").onclick = closeProjectDrawer;
$("drawerBackdrop").onclick = closeProjectDrawer;
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && $("projectDrawer").classList.contains("open")) closeProjectDrawer();
});

$("projectDetailsBtn").onclick = () => {
  if (cloud.id) openProjectDrawer(cloud.id);
};

async function openProjectDrawer(id) {
  ws.drawerProjectId = id;
  $("drawerTitle").textContent = "Carregando...";
  $("drawerBody").innerHTML = `<div class="drawer-loading"><div class="spinner"></div><span>Buscando informações do projeto...</span></div>`;
  $("drawerFoot").innerHTML = "";
  $("drawerBackdrop").hidden = false;
  requestAnimationFrame(() => {
    $("drawerBackdrop").classList.add("open");
    $("projectDrawer").classList.add("open");
    $("projectDrawer").setAttribute("aria-hidden", "false");
  });

  try {
    // Se for o projeto aberto no editor e houver alterações pendentes, salva primeiro para o drawer refletir o estado real.
    if (cloud.id === id && cloud.dirty) await saveToCloud();
    const { project: record } = await api("/api/projects/" + encodeURIComponent(id));
    if (ws.drawerProjectId !== id) return;

    const kinds = {};
    for (const node of record.data?.nodes ?? []) kinds[node.key] = (kinds[node.key] ?? 0) + 1;
    const partRows = Object.entries(kinds)
      .sort((a, b) => b[1] - a[1])
      .map(([key, count]) => {
        const label = (typeof models !== "undefined" && models[key]?.name) ? models[key].name : key;
        return `<div class="drawer-partrow"><span>${escapeHtml(label)}</span><code>× ${count}</code></div>`;
      })
      .join("") || `<p class="ws-muted">Nenhum componente adicionado ainda.</p>`;

    const isCurrentInEditor = ws.view === "editor" && cloud.id === id;
    $("drawerTitle").textContent = record.name;
    $("drawerBody").innerHTML = `
      <div class="drawer-kpis">
        <div class="drawer-kpi"><span>Componentes</span><strong>${record.nodes}</strong></div>
        <div class="drawer-kpi"><span>Conexões / fios</span><strong>${record.wires}</strong></div>
      </div>

      <div class="drawer-meta-card">
        <div class="ws-cell-main">
          <span class="ws-avatar sm">${escapeHtml(userInitials(record.owner?.name ?? "?"))}</span>
          <div class="ws-cell-text">
            <strong>${escapeHtml(record.owner?.name ?? "—")}</strong>
            <span class="sub">${escapeHtml(record.owner?.email ?? "")}</span>
          </div>
        </div>
        <div class="drawer-dates">
          <div><span>Criado em</span><strong>${formatDate(record.createdAt)}</strong></div>
          <div><span>Última edição</span><strong>${formatDate(record.updatedAt)}</strong></div>
        </div>
      </div>

      <form id="drawerEditForm" class="ws-formgrid">
        <label>Nome do projeto
          <input name="name" maxlength="120" required value="${escapeHtml(record.name)}" />
        </label>
        <label>Descrição
          <textarea name="description" maxlength="500" rows="3" placeholder="Adicione anotações ou objetivo do circuito...">${escapeHtml(record.description ?? "")}</textarea>
        </label>
        <p class="ws-error" id="drawerMsg" role="alert"></p>
      </form>

      <div class="drawer-parts">
        <h3>Componentes utilizados (${record.nodes})</h3>
        <div class="drawer-partlist">${partRows}</div>
      </div>
    `;

    $("drawerFoot").innerHTML = `
      <button class="ws-btn danger small" id="drawerDeleteBtn" type="button">Excluir</button>
      <span class="spacer"></span>
      <button class="ws-btn" id="drawerSaveBtn" type="button">Salvar alterações</button>
      ${isCurrentInEditor ? "" : `<button class="ws-btn primary" id="drawerOpenBtn" type="button">Abrir na bancada</button>`}
    `;

    const submitEdit = async () => {
      const form = $("drawerEditForm");
      const msg = $("drawerMsg");
      const name = form.name.value.trim();
      const description = form.description.value.trim();
      if (!name) {
        msg.className = "ws-error";
        msg.textContent = "Informe o nome do projeto.";
        return;
      }
      const saveBtn = $("drawerSaveBtn");
      saveBtn.disabled = true;
      try {
        const latestData = cloud.id === id ? { ...project, name, schemaVersion: projectSchemaVersion } : { ...record.data, name };
        await api("/api/projects/" + id, {
          method: "PUT",
          body: { name, description, data: latestData },
        });
        record.name = name;
        record.description = description;
        $("drawerTitle").textContent = name;
        if (cloud.id === id) {
          project.name = name;
          cloud.description = description;
          render();
          setSavedStatus("Sincronizado");
        }
        msg.className = "ws-success";
        msg.textContent = "Alterações salvas no banco.";
        if (ws.view === "projects") loadWsProjects();
        if (ws.view === "overview") loadWsOverview();
      } catch (error) {
        if (!wsAuthGuard(error)) {
          msg.className = "ws-error";
          msg.textContent = error.message;
        }
      } finally {
        saveBtn.disabled = false;
      }
    };

    $("drawerEditForm").onsubmit = (e) => {
      e.preventDefault();
      submitEdit();
    };
    $("drawerSaveBtn").onclick = submitEdit;
    $("drawerDeleteBtn").onclick = () => deleteWsProject(id, record.name);
    if ($("drawerOpenBtn")) {
      $("drawerOpenBtn").onclick = () => {
        closeProjectDrawer();
        setView("editor", { projectId: id });
      };
    }
  } catch (error) {
    if (!wsAuthGuard(error)) {
      $("drawerTitle").textContent = "Erro";
      $("drawerBody").innerHTML = `<p class="ws-error">${escapeHtml(error.message)}</p>`;
    }
  }
}

// ---------------------------------------------------------------- Usuários (admin)

function showWsTemporaryPassword(title, user, password) {
  dialog(`<h2>${escapeHtml(title)}</h2>
    <p>Envie a senha provisória para <strong>${escapeHtml(user.name)}</strong> (${escapeHtml(user.email)}).
    No primeiro acesso, o sistema exigirá que ela seja redefinida.</p>
    <div class="ws-secret">${escapeHtml(password)}</div>
    <p class="ws-muted">Esta senha não será exibida novamente.</p>
    <button class="ws-btn primary" id="wsCopySecret" type="button" style="margin-top:12px">Copiar senha</button>`);
  $("wsCopySecret").onclick = async () => {
    await navigator.clipboard?.writeText(password).catch(() => {});
    $("wsCopySecret").textContent = "Senha copiada!";
  };
}

async function loadWsUsers() {
  if (ws.user.role !== "admin") return;
  const s = ws.users;
  const query = new URLSearchParams({ page: s.page, search: s.search, role: s.role, status: s.status });
  try {
    const result = await api("/api/users?" + query);
    $("wsUserTable").innerHTML = `<thead><tr>
      <th>Usuário</th>
      <th>Tipo e situação</th>
      <th>Projetos</th>
      <th>Último acesso</th>
      <th></th>
    </tr></thead>
    <tbody>${
      result.items.length
        ? result.items.map((u) => `<tr>
            <td>
              <div class="ws-cell-main">
                <span class="ws-avatar sm ${u.role}">${escapeHtml(userInitials(u.name))}</span>
                <div class="ws-cell-text">
                  <strong>${escapeHtml(u.name)}${u.id === ws.user.id ? ' <span class="ws-muted">(você)</span>' : ""}</strong>
                  <span class="sub">${escapeHtml(u.email)}</span>
                </div>
              </div>
            </td>
            <td>${wsRoleBadges(u)}</td>
            <td><span class="ws-metric">${u.projects} projeto(s)</span></td>
            <td class="ws-date">${formatDate(u.lastLoginAt)}</td>
            <td class="actions">
              <button class="ws-btn small" data-act="edit" data-id="${u.id}" type="button">Editar</button>
              <button class="ws-btn small" data-act="reset" data-id="${u.id}" type="button">Redefinir senha</button>
              ${u.id === ws.user.id ? "" : `<button class="ws-btn small ${u.active ? "danger" : ""}" data-act="toggle" data-id="${u.id}" type="button">${u.active ? "Desativar" : "Reativar"}</button>`}
            </td>
          </tr>`).join("")
        : `<tr><td class="ws-emptyrow" colspan="5">Nenhum usuário encontrado.</td></tr>`
    }</tbody>`;
    const byId = new Map(result.items.map((u) => [u.id, u]));
    $("wsUserTable").querySelectorAll("[data-act]").forEach((b) => {
      const target = byId.get(b.dataset.id);
      b.onclick = () => ({ edit: wsUserForm, reset: wsResetPassword, toggle: wsToggleUser })[b.dataset.act](target);
    });
    wsPager($("wsUserPager"), result, (page) => ((s.page = page), loadWsUsers()));
  } catch (error) {
    if (!wsAuthGuard(error)) $("wsUserTable").innerHTML = `<tr><td class="ws-error">${escapeHtml(error.message)}</td></tr>`;
  }
}

function wsUserForm(user) {
  const editing = Boolean(user);
  const isSelf = editing && user.id === ws.user.id;
  dialog(`<h2>${editing ? "Editar usuário" : "Novo usuário"}</h2>
    <form id="wsUserForm" class="ws-formgrid">
      <label>Nome completo <input name="name" minlength="2" maxlength="120" required value="${escapeHtml(user?.name ?? "")}"></label>
      <label>E-mail <input name="email" type="email" maxlength="160" required value="${escapeHtml(user?.email ?? "")}"></label>
      <label>Tipo de usuário
        <select name="role" ${isSelf ? "disabled" : ""}>
          <option value="aluno" ${user?.role === "aluno" ? "selected" : ""}>Aluno</option>
          <option value="admin" ${user?.role === "admin" ? "selected" : ""}>Administrador</option>
        </select>
      </label>
      ${editing ? "" : `<label>Senha provisória (opcional)
        <input name="password" type="text" minlength="8" maxlength="128" autocomplete="off" placeholder="Deixe em branco para gerar automaticamente"></label>
        <div class="ws-hintbox">O usuário precisará redefinir a senha no primeiro acesso.</div>`}
      <p class="ws-error" role="alert"></p>
      <button class="ws-btn primary" type="submit">${editing ? "Salvar alterações" : "Cadastrar usuário"}</button>
    </form>`);
  $("wsUserForm").onsubmit = async (event) => {
    event.preventDefault();
    const form = event.target;
    const body = { name: form.name.value, email: form.email.value };
    if (!isSelf) body.role = form.role.value;
    try {
      if (editing) {
        await api("/api/users/" + user.id, { method: "PATCH", body });
        $("modal").close();
      } else {
        if (form.password.value) body.password = form.password.value;
        const result = await api("/api/users", { method: "POST", body });
        showWsTemporaryPassword("Usuário cadastrado", result.user, result.temporaryPassword);
      }
      if (isSelf) {
        const { user: fresh } = await api("/api/auth/me");
        ws.user = fresh;
        cloud.user = fresh;
        renderRailUser(fresh);
      }
      loadWsUsers();
      refreshWorkspaceCounts();
    } catch (error) {
      if (!wsAuthGuard(error)) form.querySelector(".ws-error").textContent = error.message;
    }
  };
}

function wsResetPassword(user) {
  dialog(`<h2>Redefinir senha</h2>
    <p>Defina uma senha provisória para <strong>${escapeHtml(user.name)}</strong>. As sessões abertas dele serão encerradas
    e ele precisará criar uma nova senha no próximo acesso.</p>
    <form id="wsResetForm" class="ws-formgrid">
      <label>Senha provisória (opcional)
        <input name="password" type="text" minlength="8" maxlength="128" autocomplete="off" placeholder="Deixe em branco para gerar automaticamente"></label>
      <p class="ws-error" role="alert"></p>
      <button class="ws-btn primary" type="submit">Redefinir senha</button>
    </form>`);
  $("wsResetForm").onsubmit = async (event) => {
    event.preventDefault();
    const form = event.target;
    try {
      const body = form.password.value ? { password: form.password.value } : {};
      const result = await api(`/api/users/${user.id}/reset-password`, { method: "POST", body });
      if (user.id === ws.user.id) return (location.href = "login.html");
      showWsTemporaryPassword("Senha redefinida", result.user, result.temporaryPassword);
      loadWsUsers();
    } catch (error) {
      if (!wsAuthGuard(error)) form.querySelector(".ws-error").textContent = error.message;
    }
  };
}

async function wsToggleUser(user) {
  const action = user.active ? "desativar" : "reativar";
  if (!confirm(`Deseja ${action} ${user.name}?`)) return;
  try {
    await api("/api/users/" + user.id, { method: "PATCH", body: { active: !user.active } });
    loadWsUsers();
    refreshWorkspaceCounts();
  } catch (error) {
    if (!wsAuthGuard(error)) alert(error.message);
  }
}

$("wsNewUserTop").onclick = () => wsUserForm(null);
$("wsUserSearch").oninput = wsDebounce(() => {
  ws.users.search = $("wsUserSearch").value.trim();
  ws.users.page = 1;
  loadWsUsers();
});
$("wsUserRole").onchange = () => ((ws.users.role = $("wsUserRole").value), (ws.users.page = 1), loadWsUsers());
$("wsUserStatus").onchange = () => ((ws.users.status = $("wsUserStatus").value), (ws.users.page = 1), loadWsUsers());

// ---------------------------------------------------------------- Minha conta

function loadWsAccount() {
  const u = ws.user;
  $("wsAccountInfo").innerHTML = `
    <div class="ws-profile-top">
      <span class="ws-avatar ${u.role}">${escapeHtml(userInitials(u.name))}</span>
      <div class="ws-cell-text">
        <strong>${escapeHtml(u.name)}</strong>
        <span class="sub">${escapeHtml(u.email)}</span>
      </div>
    </div>
    ${wsRoleBadges(u)}
    <div class="ws-profile-meta">
      <div><span>Cadastrado em</span><strong>${formatDate(u.createdAt)}</strong></div>
      <div><span>Último acesso</span><strong>${formatDate(u.lastLoginAt)}</strong></div>
    </div>`;
}

$("wsAccountPassword").onsubmit = async (event) => {
  event.preventDefault();
  const form = event.target;
  const msg = form.querySelector(".ws-error, .ws-success");
  msg.className = "ws-error";
  if (form.newPassword.value !== form.confirmPassword.value) return (msg.textContent = "As senhas não conferem.");
  try {
    await api("/api/auth/change-password", {
      method: "POST",
      body: { currentPassword: form.currentPassword.value, newPassword: form.newPassword.value },
    });
    form.reset();
    msg.className = "ws-success";
    msg.textContent = "Senha alterada com sucesso.";
  } catch (error) {
    if (!wsAuthGuard(error)) msg.textContent = error.message;
  }
};

// ---------------------------------------------------------------- inicialização

function renderRailUser(user) {
  $("railUserCard").innerHTML = `
    <span class="ws-avatar ${user.role}">${escapeHtml(userInitials(user.name))}</span>
    <div class="rail-user-meta">
      <strong>${escapeHtml(user.name)}</strong>
      <span>${roleLabels[user.role] ?? user.role}</span>
    </div>`;
  $("userChip").innerHTML = `<span class="miniavatar">${escapeHtml(userInitials(user.name))}</span><span>${escapeHtml(user.name)}</span><b>${escapeHtml(roleLabels[user.role] ?? user.role)}</b>`;
}

async function initWorkspace(user) {
  ws.user = user;
  const isAdmin = user.role === "admin";
  document.querySelectorAll("[data-admin]").forEach((el) => (el.hidden = !isAdmin));
  renderRailUser(user);

  const params = new URLSearchParams(location.search);
  const projectId = params.get("project");
  const requestedView = params.get("view");

  if (projectId) {
    refreshWorkspaceCounts();
    await setView("editor", { projectId });
  } else if (params.get("novo")) {
    refreshWorkspaceCounts();
    await setView("editor", { createNew: true });
  } else if (["overview", "projects", "users", "account", "contents"].includes(requestedView)) {
    setCanvasLoading(false);
    await setView(requestedView);
  } else {
    setCanvasLoading(false);
    await setView("overview");
  }
}
