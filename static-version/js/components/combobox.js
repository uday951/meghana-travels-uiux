/* Combobox: WAI-ARIA 1.2 editable combobox with list autocomplete.
   Markup: [data-combobox] > input[role=combobox] + ul[role=listbox] */
import { CITIES } from '../config.js';

let uid = 0;
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function initCombobox(root) {
  const input = root.querySelector('[role="combobox"]');
  const list = root.querySelector('[role="listbox"]');
  if (!input || !list || root.dataset.ready) return;
  root.dataset.ready = '1';
  input.removeAttribute('list'); // datalist is the no-JS fallback only
  let items = [];
  let active = -1;

  const render = () => {
    const q = input.value.trim().toLowerCase();
    const starts = CITIES.filter(([c]) => c.toLowerCase().startsWith(q));
    const has = CITIES.filter(([c]) => !c.toLowerCase().startsWith(q) && c.toLowerCase().includes(q));
    items = q ? [...starts, ...has] : CITIES.slice(0, 8);
    const id = list.id;
    list.innerHTML = items.length
      ? items.map(([c, s], i) => {
          const hl = q ? esc(c).replace(new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'i'), '<mark>$1</mark>') : esc(c);
          return `<li role="option" id="${id}-o${i}" aria-selected="false" data-value="${esc(c)}">${hl}<small>${esc(s)}</small></li>`;
        }).join('')
      : `<li class="combobox__empty" role="presentation">No matching city. We'll add more routes soon.</li>`;
    active = -1;
    input.removeAttribute('aria-activedescendant');
  };
  const open = () => { render(); list.hidden = false; input.setAttribute('aria-expanded', 'true'); };
  const close = () => { list.hidden = true; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); active = -1; };
  const move = (dir) => {
    const opts = list.querySelectorAll('[role="option"]');
    if (!opts.length) return;
    active = (active + dir + opts.length) % opts.length;
    opts.forEach((o, i) => o.setAttribute('aria-selected', String(i === active)));
    input.setAttribute('aria-activedescendant', opts[active].id);
    opts[active].scrollIntoView({ block: 'nearest' });
  };
  const choose = (value) => {
    input.value = value;
    close();
    input.dispatchEvent(new Event('change', { bubbles: true }));
  };

  input.addEventListener('input', open);
  input.addEventListener('focus', () => { if (!input.value) open(); });
  input.addEventListener('click', () => { if (list.hidden) open(); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); if (list.hidden) open(); move(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (list.hidden) open(); move(-1); }
    else if (e.key === 'Enter' && !list.hidden && active >= 0) { e.preventDefault(); choose(items[active][0]); }
    else if (e.key === 'Escape') { if (!list.hidden) { e.preventDefault(); e.stopPropagation(); close(); } else input.value = ''; }
    else if (e.key === 'Tab' && !list.hidden && active >= 0) { choose(items[active][0]); }
  });
  input.addEventListener('blur', () => {
    // Snap a case-insensitive exact match to the canonical name
    const m = CITIES.find(([c]) => c.toLowerCase() === input.value.trim().toLowerCase());
    if (m && m[0] !== input.value) input.value = m[0];
    setTimeout(close, 120);
  });
  list.addEventListener('mousedown', (e) => e.preventDefault());
  list.addEventListener('click', (e) => {
    const o = e.target.closest('[role="option"]');
    if (o) choose(o.dataset.value);
  });
  return { input, close, uid: ++uid };
}
