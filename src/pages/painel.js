const $ = (id) => document.getElementById(id);
let me = null;
const state = {
  projects: { page: 1, search: "", scope: "mine", sort: "updated" },
  users: { page: 1, search: "", role: "", status: "" },
};

const viewMeta = {
  overview: { title: "Visão geral", subtitle: "Resumo dos projetos e atividades no banco de dados" },
  projects: { title: "Projetos", subtitle: "Todos os circuitos salvos no banco de dados" },
  users: { title: "Usuários", subtitle: "Cadastro, permissões e redefinição de senha" },
  account: { title: "Minha conta", subtitle: "Informações do seu perfil e segurança" },
};

// ---------------------------------------------------------------- utilitários

function dialog(html) {
  $("dialogbody").innerHTML = html;
  $("modal").showModal();
  $("dialogbody").querySelector("input, select, button")?.focus();
}

function initials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts[parts.length - 1]?.[0] ?? "")).toUpperCase() || "U";
}

function handleAuthError(error) {
  if (error.code === "UNAUTHENTICATED") goToLogin();
  else if (error.code === "PASSWORD_CHANGE_REQUIRED") location.href = "login.html";
  else return false;
  return true;
}

function debounce(fn, ms = 280) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
}

function pager(el, { page, limit, total }, onPage) {
  const pages = Math.max(1, Math.ceil(total / limit));
  el.innerHTML = `<span>${total} registro(s) · página ${page} de ${pages}</span>
    <button class="btn small" data-p="${page - 1}" ${page <= 1 ? "disabled" : ""}>Anterior</button>
    <button class="btn small" data-p="${page + 1}" ${page >= pages ? "disabled" : ""}>Próxima</button>`;
  el.querySelectorAll("button").forEach((b) => (b.onclick = () => onPage(Number(b.dataset.p))));
}

function roleBadges(user) {
  let html = `<span class="rolebadge ${user.role}">${roleLabels[user.role] ?? user.role}</span>`;
  if (!user.active) html += `<span class="rolebadge off">Desativado</span>`;
  if (user.mustChangePassword) html += `<span class="rolebadge warn">Senha provisória</span>`;
  return `<div class="badgegroup">${html}</div>`;
}

function showTemporaryPassword(title, user, password) {
  dialog(`<h2>${escapeHtml(title)}</h2>
    <p>Envie a senha provisória para <strong>${escapeHtml(user.name)}</strong> (${escapeHtml(user.email)}).
    No primeiro acesso, o sistema exigirá que ela seja redefinida.</p>
    <div class="secret">${escapeHtml(password)}</div>
    <p class="muted">Esta senha não será exibida novamente.</p>
    <button class="btn primary" id="copySecret" type="button">Copiar senha</button>`);
  $("copySecret").onclick = async () => {
    await navigator.clipboard?.writeText(password).catch(() => {});
    $("copySecret").textContent = "Senha copiada!";
  };
}

// ---------------------------------------------------------------- menu lateral / navegação

function setMobileMenu(open) {
  $("sidebar").classList.toggle("open", open);
  $("sidebarBackdrop").hidden = !open;
}
$("menuToggle").onclick = () => setMobileMenu(true);
$("sidebarBackdrop").onclick = () => setMobileMenu(false);

function openTab(name) {
  setMobileMenu(false);
  document.querySelectorAll(".sidenav [data-tab]").forEach((b) => b.classList.toggle("active", b.dataset.tab === name));
  document.querySelectorAll("[data-panel]").forEach((p) => (p.hidden = p.dataset.panel !== name));
  const meta = viewMeta[name] ?? viewMeta.overview;
  $("viewTitle").textContent = meta.title;
  $("viewSubtitle").textContent = meta.subtitle;
  $("topNewProject").hidden = name === "users" || name === "account";
  $("topNewUser").hidden = name !== "users";
  history.replaceState(null, "", "#" + name);
  ({ overview: loadOverview, projects: loadProjects, users: loadUsers, account: loadAccount })[name]?.();
}
document.querySelectorAll(".sidenav [data-tab]").forEach((b) => (b.onclick = () => openTab(b.dataset.tab)));
$("seeAllProjects").onclick = () => openTab("projects");

