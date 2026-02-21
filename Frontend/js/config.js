const API_URL = "http://localhost:5000/api";

function getToken() {
  return localStorage.getItem("token");
}

function getUser() {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user) : null;
}

function setAuth(token, user) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
}

function clearAuth() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

function checkAuth() {
  const token = getToken();
  if (!token) {
    window.location.href = "login.html";
    return false;
  }
  return true;
}

function logout() {
  clearAuth();
  window.location.href = "login.html";
}

async function apiRequest(endpoint, options = {}) {
  const token = getToken();
  const defaultOptions = {
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
  };

  const config = {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers,
    },
  };

  try {
    const response = await fetch(`${API_URL}${endpoint}`, config);

    if (response.status === 401) {
      logout();
      return null;
    }

    if (!response.ok) {
      const error = await response
        .json()
        .catch(() => ({ message: "Erro na requisição" }));
      throw new Error(error.message || "Erro na requisição");
    }

    return response.status === 204 ? null : await response.json();
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
}

function formatCurrency(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString("pt-BR");
}

function formatDateTime(dateString) {
  return new Date(dateString).toLocaleString("pt-BR");
}

// Mostrar nome do usuário na navbar
function displayUserName() {
  const user = getUser();
  if (user) {
    const userNameElements = document.querySelectorAll("#userName");
    userNameElements.forEach((el) => {
      el.textContent = user.nome || user.username;
    });
  }
}

// Executar ao carregar a página
if (!window.location.pathname.endsWith("login.html")) {
  checkAuth();
  displayUserName();
}
