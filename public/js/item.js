// Item detail page: details, claim form, owner controls and comments.
import { api, getUser } from './api.js';
import { h, fmtDate, notify } from './ui.js';
import { mountComments } from './comments.js';

const root = document.getElementById('item-root');
const id = new URLSearchParams(location.search).get('id');
const user = getUser();

function claimBox(item) {
  const isLost = item.type === 'lost';
  if (!user) {
    return h('p', {}, h('a', { href: '/login.html?next=' + encodeURIComponent(location.pathname + location.search) }, 'Log in'), isLost ? ' to tell the owner you found this.' : ' to claim this item.');
  }
  const msg = h('textarea', { id: 'claim-msg', rows: 3, maxlength: 500, required: true, minlength: 10,
    placeholder: isLost ? 'Where did you find it? How can the owner reach you?' : 'Describe something only the owner would know (marks, contents, where you lost it).' });
  const err = h('p', { class: 'form-error', role: 'alert', hidden: true });
  const form = h('form', { onsubmit: async (e) => {
    e.preventDefault();
    err.hidden = true;
    if (!form.checkValidity()) { form.reportValidity(); return; }
    try {
      await api('/claims', { method: 'POST', body: { itemId: item._id, message: msg.value } });
      form.replaceWith(h('p', {}, 'Claim sent. Track it in ', h('a', { href: '/dashboard.html' }, 'your dashboard'), '.'));
    } catch (x) { err.textContent = x.message; err.hidden = false; }
  } },
    h('h3', {}, isLost ? 'Did you find this?' : 'Is this yours?'),
    h('label', { for: 'claim-msg' }, isLost ? 'Message to the owner' : 'Why is it yours?'),
    h('div', { class: 'field' }, msg), err,
    h('button', { class: 'btn', type: 'submit' }, isLost ? 'Send message' : 'Submit claim'));
  return form;
}

function ownerControls(item) {
  const toggleStatus = async () => {
    try { await api(`/items/${item._id}`, { method: 'PUT', body: { status: item.status === 'open' ? 'claimed' : 'open' } }); location.reload(); }
    catch (e) { notify(e.message, 'error'); }
  };
  const remove = async () => {
    if (!confirm('Delete this listing and its comments and claims?')) return;
    try { await api(`/items/${item._id}`, { method: 'DELETE' }); location.href = '/dashboard.html'; }
    catch (e) { notify(e.message, 'error'); }
  };
  return h('div', {}, h('h3', {}, 'Manage this listing'),
    h('div', { class: 'panel-actions' },
      h('a', { class: 'btn btn-ghost', href: `/post.html?edit=${item._id}` }, 'Edit'),
      h('button', { class: 'btn btn-ghost', onclick: toggleStatus }, item.status === 'open' ? 'Mark as claimed' : 'Reopen'),
      h('button', { class: 'btn btn-danger', onclick: remove }, 'Delete')),
    h('p', { class: 'hint' }, 'Review incoming claims from your dashboard.'));
}

function render(item) {
  document.title = `${item.title} | Campus Lost & Found`;
  const isOwner = user && item.owner && item.owner._id === user.id;
  const row = (k, v) => h('div', {}, h('dt', {}, k), h('dd', {}, v));
  const comments = h('div', { class: 'panel' });
  let action;
  if (isOwner || (user && user.role === 'admin')) action = ownerControls(item);
  else if (item.status !== 'open') action = h('p', {}, 'This item has already been claimed.');
  else action = claimBox(item);

  root.replaceChildren(h('div', { class: 'detail' },
    item.hasImage ? h('img', { class: 'detail-img', src: `/api/items/${item._id}/image`, alt: `Photo of ${item.title}` })
                  : h('div', { class: 'noimg' }, item.category),
    h('div', {},
      h('div', { class: 'badges' },
        h('span', { class: `badge badge-${item.type}` }, item.type === 'lost' ? 'Lost' : 'Found'),
        h('span', { class: `badge badge-${item.status}` }, item.status === 'open' ? 'Open' : 'Claimed')),
      h('h1', {}, item.title),
      h('p', { style: 'white-space:pre-wrap' }, item.description),
      h('dl', { class: 'meta' },
        row('Category', item.category), row('Location', item.location),
        row(item.type === 'lost' ? 'Lost on' : 'Found on', fmtDate(item.date)),
        row('Posted by', item.owner ? item.owner.name : 'Deleted user')),
      h('div', { class: 'panel' }, action))),
    comments);
  mountComments(comments, item._id);
}

(async () => {
  if (!id) { root.replaceChildren(h('p', { class: 'form-error' }, 'No item selected.')); return; }
  try { render((await api(`/items/${id}`)).item); }
  catch (e) {
    root.replaceChildren(h('div', { class: 'empty' }, h('h2', {}, 'Item not found'), h('p', {}, e.message), h('a', { class: 'btn', href: '/browse.html' }, 'Back to browse')));
  }
})();
