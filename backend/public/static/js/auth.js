function showAlert(el, type, message) {
  el.style.display = 'block';
  el.className = `alert ${type}`;
  el.textContent = message;
}

function hideAlert(el) {
  el.style.display = 'none';
  el.textContent = '';
}

async function handleRegister() {
  const form = document.getElementById('registerForm');
  const alertEl = document.getElementById('alert');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAlert(alertEl);

    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const password = form.password.value;
    const confirmPassword = form.confirmPassword.value;

    if (password.length < 6) {
      return showAlert(alertEl, 'error', 'Password must be at least 6 characters');
    }
    if (password !== confirmPassword) {
      return showAlert(alertEl, 'error', 'Confirm Password does not match Password');
    }

    try {
      const result = await api.register({ name, email, password, confirmPassword });
      showAlert(alertEl, 'success', result.message);
      setTimeout(() => {
        window.location.href = '/login.html';
      }, 800);
    } catch (err) {
      showAlert(alertEl, 'error', err.message);
    }
  });
}

async function handleLogin() {
  const form = document.getElementById('loginForm');
  const alertEl = document.getElementById('alert');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAlert(alertEl);

    const email = form.email.value.trim();
    const password = form.password.value;

    try {
      const result = await api.login({ email, password });
      setToken(result.token);
      showAlert(alertEl, 'success', 'Login successful! Redirecting...');
      setTimeout(() => {
        window.location.href = '/home.html';
      }, 600);
    } catch (err) {
      showAlert(alertEl, 'error', err.message);
    }
  });
}

// page routing
const isRegister = document.getElementById('registerForm');
if (isRegister) {
  // api from api.js will not exist on register/login pages; define quick adapters
  window.api = {
    register: (payload) => fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(async (res) => {
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Registration failed');
      return data;
    }),
    login: (payload) => fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(async (res) => {
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Login failed');
      return data;
    })
  };

  handleRegister();
}

const isLogin = document.getElementById('loginForm');
if (isLogin) {
  window.api = window.api || {
    register: () => {},
    login: (payload) => fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(async (res) => {
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Login failed');
      return data;
    })
  };

  // setToken helper
  window.setToken = window.setToken || ((t) => localStorage.setItem('token', t));
  handleLogin();
}

