function getToken() {
  return localStorage.getItem('token');
}

async function loadHome() {
  const nameEl = document.getElementById('userName');
  const logoutBtn = document.getElementById('logoutBtn');

  const token = getToken();
  if (!token) {
    window.location.href = '/login.html';
    return;
  }

  try {
    const res = await fetch('/api/home', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Unauthorized');

    nameEl.textContent = data.user.name;
  } catch (err) {
    window.location.href = '/login.html';
  }

  logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('token');
    window.location.href = '/login.html';
  });
}

loadHome();

