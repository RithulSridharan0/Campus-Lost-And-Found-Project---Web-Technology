import { api } from './api.js';
import { h } from './ui.js';
import { itemCard } from './cards.js';

document.getElementById('hero-search').addEventListener('submit', (e) => {
  e.preventDefault();
  const p = new URLSearchParams();
  const q = e.target.elements.q.value.trim();
  const type = e.target.elements.type.value;
  if (q) p.set('q', q);
  if (type) p.set('type', type);
  location.href = '/browse.html' + (p.toString() ? '?' + p : '');
});

(async () => {
  const box = document.getElementById('recent');
  try {
    const { items } = await api('/items?limit=6&status=open');
    box.replaceChildren(...(items.length
      ? items.map(itemCard)
      : [h('div', { class: 'empty' }, h('p', {}, 'Nothing has been reported yet.'), h('a', { class: 'btn', href: '/post.html' }, 'Post the first item'))]));
  } catch (e) {
    box.replaceChildren(h('p', { class: 'form-error' }, e.message));
  }
})();
