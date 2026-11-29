// Create a new lost/found report, or edit one (?edit=<id>).
import { api, requireLogin } from './api.js';
import { h, fmtDate } from './ui.js';

async function main() {
  if (!requireLogin()) return;
  const form = document.getElementById('item-form');
  const errBox = document.getElementById('form-error');
  const dupBox = document.getElementById('dup-box');
  const submitBtn = document.getElementById('submit-btn');
  const params = new URLSearchParams(location.search);
  const editId = params.get('edit');
  const today = new Date().toISOString().slice(0, 10);
  form.elements.date.max = today;
  form.elements.date.value = today;
  if (['lost', 'found'].includes(params.get('type'))) form.elements.type.value = params.get('type');

  if (editId) {
    document.getElementById('page-title').textContent = 'Edit your listing';
    document.getElementById('image-field').hidden = true;
    submitBtn.textContent = 'Save changes';
    try {
      const { item } = await api(`/items/${editId}`);
      for (const k of ['type', 'title', 'category', 'description', 'location']) form.elements[k].value = item[k];
      form.elements.date.value = item.date.slice(0, 10);
    } catch (e) { errBox.textContent = e.message; errBox.hidden = false; }
  }

  // Custom feature: duplicate-item alert while typing the item name.
  let timer;
  async function checkDuplicates() {
    if (editId) return;
    const title = form.elements.title.value.trim();
    if (title.length < 3) { dupBox.hidden = true; return; }
    try {
      const { matches } = await api('/items/duplicates?' + new URLSearchParams({ title, category: form.elements.category.value }));
      if (!matches.length) { dupBox.hidden = true; return; }
      dupBox.replaceChildren(
        h('strong', {}, 'Similar items are already listed'),
        h('p', {}, 'Check these first. Your item may already be posted, or one of them may be a match.'),
        h('ul', {}, ...matches.map((m) => h('li', {},
          h('a', { href: `/item.html?id=${m._id}`, target: '_blank', rel: 'noopener' }, m.title),
          ` (${m.type}, ${m.location}, ${fmtDate(m.date)})`))));
      dupBox.hidden = false;
    } catch { dupBox.hidden = true; }
  }
  form.elements.title.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(checkDuplicates, 500); });
  form.elements.category.addEventListener('change', checkDuplicates);

  // Image checks and preview.
  const preview = document.getElementById('preview');
  form.elements.image.addEventListener('change', (e) => {
    const file = e.target.files[0];
    preview.hidden = true;
    errBox.hidden = true;
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 2 * 1024 * 1024) {
      errBox.textContent = 'Choose a JPG, PNG or WebP image under 2 MB.';
      errBox.hidden = false;
      e.target.value = '';
      return;
    }
    preview.src = URL.createObjectURL(file);
    preview.hidden = false;
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errBox.hidden = true;
    if (!form.checkValidity()) { form.reportValidity(); return; }
    submitBtn.disabled = true;
    try {
      let res;
      if (editId) {
        const body = Object.fromEntries(['type', 'title', 'category', 'description', 'location', 'date'].map((k) => [k, form.elements[k].value]));
        res = await api(`/items/${editId}`, { method: 'PUT', body });
      } else {
        res = await api('/items', { method: 'POST', form: new FormData(form) });
      }
      location.href = `/item.html?id=${res.item._id}`;
    } catch (err) {
      errBox.textContent = err.message;
      errBox.hidden = false;
      submitBtn.disabled = false;
    }
  });
}
main();
