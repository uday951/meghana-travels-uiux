/* SegmentedControl (radiogroup) + Hotspot (disclosure with anchored tip) */
import { FLEET, MOBILE_CROP } from '../config.js';

export function initSegmented(root, onChange) {
  const opts = [...root.querySelectorAll('[role="radio"]')];
  const thumb = root.querySelector('.segmented__thumb');
  let current = Math.max(0, opts.findIndex((o) => o.getAttribute('aria-checked') === 'true'));
  const place = () => {
    const o = opts[current];
    thumb.style.width = `${o.offsetWidth}px`;
    thumb.style.transform = `translateX(${o.offsetLeft}px)`;
  };
  const select = (i, focus) => {
    current = i;
    opts.forEach((o, j) => { o.setAttribute('aria-checked', String(i === j)); o.tabIndex = i === j ? 0 : -1; });
    if (focus) opts[i].focus();
    place();
    onChange(opts[i].dataset.fleet);
  };
  opts.forEach((o, i) => {
    o.addEventListener('click', () => select(i, false));
    o.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (d) { e.preventDefault(); select((i + d + opts.length) % opts.length, true); }
    });
  });
  addEventListener('resize', place, { passive: true });
  document.fonts?.ready.then(place);
  select(current, false);
  return { place };
}

let openTip = null;
const closeOpen = () => { if (openTip) { openTip.btn.setAttribute('aria-expanded', 'false'); openTip.tip.hidden = true; openTip = null; } };
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && openTip) { const b = openTip.btn; closeOpen(); b.focus(); } });
document.addEventListener('click', (e) => { if (openTip && !e.target.closest('.hotspot')) closeOpen(); });

export function renderHotspots(layer, list, fleet) {
  closeOpen();
  const mobile = matchMedia('(max-width: 767px)').matches;
  const spots = FLEET[fleet] || [];
  layer.innerHTML = '';
  spots.forEach((s, i) => {
    let x = s.x;
    if (mobile) {
      x = ((s.x / 100 - MOBILE_CROP.from) / MOBILE_CROP.width) * 100;
      if (x < 6 || x > 94) return; // outside the portrait crop: still listed below
    }
    const id = `hs-${fleet}-${i}`;
    const el = document.createElement('div');
    let place = s.place ? `hotspot--${s.place}` : '';
    if (mobile && x > 70) place = 'hotspot--left';
    if (mobile && x < 30) place = 'hotspot--right';
    el.className = `hotspot ${place}`;
    el.style.setProperty('--x', `${x}%`);
    el.style.setProperty('--y', `${s.y}%`);
    el.innerHTML = `<button type="button" class="hotspot__btn" aria-expanded="false" aria-controls="${id}"><span class="sr-only">${s.t}</span></button>
      <div class="hotspot__tip" id="${id}" hidden><b>${s.t}</b>${s.d}</div>`;
    const btn = el.querySelector('button');
    const tip = el.querySelector('.hotspot__tip');
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const wasOpen = openTip && openTip.btn === btn;
      closeOpen();
      if (!wasOpen) { btn.setAttribute('aria-expanded', 'true'); tip.hidden = false; openTip = { btn, tip }; }
    });
    layer.appendChild(el);
  });
  if (list) list.innerHTML = spots.map((s) => `<li><span><b>${s.t}</b>${s.d}</span></li>`).join('');
}

export function initComfort(section) {
  const layer = section.querySelector('[data-hotspots]');
  const list = section.querySelector('[data-hotspot-list]');
  const photos = [...section.querySelectorAll('[data-fleet-photo]')];
  let fleet = 'sleeper';
  const show = (f) => {
    fleet = f;
    photos.forEach((p) => p.classList.toggle('is-active', p.dataset.fleetPhoto === f));
    renderHotspots(layer, list, f);
  };
  const seg = initSegmented(section.querySelector('[data-segmented]'), show);
  let mq = matchMedia('(max-width: 767px)');
  mq.addEventListener?.('change', () => show(fleet));
  return seg;
}