function updateNavBadges(stats) {
  const projCount = me.role === "admin" ? stats.projects.total : stats.projects.mine;
  $("navProjectsCount").textContent = projCount;
  $("navProjectsCount").hidden = false;
  if (stats.users) {
    $("navUsersCount").textContent = stats.users.total;
    $("navUsersCount").hidden = false;
  }
}

// ---------------------------------------------------------------- visão geral

async function loadOverview() {
  try {
    const [stats, recent] = await Promise.all([
      api("/api/stats"),
      api(`/api/projects?limit=6&scope=${me.role === "admin" ? "all" : "mine"}`),
    ]);
    updateNavBadges(stats);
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
    $("statCards").innerHTML = cards
      .map((c) => `<div class="statcard">
        <div class="statcard-head"><span>${c.label}</span><span class="statdot ${c.dot}"></span></div>
        <strong>${Number(c.value) || 0}</strong>
        <small>${c.caption}</small>
      </div>`)
      .join("");
    renderProjectRows($("recentTable"), recent.items, me.role === "admin");
  } catch (error) {
    if (!handleAuthError(error)) $("statCards").innerHTML = `<p class="error">${escapeHtml(error.message)}</p>`;
  }
}

// ---------------------------------------------------------------- projetos

const projectSvg = `<svg class="navicon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/></svg>`;

function renderProjectRows(table, items, showOwner) {
  table.innerHTML = `<thead><tr>
    <th>Projeto</th>
    ${showOwner ? "<th>Responsável</th>" : ""}
    <th>Montagem</th>
    <th>Atualizado em</th>
    <th></th>
  </tr></thead>
  <tbody>${
    items.length
      ? items.map((p) => `<tr>
          <td>
            <div class="cell-main">
              <span class="proj-icon">${projectSvg}</span>
              <div class="cell-text">
                <strong>${escapeHtml(p.name)}</strong>
                ${p.description ? `<span class="sub">${escapeHtml(p.description)}</span>` : `<span class="sub">Criado em ${formatDate(p.createdAt)}</span>`}
              </div>
            </div>
          </td>
          ${showOwner ? `<td>
            <div class="cell-main">
              <span class="avatar sm">${escapeHtml(initials(p.owner?.name ?? "?"))}</span>
              <div class="cell-text">
                <strong>${escapeHtml(p.owner?.name ?? "—")}</strong>
                <span class="sub">${escapeHtml(p.owner?.email ?? "")}</span>
              </div>
            </div>
          </td>` : ""}
          <td><span class="metric-pill">${p.nodes} peças · ${p.wires} fios</span></td>
          <td class="datecell">${formatDate(p.updatedAt)}</td>
          <td class="actions">
            <a class="btn small primary" href="./?project=${encodeURIComponent(p.id)}">Abrir</a>
            <button class="btn small" data-act="info" data-id="${p.id}" type="button">Detalhes</button>
            <button class="btn small danger" data-act="delete" data-id="${p.id}" data-name="${escapeHtml(p.name)}" type="button">Excluir</button>
          </td>
        </tr>`).join("")
      : `<tr><td class="emptyrow" colspan="${showOwner ? 5 : 4}">Nenhum projeto encontrado no banco de dados.</td></tr>`
  }</tbody>`;
  table.querySelectorAll("[data-act=delete]").forEach((b) => (b.onclick = () => deleteProject(b.dataset.id, b.dataset.name)));
  table.querySelectorAll("[data-act=info]").forEach((b) => (b.onclick = () => projectInfo(b.dataset.id)));
}

