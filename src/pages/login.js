const $ = (id) => document.getElementById(id);

function nextUrl() {
  const next = new URLSearchParams(location.search).get("next") || "";
  // Só aceita caminhos internos para evitar redirecionamento aberto.
  return /^\/(?!\/)[^\\]*$/.test(next) && !next.startsWith("/login.html") ? next : "/index.html?view=overview";
}

function show(step) {
  for (const id of ["loginStep", "changeStep"]) $(id).hidden = id !== step;
  const first = [...$(step).querySelectorAll("input")].find((input) => !input.closest("[hidden]"));
  if (first) first.focus();
}

function route(user) {
  if (user.mustChangePassword) {
    $("changeName").textContent = user.name;
    // Logo após o login a senha atual já é conhecida; só pedimos se a sessão já existia.
    $("currentPasswordField").hidden = Boolean($("currentPassword").value);
    show("changeStep");
  } else {
    location.replace(nextUrl());
  }
}

$("loginForm").onsubmit = async (event) => {
  event.preventDefault();
  const button = event.submitter;
  $("loginError").textContent = "";
  button.disabled = true;
  try {
    const { user } = await api("/api/auth/login", {
      method: "POST",
      body: { email: $("email").value, password: $("password").value },
    });
    // A senha digitada já é a "senha atual" exigida pela redefinição.
    $("currentPassword").value = $("password").value;
    $("password").value = "";
    route(user);
  } catch (error) {
    $("loginError").textContent = error.message;
  } finally {
    button.disabled = false;
  }
};

$("changeForm").onsubmit = async (event) => {
  event.preventDefault();
  const button = event.submitter;
  $("changeError").textContent = "";
  if ($("newPassword").value !== $("confirmPassword").value) {
    $("changeError").textContent = "As senhas não conferem.";
    return;
  }
  button.disabled = true;
  try {
    await api("/api/auth/change-password", {
      method: "POST",
      body: { currentPassword: $("currentPassword").value, newPassword: $("newPassword").value },
    });
    location.replace(nextUrl());
  } catch (error) {
    $("changeError").textContent = error.message;
    if (error.status === 401) {
      $("changeForm").reset();
      show("loginStep");
    }
  } finally {
    button.disabled = false;
  }
};

$("changeLogout").onclick = async () => {
  await api("/api/auth/logout", { method: "POST" }).catch(() => {});
  $("changeForm").reset();
  $("currentPassword").value = "";
  show("loginStep");
};

api("/api/auth/me")
  .then(({ user }) => route(user))
  .catch((error) => {
    show("loginStep");
    if (error.status === 503 || error.status === 0) $("loginError").textContent = error.message;
  });
