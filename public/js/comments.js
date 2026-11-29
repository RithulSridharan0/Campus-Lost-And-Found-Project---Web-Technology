// Comment section shown under each post. Anyone can read; logged-in users can write.
import { api, getUser } from './api.js';
import { h, notify, timeAgo } from './ui.js';

export async function mountComments(root, itemId) {
  const user = getUser();
  const list = h('div', { class: 'comment-list', role: 'list', 'aria-live': 'polite' });
  root.replaceChildren(h('h4', {}, 'Comments'), list);

  const row = (c) => {
    const canDelete = user && (user.id === (c.author && c.author._id) || user.role === 'admin');
    return h('div', { class: 'comment', role: 'listitem' },
      h('div', { class: 'comment-head' },
        h('strong', {}, (c.author && c.author.name) || 'Deleted user'),
        c.author && c.author.role === 'admin' ? h('span', { class: 'badge badge-admin' }, 'Admin') : null,
        h('time', { datetime: c.createdAt }, timeAgo(c.createdAt))),
      h('p', {}, c.text),
      canDelete ? h('button', { class: 'linklike danger', onclick: async () => {
        if (!confirm('Delete this comment?')) return;
        try { await api(`/comments/${c._id}`, { method: 'DELETE' }); await load(); } catch (e) { notify(e.message, 'error'); }
      } }, 'Delete') : null);
  };

  async function load() {
    try {
      const { comments } = await api(`/items/${itemId}/comments`);
      list.replaceChildren(...(comments.length ? comments.map(row) : [h('p', { class: 'muted' }, 'No comments yet. Ask a question or share what you know.')]));
    } catch (e) {
      list.replaceChildren(h('p', { class: 'form-error' }, e.message));
    }
  }

  if (user) {
    const box = h('textarea', { rows: 2, maxlength: 500, required: true, placeholder: 'Write a comment…', 'aria-label': 'Your comment' });
    root.append(h('form', { class: 'comment-form', onsubmit: async (e) => {
      e.preventDefault();
      const text = box.value.trim();
      if (!text) return;
      try { await api(`/items/${itemId}/comments`, { method: 'POST', body: { text } }); box.value = ''; await load(); }
      catch (err) { notify(err.message, 'error'); }
    } }, box, h('button', { class: 'btn btn-small', type: 'submit' }, 'Post comment')));
  } else {
    root.append(h('p', { class: 'muted' }, h('a', { href: '/login.html?next=' + encodeURIComponent(location.pathname + location.search) }, 'Log in'), ' to join the conversation.'));
  }
  await load();
}
