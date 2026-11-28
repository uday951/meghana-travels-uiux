/* DestinationMarker + Postcard. The map bus itself is driven by the
   scroll system (js/scroll/journey.js) through `setActive`. */
import { DESTINATIONS } from '../config.js';

const val = (v) => (v && v.ph ? `<span class="ph" title="${v.note}">${v.text}</span>` : (v && v.text) || v || '');

export function initRoutesMap(section, { onView } = {}) {
  const frame = section.querySelector('.map-frame');
  const card = section.querySelector('[data-postcard]');
  const markers = [...section.querySelectorAll('.marker[data-dest]')];
  const rows = [...section.querySelectorAll('[data-route-line] [data-dest]')];
  const f = (s) => card.querySelector(s);
  let active = null;
  const mobile = () => matchMedia('(max-width: 767px)').matches;

  function fill(key) {
    const d = DESTINATIONS[key];
    f('[data-postcard-city]').textContent = d.city;
    f('[data-postcard-time]').innerHTML = val(d.time);
    f('[data-postcard-fare]').innerHTML = val(d.fare);
    f('[data-postcard-deps]').innerHTML = val(d.deps);
    f('[data-postcard-photo]').innerHTML = d.photo
      ? `<picture><source type="image/avif" srcset="assets/img/${d.photo}-480.avif"><source type="image/webp" srcset="assets/img/${d.photo}-480.webp"><img src="assets/img/${d.photo}-800.jpg" width="480" height="600" alt="${d.alt}" decoding="async"></picture>`
      : `<div class="ph-slot">${d.slot}</div>`;
    f('[data-postcard-cta]').dataset.city = d.city;
    f('[data-postcard-cta]').setAttribute('aria-label', `View buses to ${d.city}`);
  }

  function position(key) {
    if (mobile()) { card.style.removeProperty('--pc-x'); card.style.removeProperty('--pc-y'); return; }
    const m = markers.find((x) => x.dataset.dest === key);
    const fr = frame.getBoundingClientRect();
    const r = m.querySelector('.marker__dot').getBoundingClientRect();
    const cw = card.offsetWidth, ch = card.offsetHeight;
    let x = r.left + r.width / 2 - fr.left - cw / 2;
    let y = r.top - fr.top - ch - 22;
    if (y < 12) y = r.bottom - fr.top + 44; // no room above: drop below the marker
    x = Math.max(12, Math.min(fr.width - cw - 12, x));
    y = Math.max(12, Math.min(fr.height - ch - 12, y));
    card.style.setProperty('--pc-x', `${x}px`);
    card.style.setProperty('--pc-y', `${y}px`);
  }

  function setActive(key, { announce = true } = {}) {
    if (key === active) return;
    active = key;
    [...markers, ...rows].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.dest === key)));
    if (!key) { card.classList.remove('is-shown'); return; }
    card.setAttribute('aria-live', announce ? 'polite' : 'off');
    card.hidden = false;
    fill(key);
    card.classList.remove('is-shown');
    requestAnimationFrame(() => { position(key); requestAnimationFrame(() => card.classList.add('is-shown')); });
  }

  [...markers, ...rows].forEach((b) => b.addEventListener('click', () => {
    setActive(b.dataset.dest);
    if (mobile()) card.querySelector('[data-postcard-cta]').focus({ preventScroll: true });
  }));
  f('[data-postcard-close]').addEventListener('click', () => setActive(null));
  card.addEventListener('keydown', (e) => { if (e.key === 'Escape') setActive(null); });
  f('[data-postcard-cta]').addEventListener('click', (e) => onView?.(e.currentTarget.dataset.city));
  addEventListener('resize', () => active && position(active), { passive: true });
  return { setActive, get active() { return active; } };
}
