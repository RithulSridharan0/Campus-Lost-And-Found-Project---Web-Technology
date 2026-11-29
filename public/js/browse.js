import { api } from './api.js';
import { h } from './ui.js';
import { itemCard } from './cards.js';

const form = document.getElementById('filters');
const results = document.getElementById('results');
const count = document.getElementById('count');

// Pre-fill the filters from the URL (e.g. from the home page search).
const initial = new URLSearchParams(location.search);
for (const el of form.elements) if (el.name && initial.has(el.name)) el.value = initial.get(el.name);

async function search() {
  const p = new URLSearchParams();
  for (const el of form.elements) if (el.name && el.value.trim()) p.set(el.name, el.value.trim());
  history.replaceState(null, '', p.toString() ? '?' + p : location.pathname);
  p.set('limit', '60');
  results.setAttribute('aria-busy', 'true');
  try {
    const { items } = await api('/items?' + p);
    count.textContent = `${items.length} item${items.length === 1 ? '' : 's'} found`;
    results.replaceChildren(...(items.length
      ? items.map(itemCard)
      : [h('div', { class: 'empty' }, h('h3', {}, 'No items match your search'), h('p', {}, 'Try fewer filters, or post the item yourself so others can help.'), h('a', { class: 'btn', href: '/post.html' }, 'Post an item'))]));
  } catch (e) {
    results.replaceChildren(h('p', { class: 'form-error' }, e.message));
  } finally {
    results.removeAttribute('aria-busy');
  }
}

let timer;
form.addEventListener('input', (e) => {
  clearTimeout(timer);
  timer = setTimeout(search, e.target.type === 'search' || e.target.type === 'text' ? 350 : 0);
});
form.addEventListener('submit', (e) => { e.preventDefault(); search(); });
form.addEventListener('reset', () => setTimeout(search, 0));
search();
