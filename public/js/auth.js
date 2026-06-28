document.addEventListener('DOMContentLoaded', async () => {
  await checkAuth();

  const params = new URLSearchParams(window.location.search);
  const redirect = params.get('redirect') || '/';

  if (currentUser) {
    window.location.href = redirect;
    return;
  }

  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const alertContainer = document.getElementById('alert-container');

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearAlert(alertContainer);

      try {
        await apiFetch('/auth/login', {
          method: 'POST',
          body: JSON.stringify({
            username: document.getElementById('username').value,
            password: document.getElementById('password').value
          })
        });
        window.location.href = redirect;
      } catch (err) {
        showAlert(alertContainer, err.message, 'error');
      }
    });
  }

  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearAlert(alertContainer);

      try {
        await apiFetch('/auth/register', {
          method: 'POST',
          body: JSON.stringify({
            username: document.getElementById('username').value,
            email: document.getElementById('email').value,
            password: document.getElementById('password').value
          })
        });
        window.location.href = redirect;
      } catch (err) {
        showAlert(alertContainer, err.message, 'error');
      }
    });
  }
});
