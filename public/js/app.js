const API = '/api';

async function apiFetch(endpoint, options = {}) {
  const config = {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options
  };

  const response = await fetch(`${API}${endpoint}`, config);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || 'Something went wrong');
  }

  return data;
}

function formatPrice(price) {
  return `$${Number(price).toFixed(2)}`;
}

function showAlert(container, message, type = 'error') {
  container.innerHTML = `<div class="alert alert-${type}">${message}</div>`;
}

function clearAlert(container) {
  container.innerHTML = '';
}

let currentUser = null;

async function checkAuth() {
  try {
    const data = await apiFetch('/auth/me');
    currentUser = data.user;
    updateNav();
    return currentUser;
  } catch {
    currentUser = null;
    updateNav();
    return null;
  }
}

function updateNav() {
  const authLinks = document.getElementById('auth-links');
  const userMenu = document.getElementById('user-menu');
  const usernameEl = document.getElementById('username-display');

  if (!authLinks || !userMenu) return;

  if (currentUser) {
    authLinks.style.display = 'none';
    userMenu.style.display = 'flex';
    if (usernameEl) usernameEl.textContent = currentUser.username;
  } else {
    authLinks.style.display = 'flex';
    userMenu.style.display = 'none';
  }
}

async function updateCartBadge() {
  const badge = document.getElementById('cart-count');
  if (!badge) return;

  if (!currentUser) {
    badge.textContent = '0';
    badge.style.display = 'none';
    return;
  }

  try {
    const data = await apiFetch('/cart');
    const count = data.items.reduce((sum, item) => sum + item.quantity, 0);
    badge.textContent = count;
    badge.style.display = count > 0 ? 'inline' : 'none';
  } catch {
    badge.textContent = '0';
    badge.style.display = 'none';
  }
}

async function logout() {
  try {
    await apiFetch('/auth/logout', { method: 'POST' });
    currentUser = null;
    updateNav();
    updateCartBadge();
    window.location.href = '/';
  } catch (err) {
    alert(err.message);
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  await checkAuth();
  await updateCartBadge();

  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      logout();
    });
  }
});