async function loadProjects() {
  const s = state.projects;
  const query = new URLSearchParams({ page: s.page, search: s.search, scope: s.scope, sort: s.sort });
  try {
    const result = await api("/api/projects?" + query);
    renderProjectRows($("projectTable"), result.items, me.role === "admin" && s.scope === "all");
    pager($("projectPager"), result, (page) => ((s.page = page), loadProjects()));
  } catch (error) {
    if (!handleAuthError(error)) $("projectTable").innerHTML = `<tr><td class="error">${escapeHtml(error.message)}</td></tr>`;
  }
}

function newProjectModal() {
  dialog(`<h2>Novo projeto</h2>
    <form id="newProjectForm" class="formgrid">
      <label>Nome do projeto <input name="name" maxlength="120" required placeholder="Ex.: Controlador de temperatura"></label>
      <label>Descrição (opcional) <textarea name="description" maxlength="500" rows="3" placeholder="Resumo do circuito ou objetivo da aula"></textarea></label>
      <p class="error" role="alert"></p>
      <button class="btn primary" type="submit">Criar e abrir no editor</button>
    </form>`);
  $("newProjectForm").onsubmit = async (event) => {
    event.preventDefault();
    const form = event.target;
    const btn = event.submitter;
    btn.disabled = true;
    try {
      const name = form.name.value.trim();
      const { project } = await api("/api/projects", {
        method: "POST",
        body: {
          name,
          description: form.description.value.trim(),
          data: { schemaVersion: 1, name, nodes: [], wires: [] },
        },
      });
      location.href = "./?project=" + encodeURIComponent(project.id);
    } catch (error) {
      btn.disabled = false;
      if (!handleAuthError(error)) form.querySelector(".error").textContent = error.message;
    }
  };
}

$("sideNewProject").onclick = newProjectModal;
$("topNewProject").onclick = newProjectModal;

async function projectInfo(id) {
  try {
    const { project } = await api("/api/projects/" + id);
    const kinds = {};
    for (const node of project.data.nodes ?? []) kinds[node.key] = (kinds[node.key] ?? 0) + 1;
    const list = Object.entries(kinds)
      .sort((a, b) => b[1] - a[1])
      .map(([key, n]) => `<li>${escapeHtml(key)} × ${n}</li>`)
      .join("") || "<li>Sem componentes</li>";
    dialog(`<h2>${escapeHtml(project.name)}</h2>
      <p class="muted">Responsável: <strong>${escapeHtml(project.owner?.name ?? "—")}</strong><br>
      Criado em ${formatDate(project.createdAt)} · Atualizado em ${formatDate(project.updatedAt)}<br>
      ${project.nodes} componente(s) · ${project.wires} fio(s)</p>
      <form id="projectMeta" class="formgrid">
        <label>Nome <input name="name" maxlength="120" required value="${escapeHtml(project.name)}"></label>
        <label>Descrição <textarea name="description" maxlength="500" rows="3">${escapeHtml(project.description)}</textarea></label>
        <p class="error" role="alert"></p>
        <button class="btn primary" type="submit">Salvar alterações</button>
      </form>
      <h3>Componentes usados</h3><ul>${list}</ul>`);
    $("projectMeta").onsubmit = async (event) => {
      event.preventDefault();
      const form = event.target;
      try {
        await api("/api/projects/" + id, {
          method: "PUT",
          body: { name: form.name.value, description: form.description.value, data: project.data },
        });
        $("modal").close();
        loadProjects();
        loadOverview();
      } catch (error) {
        form.querySelector(".error").textContent = error.message;
      }
    };
  } catch (error) {
    if (!handleAuthError(error)) alert(error.message);
  }
}

async function deleteProject(id, name) {
  if (!confirm(`Excluir o projeto "${name}"? Esta ação não pode ser desfeita.`)) return;
  try {
    await api("/api/projects/" + id, { method: "DELETE" });
    loadProjects();
    loadOverview();
  } catch (error) {
    if (!handleAuthError(error)) alert(error.message);
  }
}

