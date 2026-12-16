/*
 * Persistência database-first do editor (MongoDB via API).
 * - Todo projeto criado, aberto, importado ou editado é salvo diretamente no MongoDB.
 * - Sem localStorage quando o banco está ativo.
 * - Modo local só é ativado se o servidor estiver sem DATA_BASE (ex.: testes isolados).
 */
const cloud = {
  enabled: false,
  id: null,
  description: "",
  user: null,
  dirty: false,
  saving: false,
  again: false,
  loading: false,
  timer: 0,
};

function setSavedStatus(text, state = "") {
  const el = $("saved");
  if (!el) return;
  el.className = state;
  el.replaceChildren(document.createElement("i"), text);
}

function setCanvasLoading(visible, text = "Carregando projeto...") {
  const el = $("canvasLoader");
  if (!el) return;
  if (text && $("canvasLoaderText")) $("canvasLoaderText").textContent = text;
  el.hidden = !visible;
}

function userInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts[parts.length - 1]?.[0] ?? "")).toUpperCase() || "U";
}

function syncCloudUi() {
  $("projectOrigin").textContent = cloud.enabled ? "PROJETO NO BANCO" : "PROJETO LOCAL";
  const dot = $("railEditorDot");
  if (dot) dot.hidden = !cloud.id;
  const detailsBtn = $("projectDetailsBtn");
  if (detailsBtn) detailsBtn.hidden = !cloud.enabled || !cloud.id;
  if (document.body.classList.contains("mode-editor")) {
    const url = new URL(location.href);
    url.searchParams.delete("novo");
    url.searchParams.delete("view");
    if (cloud.id) url.searchParams.set("project", cloud.id);
    else url.searchParams.delete("project");
    history.replaceState(null, "", url);
  }
}

function handleSessionError(error) {
  if (error.code === "UNAUTHENTICATED") {
    setSavedStatus("Sessão expirada", "failed");
    hint("Sua sessão expirou. Faça login novamente.");
    return true;
  }
  if (error.code === "PASSWORD_CHANGE_REQUIRED") {
    location.href = "login.html";
    return true;
  }
  return false;
}

async function saveToCloud() {
  if (!cloud.enabled) return;
  clearTimeout(cloud.timer);
  if (cloud.saving) {
    cloud.again = true;
    return;
  }
  cloud.saving = true;
  cloud.dirty = false;
  setSavedStatus("Salvando...", "dirty");
  const body = {
    name: project.name,
    description: cloud.description ?? "",
    data: { ...project, schemaVersion: projectSchemaVersion },
  };
  try {
    const result = cloud.id
      ? await api("/api/projects/" + cloud.id, { method: "PUT", body })
      : await api("/api/projects", { method: "POST", body });
    if (!cloud.id) {
      cloud.id = result.project.id;
      syncCloudUi();
    }
    if (!cloud.dirty) {
      setSavedStatus("Salvo às " + new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }));
    }
  } catch (error) {
    cloud.dirty = true;
    if (!handleSessionError(error)) {
      setSavedStatus("Erro ao salvar", "failed");
      hint(error.message);
    }
  } finally {
    cloud.saving = false;
    if (cloud.again) {
      cloud.again = false;
      saveToCloud();
    }
  }
}

async function createCloudProject(name, data, description = "") {
  setCanvasLoading(true, "Criando projeto...");
  setSavedStatus("Criando projeto...", "dirty");
  try {
    const { project: record } = await api("/api/projects", {
      method: "POST",
      body: { name, description, data: { ...data, name, schemaVersion: projectSchemaVersion } },
    });
    cloud.loading = true;
    project = upgradeProject({ ...data, name });
    past = [];
    future = [];
    picked = pending = null;
    cloud.id = record.id;
    cloud.description = record.description ?? "";
    cloud.dirty = false;
    save();
    fit();
    syncCloudUi();
    setSavedStatus("Salvo no banco");
    hint(`Projeto "${record.name}" criado no banco`);
    if (typeof refreshWorkspaceCounts === "function") refreshWorkspaceCounts();
    return true;
  } catch (error) {
    if (!handleSessionError(error)) {
      setSavedStatus("Erro ao criar", "failed");
      hint(error.message || "Não foi possível criar o projeto");
    }
    return false;
  } finally {
    cloud.loading = false;
    setCanvasLoading(false);
  }
}

