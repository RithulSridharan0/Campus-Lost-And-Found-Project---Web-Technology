// User dashboard: my listings, claims I made, and claims on my items.
import { api, requireLogin } from './api.js';
import { h, fmtDate, notify } from './ui.js';

const user = requireLogin();
const root = document.getElementById('dash-root');
const badge = (s) => h('span', { class: `badge badge-${s}` }, s.charAt(0).toUpperCase() + s.slice(1));
const act = async (fn) => { try { await fn(); await load(); } catch (e) { notify(e.message, 'error'); } };

function listings(items) {
  if (!items.length) return h('div', { class: 'empty' }, h('p', {}, 'You have not posted anything yet.'), h('a', { class: 'btn', href: '/post.html' }, 'Post an item'));
  return h('div', { class: 'table-wrap' }, h('table', {},
    h('thead', {}, h('tr', {}, ['Item', 'Type', 'Status', 'Date', 'Actions'].map((t) => h('th', { scope: 'col' }, t)))),
    h('tbody', {}, items.map((i) => h('tr', {},
      h('td', {}, h('a', { href: `/item.html?id=${i._id}` }, i.title)),
      h('td', {}, badge(i.type)), h('td', {}, badge(i.status)), h('td', {}, fmtDate(i.date)),
      h('td', {},
        h('a', { class: 'btn btn-small btn-ghost', href: `/post.html?edit=${i._id}` }, 'Edit'),
        h('button', { class: 'btn btn-small btn-ghost', onclick: () => act(() => api(`/items/${i._id}`, { method: 'PUT', body: { status: i.status === 'open' ? 'claimed' : 'open' } })) }, i.status === 'open' ? 'Mark claimed' : 'Reopen'),
        h('button', { class: 'btn btn-small btn-danger', onclick: () => { if (confirm('Delete this listing?')) act(() => api(`/items/${i._id}`, { method: 'DELETE' })); } }, 'Delete')))))));
}

function myClaims(claims) {
  if (!claims.length) return h('p', { class: 'muted' }, 'You have not made any claims.');
  return h('div', { class: 'claim-list' }, claims.map((c) => h('div', { class: 'claim' },
    h('div', { class: 'badges' }, badge(c.status)),
    h('h3', {}, c.item ? h('a', { href: `/item.html?id=${c.item._id}` }, c.item.title) : 'Deleted item'),
    h('p', {}, c.message),
    c.status === 'approved' && c.item && c.item.owner ? h('p', {}, h('strong', {}, 'Approved. Contact: '), `${c.item.owner.name}, ${c.item.owner.email}`) : null,
    c.status === 'pending' ? h('button', { class: 'btn btn-small btn-ghost', onclick: () => act(() => api(`/claims/${c._id}`, { method: 'DELETE' })) }, 'Withdraw claim') : null)));
}

function receivedClaims(claims) {
  if (!claims.length) return h('p', { class: 'muted' }, 'No one has claimed your items yet.');
  return h('div', { class: 'claim-list' }, claims.map((c) => h('div', { class: 'claim' },
    h('div', { class: 'badges' }, badge(c.status)),
    h('h3', {}, c.item ? h('a', { href: `/item.html?id=${c.item._id}` }, c.item.title) : 'Deleted item'),
    h('p', {}, h('strong', {}, c.claimant ? `${c.claimant.name} (${c.claimant.email})` : 'Deleted user'), ' wrote:'),
    h('p', {}, c.message),
    c.status === 'pending' ? h('div', { class: 'panel-actions' },
      h('button', { class: 'btn btn-small btn-found', onclick: () => act(() => api(`/claims/${c._id}/status`, { method: 'PATCH', body: { status: 'approved' } })) }, 'Approve'),
      h('button', { class: 'btn btn-small btn-danger', onclick: () => act(() => api(`/claims/${c._id}/status`, { method: 'PATCH', body: { status: 'rejected' } })) }, 'Reject')) : null)));
}

async function load() {
  try {
    const [a, b, c] = await Promise.all([api('/items/mine'), api('/claims/mine'), api('/claims/received')]);
    root.replaceChildren(
      h('h2', {}, 'My listings'), listings(a.items),
      h('h2', {}, 'Claims on my items'), receivedClaims(c.claims),
      h('h2', {}, 'Claims I made'), myClaims(b.claims));
  } catch (e) {
    root.replaceChildren(h('p', { class: 'form-error' }, e.message));
  }
}
if (user) { document.getElementById('welcome').textContent = `Signed in as ${user.name}`; load(); }
