import { h, fmtDate } from './ui.js';
import { mountComments } from './comments.js';

const metaRow = (k, v) => h('div', {}, h('dt', {}, k), h('dd', {}, v));

// A listing card styled like a luggage tag, with an expandable comment section underneath.
export function itemCard(item) {
  const panel = h('div', { class: 'comments-panel', hidden: true });
  let mounted = false;
  const toggle = h('button', {
    class: 'btn btn-ghost btn-small', 'aria-expanded': 'false',
    onclick: () => {
      const show = panel.hidden;
      panel.hidden = !show;
      toggle.setAttribute('aria-expanded', String(show));
      if (show && !mounted) { mounted = true; mountComments(panel, item._id); }
    },
  }, 'Comments');
  const short = item.description.length > 110 ? item.description.slice(0, 110) + '…' : item.description;
  return h('article', { class: `tag tag-${item.type}` },
    item.hasImage ? h('img', { class: 'tag-img', src: `/api/items/${item._id}/image`, alt: `Photo of ${item.title}`, loading: 'lazy' }) : null,
    h('div', { class: 'tag-body' },
      h('div', { class: 'badges' },
        h('span', { class: `badge badge-${item.type}` }, item.type === 'lost' ? 'Lost' : 'Found'),
        item.status === 'claimed' ? h('span', { class: 'badge badge-claimed' }, 'Claimed') : null),
      h('h3', {}, h('a', { href: `/item.html?id=${item._id}` }, item.title)),
      h('p', { class: 'desc' }, short),
      h('dl', { class: 'meta' },
        metaRow('Category', item.category), metaRow('Location', item.location),
        metaRow(item.type === 'lost' ? 'Lost on' : 'Found on', fmtDate(item.date))),
      h('div', { class: 'tag-actions' }, h('a', { class: 'btn btn-small', href: `/item.html?id=${item._id}` }, 'View details'), toggle)),
    panel);
}
