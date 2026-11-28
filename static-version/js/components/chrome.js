/* Global UI: Header (shrink, menu, Book Now), Reduce-motion toggle,
   JourneyRail, tablet progress bar, MobileBookingBar + sheet. */
import { initSearchForm, onTrip } from './booking-panel.js';

/* ---------- Smooth scrolling helper (Lenis when present) ---------- */
let lenis = null;
export const setLenis = (l) => { lenis = l; };
export function scrollToY(y, done) {
  y = Math.max(0, Math.round(y));
  const rm = document.documentElement.classList.contains('rm');
  if (lenis && !rm) lenis.scrollTo(y, { duration: 1.2, onComplete: done });
  else { window.scrollTo({ top: y, behavior: rm ? 'auto' : 'smooth' }); if (done) setTimeout(done, rm ? 0 : 600); }
}
const headerH = () => document.querySelector('[data-header]').offsetHeight;
export const docTop = (el) => el.getBoundingClientRect().top + window.scrollY;

/* ---------- Header ---------- */
export function initHeader({ openTab }) {
  const header = document.querySelector('[data-header]');
  let compact = false;
  const onScroll = () => {
    const c = window.scrollY > 8;
    if (c !== compact) { compact = c; header.classList.toggle('is-compact', c); }
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Menu popover
  const menu = header.querySelector('[data-menu]');
  const btn = menu.querySelector('[data-menu-btn]');
  const panel = menu.querySelector('.menu__panel');
  const setOpen = (open) => {
    btn.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
    if (open) (panel.querySelector('a:not([hidden]), input') || panel).focus?.();
  };
  btn.addEventListener('click', () => setOpen(panel.hidden));
  document.addEventListener('click', (e) => { if (!panel.hidden && !menu.contains(e.target)) setOpen(false); });
  menu.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) { setOpen(false); btn.focus(); } });
  panel.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });

  // In-page anchors + tab deep links
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.hasAttribute('data-placeholder-link')) { if (a) e.preventDefault(); return; }
    const id = a.getAttribute('href').slice(1);
    if (a.hasAttribute('data-book-now') || a.hasAttribute('data-skip-booking')) { e.preventDefault(); focusBooking(openTab, 'search'); return; }
    if (a.dataset.openTab) { e.preventDefault(); focusBooking(openTab, a.dataset.openTab); return; }
    if (a.dataset.route) return; // handled by route chips
    const target = id ? document.getElementById(id) : null;
    if (!target) return;
    e.preventDefault();
    scrollToY(id === 'top' ? 0 : docTop(target) - headerH() + 1, () => {
      const h = target.querySelector('h2, h1');
      if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
    });
  });
}

/* Book Now / Skip to booking / Manage / Track: scroll to the panel and focus the first field */
export function focusBooking(openTab, tab = 'search') {
  const panel = document.querySelector('#booking-panel');
  openTab?.(tab);
  const field = panel.querySelector(tab === 'search' ? '#booking-from' : tab === 'manage' ? '#manage-pnr' : '#track-id');
  const y = docTop(panel) - headerH() - 24;
  const near = Math.abs(window.scrollY - y) < 4;
  if (near) { field.focus(); return; }
  scrollToY(y, () => field.focus({ preventScroll: true }));
}

/* ---------- Reduce motion toggle (header menu + footer), remembered ---------- */
export function initMotionToggle(onChange) {
  const html = document.documentElement;
  const toggles = [...document.querySelectorAll('[data-motion-toggle]')];
  const sync = () => toggles.forEach((t) => { t.checked = html.classList.contains('rm'); });
  toggles.forEach((t) => t.addEventListener('change', () => {
    html.classList.toggle('rm', t.checked);
    try { localStorage.setItem('mt-reduce-motion', t.checked ? '1' : '0'); } catch (e) {}
    sync();
    onChange(t.checked);
  }));
  sync();
}

/* ---------- Journey rail + tablet progress bar ---------- */
export function initRail(getStops) {
  const rail = document.querySelector('[data-rail]');
  const buttons = [...rail.querySelectorAll('[data-rail-stop]')];
  const bar = document.querySelector('[data-progress]');
  let current = '';
  buttons.forEach((b) => b.addEventListener('click', () => {
    const s = getStops().find((x) => x.name === b.dataset.railStop);
    if (s) scrollToY(s.scroll);
  }));
  const update = () => {
    const y = window.scrollY;
    const stops = getStops();
    let name = stops[0]?.name;
    for (const s of stops) if (y >= s.scroll - window.innerHeight * 0.35) name = s.name;
    if (name !== current) {
      current = name;
      buttons.forEach((b) => (b.dataset.railStop === name ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
    }
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
  };
  addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  update();
  return { update };
}

/* ---------- Mobile booking bar + full booking sheet ---------- */
export function initMobileBar() {
  const bar = document.querySelector('[data-mobile-bar]');
  const sheet = document.querySelector('[data-sheet]');
  const body = sheet.querySelector('[data-sheet-body]');
  const summary = bar.querySelector('[data-mobile-summary]');
  bar.hidden = false;

  // Build the sheet from the hero booking panel (same component, unique ids)
  const src = document.querySelector('#booking-panel');
  const clone = src.cloneNode(true);
  clone.removeAttribute('id'); clone.removeAttribute('data-occlude');
  clone.querySelectorAll('[id]').forEach((el) => { el.id = `sheet-${el.id}`; });
  clone.querySelectorAll('[for]').forEach((el) => el.setAttribute('for', `sheet-${el.getAttribute('for')}`));
  ['aria-controls', 'aria-labelledby'].forEach((a) => clone.querySelectorAll(`[${a}]`).forEach((el) => el.setAttribute(a, `sheet-${el.getAttribute(a)}`)));
  clone.querySelectorAll('[data-ready]').forEach((el) => el.removeAttribute('data-ready'));
  clone.querySelectorAll('.combobox__list').forEach((l) => { l.hidden = true; l.innerHTML = ''; });
  clone.querySelectorAll('[data-booking-status]').forEach((s) => { s.textContent = ''; });
  body.appendChild(clone);

  const open = () => { sheet.showModal(); clone.querySelector('[role="tab"][aria-selected="true"]')?.focus(); };
  bar.querySelectorAll('[data-mobile-open]').forEach((b) => b.addEventListener('click', open));
  sheet.querySelector('[data-sheet-close]').addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.close(); });

  onTrip((t) => { summary.textContent = t.from && t.to ? `${t.from} → ${t.to}` : 'Choose your route'; });

  // Hide while any booking form is on screen
  const visible = new Set();
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => (en.isIntersecting ? visible.add(en.target) : visible.delete(en.target)));
    bar.classList.toggle('is-away', visible.size > 0);
  }, { threshold: 0.15 });
  document.querySelectorAll('#booking-panel, .booking-bar').forEach((el) => io.observe(el));
  return { clone, open };
}

/* ---------- Gauges switch on when seen ---------- */
export function initGauges() {
  const g = document.querySelector('[data-gauges]');
  if (!g) return;
  const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { g.classList.add('is-on'); io.disconnect(); } }, { threshold: 0.3 });
  io.observe(g);
}
export { initSearchForm };