async function importCloudProject(imported) {
  return createCloudProject(imported.name || "Projeto importado", imported);
}

async function openCloudProject(id) {
  setCanvasLoading(true, "Carregando projeto...");
  setSavedStatus("Carregando...", "dirty");
  try {
    const { project: record } = await api("/api/projects/" + encodeURIComponent(id));
    const loaded = upgradeProject(record.data);
    if (!valid(loaded)) throw new Error("O projeto salvo no banco está inválido.");
    cloud.loading = true;
    project = loaded;
    past = [];
    future = [];
    picked = pending = null;
    cloud.id = record.id;
    cloud.description = record.description ?? "";
    cloud.dirty = false;
    save();
    fit();
    syncCloudUi();
    setSavedStatus("Sincronizado");
    return true;
  } catch (error) {
    if (!handleSessionError(error)) {
      cloud.id = null;
      cloud.description = "";
      syncCloudUi();
      setSavedStatus("Erro ao abrir", "failed");
      hint(error.message || "Não foi possível abrir o projeto");
    }
    return false;
  } finally {
    cloud.loading = false;
    setCanvasLoading(false);
  }
}

// Toda alteração do editor dispara save(); quando o banco está ativo, sincroniza automaticamente.
const baseSave = save;
save = function () {
  baseSave();
  if (!cloud.enabled || cloud.loading) return;
  cloud.dirty = true;
  setSavedStatus("Salvando...", "dirty");
  clearTimeout(cloud.timer);
  cloud.timer = setTimeout(saveToCloud, 1200);
};

$("cloudSave").onclick = saveToCloud;
$("logout").onclick = async () => {
  if (cloud.dirty && cloud.id) await saveToCloud();
  await api("/api/auth/logout", { method: "POST" }).catch(() => {});
  location.href = "login.html";
};
document.addEventListener("keydown", (event) => {
  if (cloud.enabled && document.body.classList.contains("mode-editor") && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
    event.preventDefault();
    saveToCloud();
  }
});
window.addEventListener("beforeunload", (event) => {
  if (cloud.enabled && (cloud.dirty || cloud.saving)) event.preventDefault();
});

(async () => {
  let user;
  try {
    ({ user } = await api("/api/auth/me"));
  } catch (error) {
    if (error.code === "DB_DISABLED") {
      // Fallback apenas quando o servidor está sem DATA_BASE configurado.
      $("brandLink").removeAttribute("href");
      $("projectOrigin").textContent = "PROJETO LOCAL";
      setSavedStatus("Salvo localmente");
      enableLocalPersistence();
      document.body.classList.remove("mode-workspace");
      document.body.classList.add("mode-editor");
      setCanvasLoading(false);
      return;
    }
    if (error.status === 401 || error.code === "UNAUTHENTICATED") {
      return goToLogin();
    }
    setSavedStatus("Erro ao verificar sessão", "failed");
    hint(error.message || "Não foi possível verificar sua sessão. Recarregue a página para tentar novamente.");
    setCanvasLoading(false);
    return;
  }
  if (user.mustChangePassword) {
    location.href = "login.html?next=" + encodeURIComponent(location.pathname + location.search);
    return;
  }

  cloud.enabled = true;
  cloud.user = user;

  // Renderiza o perfil compacto no cabeçalho
  const chip = $("userChip");
  chip.innerHTML = `<span class="miniavatar">${escapeHtml(userInitials(user.name))}</span><span>${escapeHtml(user.name)}</span><b>${escapeHtml(roleLabels[user.role] ?? user.role)}</b>`;
  for (const id of ["railToggle", "appRail", "cloudSave", "sessionDivider", "userChip", "logout"]) $(id).hidden = false;

  if (typeof initWorkspace === "function") {
    await initWorkspace(user);
  }
})();
