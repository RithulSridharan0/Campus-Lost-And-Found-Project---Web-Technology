// Admin dashboard: statistics, listings, claims and users.
import { api, requireLogin } from './api.js';
import { h, fmtDate, notify } from './ui.js';

const user = requireLogin('admin');
const root = document.getElementById('admin-root');
const badge = (s) => h('span', { class: `badge badge-${s}` }, s.charAt(0).toUpperCase() + s.slice(1));
const act = async (fn) => { try { await fn(); await load(); } catch (e) { notify(e.message, 'error'); } };
const table = (heads, rows) => h('div', { class: 'table-wrap' }, h('table', {},
  h('thead', {}, h('tr', {}, heads.map((t) => h('th', { scope: 'col' }, t)))), h('tbody', {}, rows)));

function stats(s) {
  const card = (n, label) => h('div', { class: 'stat' }, h('strong', {}, String(n)), h('span', {}, label));
  const max = Math.max(1, ...s.categories.map((c) => c.count));
  return [
    h('div', { class: 'stats' }, card(s.users, 'Users'), card(s.items.total, 'Listings'), card(s.items.lost, 'Lost'), card(s.items.found, 'Found'),
      card(s.items.claimed, 'Items claimed'), card(s.claims.pending, 'Pending claims'), card(s.claims.approved, 'Approved'), card(s.claims.rejected, 'Rejected')),
    h('div', { class: 'bars' }, h('h3', {}, 'Listings by category'),
      ...s.categories.map((c) => h('div', { class: 'bar-row' }, h('span', {}, c.name),
        h('div', { class: 'bar', role: 'img', 'aria-label': `${c.name}: ${c.count}` }, h('i', { style: `width:${(c.count / max) * 100}%` })), h('span', {}, String(c.count))))),
  ];
}

function itemRows(items) {
  return items.map((i) => {
    const sel = h('select', { 'aria-label': `Status of ${i.title}`, onchange: () => act(() => api(`/items/${i._id}`, { method: 'PUT', body: { status: sel.value } })) },
      h('option', { value: 'open', selected: i.status === 'open' }, 'Open'), h('option', { value: 'claimed', selected: i.status === 'claimed' }, 'Claimed'));
    return h('tr', {},
      h('td', {}, h('a', { href: `/item.html?id=${i._id}` }, i.title)), h('td', {}, badge(i.type)),
      h('td', {}, i.owner ? i.owner.name : 'Deleted user'), h('td', {}, fmtDate(i.date)), h('td', {}, sel),
      h('td', {}, h('button', { class: 'btn btn-small btn-danger', onclick: () => { if (confirm(`Delete "${i.title}"?`)) act(() => api(`/items/${i._id}`, { method: 'DELETE' })); } }, 'Delete')));
  });
}

function claimRows(claims) {
  return claims.map((c) => h('tr', {},
    h('td', {}, c.item ? h('a', { href: `/item.html?id=${c.item._id}` }, c.item.title) : 'Deleted item'),
    h('td', {}, c.claimant ? `${c.claimant.name} (${c.claimant.email})` : 'Deleted user'),
    h('td', {}, c.message), h('td', {}, badge(c.status)),
    h('td', {}, c.status === 'pending' ? [
      h('button', { class: 'btn btn-small btn-found', onclick: () => act(() => api(`/claims/${c._id}/status`, { method: 'PATCH', body: { status: 'approved' } })) }, 'Approve'),
      h('button', { class: 'btn btn-small btn-danger', onclick: () => act(() => api(`/claims/${c._id}/status`, { method: 'PATCH', body: { status: 'rejected' } })) }, 'Reject')] : '')));
}

async function load() {
  try {
    const [s, i, c, u] = await Promise.all([api('/admin/stats'), api('/items?limit=100'), api('/claims/all'), api('/admin/users')]);
    root.replaceChildren(
      ...stats(s),
      h('h2', {}, 'All listings'), table(['Item', 'Type', 'Posted by', 'Date', 'Status', 'Actions'], itemRows(i.items)),
      h('h2', {}, 'All claims'), table(['Item', 'Claimant', 'Message', 'Status', 'Actions'], claimRows(c.claims)),
      h('h2', {}, 'Users'), table(['Name', 'Email', 'Role', 'Joined'], u.users.map((x) => h('tr', {}, h('td', {}, x.name), h('td', {}, x.email), h('td', {}, x.role), h('td', {}, fmtDate(x.createdAt))))));
  } catch (e) {
    root.replaceChildren(h('p', { class: 'form-error' }, e.message));
  }
}
if (user) load();