$("projectSearch").oninput = debounce(() => {
  state.projects.search = $("projectSearch").value.trim();
  state.projects.page = 1;
  loadProjects();
});
$("projectScopeGroup").querySelectorAll("button").forEach((btn) => {
  btn.onclick = () => {
    state.projects.scope = btn.dataset.scope;
    state.projects.page = 1;
    $("projectScopeGroup").querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === btn));
    loadProjects();
  };
});
$("projectSort").onchange = () => ((state.projects.sort = $("projectSort").value), (state.projects.page = 1), loadProjects());

// ---------------------------------------------------------------- usuários (admin)

async function loadUsers() {
  if (me.role !== "admin") return;
  const s = state.users;
  const query = new URLSearchParams({ page: s.page, search: s.search, role: s.role, status: s.status });
  try {
    const result = await api("/api/users?" + query);
    $("userTable").innerHTML = `<thead><tr>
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
              <div class="cell-main">
                <span class="avatar sm ${u.role}">${escapeHtml(initials(u.name))}</span>
                <div class="cell-text">
                  <strong>${escapeHtml(u.name)}${u.id === me.id ? ' <span class="muted">(você)</span>' : ""}</strong>
                  <span class="sub">${escapeHtml(u.email)}</span>
                </div>
              </div>
            </td>
            <td>${roleBadges(u)}</td>
            <td><span class="metric-pill">${u.projects} projeto(s)</span></td>
            <td class="datecell">${formatDate(u.lastLoginAt)}</td>
            <td class="actions">
              <button class="btn small" data-act="edit" data-id="${u.id}" type="button">Editar</button>
              <button class="btn small" data-act="reset" data-id="${u.id}" type="button">Redefinir senha</button>
              ${u.id === me.id ? "" : `<button class="btn small ${u.active ? "danger" : ""}" data-act="toggle" data-id="${u.id}" type="button">${u.active ? "Desativar" : "Reativar"}</button>`}
            </td>
          </tr>`).join("")
        : `<tr><td class="emptyrow" colspan="5">Nenhum usuário encontrado.</td></tr>`
    }</tbody>`;
    const byId = new Map(result.items.map((u) => [u.id, u]));
    $("userTable").querySelectorAll("[data-act]").forEach((b) => {
      const user = byId.get(b.dataset.id);
      b.onclick = () => ({ edit: userForm, reset: resetPassword, toggle: toggleUser })[b.dataset.act](user);
    });
    pager($("userPager"), result, (page) => ((s.page = page), loadUsers()));
  } catch (error) {
    if (!handleAuthError(error)) $("userTable").innerHTML = `<tr><td class="error">${escapeHtml(error.message)}</td></tr>`;
  }
}

function userForm(user) {
  const editing = Boolean(user);
  const isSelf = editing && user.id === me.id;
  dialog(`<h2>${editing ? "Editar usuário" : "Novo usuário"}</h2>
    <form id="userForm" class="formgrid">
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
        <div class="hintbox">O usuário precisará redefinir a senha no primeiro acesso.</div>`}
      <p class="error" role="alert"></p>
      <button class="btn primary" type="submit">${editing ? "Salvar alterações" : "Cadastrar usuário"}</button>
    </form>`);
  $("userForm").onsubmit = async (event) => {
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
        showTemporaryPassword("Usuário cadastrado", result.user, result.temporaryPassword);
      }
      if (isSelf) await refreshMe();
      loadUsers();
      api("/api/stats").then(updateNavBadges).catch(() => {});
    } catch (error) {
      if (!handleAuthError(error)) form.querySelector(".error").textContent = error.message;
    }
  };
}

