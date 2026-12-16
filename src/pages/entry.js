(async () => {
  const params = new URLSearchParams(location.search);
  if (!params.has("project") && !params.has("novo") && !params.has("view")) {
    params.set("view", "overview");
  }
  const destination = "/index.html?" + params.toString() + location.hash;
  const login = "/login.html?next=" + encodeURIComponent(destination);
  try {
    const { user } = await api("/api/auth/me");
    location.replace(user.mustChangePassword ? login : destination);
  } catch (error) {
    if (error.status === 401 || error.code === "UNAUTHENTICATED") {
      location.replace(login);
    } else if (error.code === "DB_DISABLED") {
      // O editor local continua disponível em instalações sem banco configurado.
      location.replace(destination);
    } else {
      document.getElementById("entryStatus").textContent = error.message;
      document.getElementById("entryRetry").hidden = false;
    }
  }
})();
