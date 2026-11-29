// DOM helpers, header/footer, toasts and date formatting.
import { getUser, clearSession } from './api.js';

// h('div', { class: 'x', onclick: fn }, 'text', childNode) builds elements safely (no innerHTML).
export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) {
    if (kid == null || kid === false) continue;
    el.append(kid.nodeType ? kid : document.createTextNode(kid));
  }
  return el;
}

export const fmtDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export function timeAgo(d) {
  const s = Math.floor((Date.now() - new Date(d)) / 1000);
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60); if (m < 60) return `${m} min ago`;
  const hr = Math.floor(m / 60); if (hr < 24) return `${hr} h ago`;
  const days = Math.floor(hr / 24); if (days < 30) return `${days} d ago`;
  return fmtDate(d);
}

export function notify(message, type = 'ok') {
  const t = h('div', { class: `toast ${type === 'error' ? 'error' : ''}`, role: 'status' }, message);
  document.body.append(t);
  setTimeout(() => t.remove(), 3500);
}

function renderHeader() {
  const host = document.getElementById('site-header');
  if (!host) return;
  const user = getUser();
  const path = location.pathname === '/index.html' ? '/' : location.pathname;
  const link = (href, text) => h('a', { href, 'aria-current': path === href ? 'page' : false }, text);
  const nav = h('nav', { id: 'nav', 'aria-label': 'Main' },
    link('/', 'Home'), link('/browse.html', 'Browse items'), link('/post.html', 'Post an item'),
    ...(user
      ? [link('/dashboard.html', 'My dashboard'),
         user.role === 'admin' ? link('/admin.html', 'Admin') : null,
         h('button', { class: 'linklike', onclick: () => { clearSession(); location.href = '/'; } }, 'Log out')]
      : [link('/login.html', 'Log in'), h('a', { href: '/register.html', class: 'btn btn-small' }, 'Sign up')]));
  const toggle = h('button', {
    class: 'menu-btn', 'aria-controls': 'nav', 'aria-expanded': 'false',
    onclick: (e) => e.currentTarget.setAttribute('aria-expanded', nav.classList.toggle('open')),
  }, 'Menu');
  host.append(h('a', { href: '/', class: 'brand' }, h('span', { class: 'brand-mark', 'aria-hidden': 'true' }), 'Campus Lost & Found'), toggle, nav);
}

function renderFooter() {
  const host = document.getElementById('site-footer');
  if (host) host.textContent = 'Campus Lost & Found Portal. Web Technology and Internet Programming project, Sai University, 2026-2027.';
}

renderHeader();
renderFooter();
