// Shared helpers: session storage and a small wrapper around the Fetch API.
export const getToken = () => localStorage.getItem('token');

export function getUser() {
  try { return JSON.parse(localStorage.getItem('user')); } catch { return null; }
}
export function saveSession({ token, user }) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
}
export function clearSession() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

// api('/items') or api('/items', { method: 'POST', body: {...} }) or { form: FormData }
export async function api(path, { method = 'GET', body, form } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  let payload;
  if (form) payload = form;
  else if (body) { headers['Content-Type'] = 'application/json'; payload = JSON.stringify(body); }
  const res = await fetch('/api' + path, { method, headers, body: payload });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && token) clearSession();
    const err = new Error(data.message || 'Request failed. Please try again.');
    err.status = res.status;
    throw err;
  }
  return data;
}

// Redirects to login if there is no session (or the wrong role). The server still enforces access.
export function requireLogin(role) {
  const user = getUser();
  if (!user) {
    location.href = '/login.html?next=' + encodeURIComponent(location.pathname + location.search);
    return null;
  }
  if (role && user.role !== role) { location.href = '/'; return null; }
  return user;
}
