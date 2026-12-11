(() => {
  const API_BASE = "api";

  const accountBtn = document.getElementById("accountBtn");
  const logoutBtn = document.getElementById("logoutBtn");
  const logoutNavItem = document.getElementById("logoutNavItem");
  const adminProductsBtn = document.getElementById("adminProductsBtn");

  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const authMessage = document.getElementById("authMessage");
  const sessionInfo = document.getElementById("sessionInfo");
  const authModalEl = document.getElementById("authModal");

  if (!accountBtn || !loginForm || !registerForm) return;

  let currentUser = null;

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  async function apiRequest(path, options = {}) {
    let response;
    try {
      response = await fetch(`${API_BASE}/${path}`, {
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          ...(options.headers || {})
        },
        ...options
      });
    } catch (networkError) {
      throw new Error("No se pudo conectar con el servidor. Abrí la página desde http://localhost/PPPdiciembre/ con Apache y MySQL encendidos.");
    }

    const text = await response.text();
    let data = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      const hint = window.location.protocol === "file:"
        ? "Estás abriendo el archivo local. Usá http://localhost/PPPdiciembre/."
        : "La API no respondió JSON (revisá que Apache/PHP estén activos y que importaste database.sql).";
      throw new Error(hint);
    }

    if (!response.ok || data.ok === false) {
      const error = new Error(data.error || "Error en la solicitud.");
      error.status = response.status;
      error.data = data;
      throw error;
    }
    return data;
  }

  function showMessage(text, type = "success") {
    if (!authMessage) return;
    authMessage.className = `alert alert-${type}`;
    authMessage.textContent = text;
    authMessage.classList.remove("d-none");
  }

  function clearMessage() {
    if (!authMessage) return;
    authMessage.className = "alert d-none";
    authMessage.textContent = "";
  }

  function updateUI() {
    const isAdmin = Boolean(currentUser && currentUser.rol === "admin");

    if (currentUser) {
      accountBtn.textContent = isAdmin ? "ADMIN" : "MI CUENTA";
      accountBtn.classList.remove("btn-dark");
      accountBtn.classList.add("btn-outline-dark");
      if (logoutNavItem) logoutNavItem.classList.remove("d-none");
      if (sessionInfo) {
        sessionInfo.classList.remove("d-none");
        sessionInfo.innerHTML = `<strong>Sesión iniciada:</strong> ${escapeHtml(currentUser.nombre || currentUser.email)} <span class="session-role">(${escapeHtml(currentUser.rol)})</span>`;
      }
    } else {
      accountBtn.textContent = "INICIAR SESIÓN";
      accountBtn.classList.add("btn-dark");
      accountBtn.classList.remove("btn-outline-dark");
      if (logoutNavItem) logoutNavItem.classList.add("d-none");
      if (sessionInfo) {
        sessionInfo.classList.add("d-none");
        sessionInfo.textContent = "";
      }
    }

    if (adminProductsBtn) {
      adminProductsBtn.classList.toggle("d-none", !isAdmin);
    }
  }

  function emitSessionChange() {
    window.dispatchEvent(new CustomEvent("zampedri:session-changed", { detail: { user: currentUser } }));
  }

  function setCurrentUser(user) {
    currentUser = user || null;
    window.__zampedriSession = { user: currentUser };
    updateUI();
    emitSessionChange();
  }

  async function refreshSession() {
    try {
      const data = await apiRequest("me.php", { method: "GET" });
      setCurrentUser(data.authenticated ? data.user : null);
    } catch {
      setCurrentUser(null);
    }
  }

  function switchToLoginTab() {
    const loginTabBtn = document.getElementById("login-tab");
    if (!loginTabBtn || !window.bootstrap) return;
    window.bootstrap.Tab.getOrCreateInstance(loginTabBtn).show();
  }

  function closeAuthModal() {
    if (!authModalEl || !window.bootstrap) return;
    const modal = window.bootstrap.Modal.getInstance(authModalEl);
    if (modal) modal.hide();
  }

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearMessage();

    const email = String(document.getElementById("loginEmail").value || "").trim();
    const password = String(document.getElementById("loginPassword").value || "");

    try {
      const data = await apiRequest("login.php", {
        method: "POST",
        body: JSON.stringify({ email, password })
      });
      setCurrentUser(data.user);
      loginForm.reset();
      showMessage("Sesión iniciada correctamente.", "success");
      setTimeout(closeAuthModal, 350);
    } catch (error) {
      showMessage(error.message || "No se pudo iniciar sesión.", "danger");
    }
  });

  registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearMessage();

    const nombre = String(document.getElementById("registerName").value || "").trim();
    const email = String(document.getElementById("registerEmail").value || "").trim();
    const password = String(document.getElementById("registerPassword").value || "");

    try {
      const data = await apiRequest("register.php", {
        method: "POST",
        body: JSON.stringify({ nombre, email, password })
      });
      setCurrentUser(data.user);
      registerForm.reset();
      showMessage("Cuenta creada. Sesión iniciada como cliente.", "success");
      switchToLoginTab();
      setTimeout(closeAuthModal, 450);
    } catch (error) {
      showMessage(error.message || "No se pudo crear la cuenta.", "danger");
    }
  });

  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      clearMessage();
      try {
        await apiRequest("logout.php", { method: "POST", body: "{}" });
      } catch {
        // Si falla la red, igual limpiamos la UI local.
      }
      setCurrentUser(null);
      updateUI();
    });
  }

  if (authModalEl) {
    authModalEl.addEventListener("show.bs.modal", () => {
      clearMessage();
      updateUI();
    });
  }

  refreshSession();
})();
