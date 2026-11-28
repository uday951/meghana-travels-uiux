/* Scroll + focus helpers shared by the header, rail, chips and booking panel. */
import { ui } from '../store.js';

let lenis = null;
export const setLenis = (l) => { lenis = l; };
export const docTop = (el) => el.getBoundingClientRect().top + window.scrollY;
const headerH = () => document.querySelector('[data-header]')?.offsetHeight || 64;

export function scrollToY(y, done) {
  y = Math.max(0, Math.round(y));
  const rm = document.documentElement.classList.contains('rm');
  if (lenis && !rm) lenis.scrollTo(y, { duration: 1.2, onComplete: done });
  else { window.scrollTo({ top: y, behavior: rm ? 'auto' : 'smooth' }); if (done) setTimeout(done, rm ? 0 : 650); }
}

export function scrollToSection(id) {
  const target = document.getElementById(id);
  if (!target) return;
  scrollToY(id === 'top' ? 0 : docTop(target) - headerH() + 1, () => {
    const h = target.querySelector('h2, h1');
    if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  });
}

const FIRST_FIELD = { search: 'booking-from', manage: 'manage-pnr', track: 'track-id' };
/** Book Now / Skip to booking / Manage / Track: switch tab, scroll to the panel, focus its first field */
export function focusBooking(tab = 'search') {
  ui.set({ tabRequest: { name: tab, n: Date.now() } });
  const panel = document.getElementById('booking-panel');
  if (!panel) return;
  const focus = () => document.getElementById(FIRST_FIELD[tab])?.focus({ preventScroll: true });
  const y = docTop(panel) - headerH() - 24;
  if (Math.abs(window.scrollY - y) < 4) { requestAnimationFrame(focus); return; }
  scrollToY(y, focus);
}