function resetPassword(user) {
  dialog(`<h2>Redefinir senha</h2>
    <p>Defina uma senha provisória para <strong>${escapeHtml(user.name)}</strong>. As sessões abertas dele serão encerradas
    e ele precisará criar uma nova senha no próximo acesso.</p>
    <form id="resetForm" class="formgrid">
      <label>Senha provisória (opcional)
        <input name="password" type="text" minlength="8" maxlength="128" autocomplete="off" placeholder="Deixe em branco para gerar automaticamente"></label>
      <p class="error" role="alert"></p>
      <button class="btn primary" type="submit">Redefinir senha</button>
    </form>`);
  $("resetForm").onsubmit = async (event) => {
    event.preventDefault();
    const form = event.target;
    try {
      const body = form.password.value ? { password: form.password.value } : {};
      const result = await api(`/api/users/${user.id}/reset-password`, { method: "POST", body });
      if (user.id === me.id) return (location.href = "login.html");
      showTemporaryPassword("Senha redefinida", result.user, result.temporaryPassword);
      loadUsers();
    } catch (error) {
      if (!handleAuthError(error)) form.querySelector(".error").textContent = error.message;
    }
  };
}

async function toggleUser(user) {
  const action = user.active ? "desativar" : "reativar";
  if (!confirm(`Deseja ${action} ${user.name}?`)) return;
  try {
    await api("/api/users/" + user.id, { method: "PATCH", body: { active: !user.active } });
    loadUsers();
  } catch (error) {
    if (!handleAuthError(error)) alert(error.message);
  }
}

$("topNewUser").onclick = () => userForm(null);
$("userSearch").oninput = debounce(() => {
  state.users.search = $("userSearch").value.trim();
  state.users.page = 1;
  loadUsers();
});
$("userRole").onchange = () => ((state.users.role = $("userRole").value), (state.users.page = 1), loadUsers());
$("userStatus").onchange = () => ((state.users.status = $("userStatus").value), (state.users.page = 1), loadUsers());

// ---------------------------------------------------------------- minha conta

function loadAccount() {
  $("accountInfo").innerHTML = `
    <div class="profile-top">
      <span class="avatar ${me.role}">${escapeHtml(initials(me.name))}</span>
      <div class="cell-text">
        <strong>${escapeHtml(me.name)}</strong>
        <span class="sub">${escapeHtml(me.email)}</span>
      </div>
    </div>
    ${roleBadges(me)}
    <div class="profile-meta">
      <div><span>Cadastrado em</span><strong>${formatDate(me.createdAt)}</strong></div>
      <div><span>Último acesso</span><strong>${formatDate(me.lastLoginAt)}</strong></div>
    </div>`;
}

$("accountPassword").onsubmit = async (event) => {
  event.preventDefault();
  const form = event.target;
  const error = form.querySelector(".error");
  error.className = "error";
  if (form.newPassword.value !== form.confirmPassword.value) return (error.textContent = "As senhas não conferem.");
  try {
    await api("/api/auth/change-password", {
      method: "POST",
      body: { currentPassword: form.currentPassword.value, newPassword: form.newPassword.value },
    });
    form.reset();
    error.className = "success";
    error.textContent = "Senha alterada com sucesso.";
  } catch (e) {
    if (!handleAuthError(e)) error.textContent = e.message;
  }
};

// ---------------------------------------------------------------- inicialização

async function refreshMe() {
  ({ user: me } = await api("/api/auth/me"));
  $("sidebarUser").innerHTML = `
    <span class="avatar ${me.role}">${escapeHtml(initials(me.name))}</span>
    <div class="userinfo">
      <strong>${escapeHtml(me.name)}</strong>
      <span>${roleLabels[me.role] ?? me.role} · ${escapeHtml(me.email)}</span>
    </div>`;
}

$("logout").onclick = async () => {
  await api("/api/auth/logout", { method: "POST" }).catch(() => {});
  location.href = "login.html";
};

(async () => {
  try {
    await refreshMe();
  } catch (error) {
    if (error.status === 503) return (location.href = "login.html");
    return goToLogin();
  }
  if (me.mustChangePassword) return (location.href = "login.html");
  const isAdmin = me.role === "admin";
  document.querySelectorAll("[data-admin]").forEach((el) => (el.hidden = !isAdmin));
  $("dash").hidden = false;
  const tab = location.hash.slice(1);
  openTab(["overview", "projects", "account"].includes(tab) || (isAdmin && tab === "users") ? tab : "overview");
})();
