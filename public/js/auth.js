// Handles both the login and registration forms.
import { api, saveSession, getUser } from './api.js';

const form = document.getElementById('auth-form');
const errBox = document.getElementById('form-error');
const isRegister = form.dataset.mode === 'register';
if (getUser()) location.href = '/dashboard.html';

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  errBox.hidden = true;
  if (!form.checkValidity()) { form.reportValidity(); return; }
  const btn = form.querySelector('button[type=submit]');
  btn.disabled = true;
  const body = { email: form.elements.email.value, password: form.elements.password.value };
  if (isRegister) body.name = form.elements.name.value;
  try {
    saveSession(await api(isRegister ? '/auth/register' : '/auth/login', { method: 'POST', body }));
    const next = new URLSearchParams(location.search).get('next');
    location.href = next && next.startsWith('/') && !next.startsWith('//') ? next : '/dashboard.html';
  } catch (err) {
    errBox.textContent = err.message;
    errBox.hidden = false;
    btn.disabled = false;
  }
});
