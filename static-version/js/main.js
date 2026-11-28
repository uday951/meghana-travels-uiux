/* Entry point. All content is server-rendered in index.html; this file only
   enhances it. Animation libraries load AFTER first paint (idle callback or
   first interaction) and only when motion is allowed. */
import { NEXT_DEPARTURE } from './config.js';
import { initBookingPanel, initSearchForm, initRouteChips, initFlap, setTrip, getTrip } from './components/booking-panel.js';
import { initComfort } from './components/segmented-hotspots.js';
import { initRoutesMap } from './components/routes-map.js';
import { initCarousel } from './components/carousel.js';
import { initHeader, initMotionToggle, initRail, initMobileBar, initGauges, focusBooking } from './components/chrome.js';
import { createJourney } from './scroll/journey.js';

const html = document.documentElement;
const reduced = () => html.classList.contains('rm');
const CDN = {
  gsap: 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js',
  st: 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js',
  lenis: 'https://unpkg.com/lenis@1.1.13/dist/lenis.min.js',
};

document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

/* ---------- Booking ---------- */
const heroPanel = document.querySelector('#booking-panel');
const tabs = initBookingPanel(heroPanel);
const openTab = (name) => tabs?.select(name);
document.querySelectorAll('.booking-bar[data-search-form]').forEach(initSearchForm);
initRouteChips(document, () => focusBooking(openTab, 'search'));
initFlap(heroPanel.querySelector('[data-flap]'), NEXT_DEPARTURE.time, !reduced());

/* ---------- Header, menu, rail, mobile bar ---------- */
initHeader({ openTab });
const mobile = initMobileBar();
initBookingPanel(mobile.clone);

/* ---------- Scenes ---------- */
const routesMap = initRoutesMap(document.querySelector('#routes'), {
  onView: (city) => {
    const t = getTrip();
    const from = t.from && t.from !== city ? t.from : city === 'Hyderabad' ? '' : 'Hyderabad';
    setTrip({ from, to: city === 'Hyderabad' ? t.to : city }, null);
    routesMap.setActive(null);
    focusBooking(openTab, 'search');
  },
});
initComfort(document.querySelector('#comfort'));
initCarousel(document.querySelector('[data-carousel]'));
initGauges();

/* ---------- Hero: cabin lights fade up, then the headlights ignite ---------- */
const heroFrame = document.querySelector('[data-hero-frame]');
const heroImg = heroFrame.querySelector('picture img');
const ignite = () => {
  html.classList.add('is-loaded');
  if (reduced()) { heroFrame.classList.add('is-warm', 'is-lit'); return; }
  setTimeout(() => heroFrame.classList.add('is-warm'), 350);
  setTimeout(() => heroFrame.classList.add('is-lit'), 1350);
};
(heroImg.complete ? heroImg.decode().catch(() => {}) : new Promise((r) => heroImg.addEventListener('load', r, { once: true }))).then(() => requestAnimationFrame(ignite));

/* ---------- Scroll journey ---------- */
const journey = createJourney({ routesMap });
journey.setMode('static');
const rail = initRail(() => journey.stops());

let libsPromise = null;
const loadScript = (src) => new Promise((resolve, reject) => {
  const s = document.createElement('script');
  s.src = src; s.async = true; s.crossOrigin = 'anonymous';
  s.onload = resolve; s.onerror = reject;
  document.head.appendChild(s);
});
function loadLibs() {
  libsPromise ||= loadScript(CDN.gsap)
    .then(() => Promise.all([loadScript(CDN.st), loadScript(CDN.lenis)]))
    .then(() => {
      window.gsap.registerPlugin(window.ScrollTrigger);
      return { gsap: window.gsap, ScrollTrigger: window.ScrollTrigger, Lenis: window.Lenis };
    });
  return libsPromise;
}
function startMotion() {
  if (reduced()) return;
  loadLibs()
    .then((libs) => { if (!reduced()) { journey.setMode('motion', libs); rail.update(); } })
    .catch(() => { /* CDN unreachable: the static journey stays in place */ });
}

// Initialise animation after first paint: idle callback, or first scroll/pointer, whichever comes first
let started = false;
const kick = () => {
  if (started) return;
  started = true;
  ['scroll', 'pointerdown', 'keydown', 'touchstart'].forEach((e) => removeEventListener(e, kick));
  startMotion();
};
['scroll', 'pointerdown', 'keydown', 'touchstart'].forEach((e) => addEventListener(e, kick, { passive: true, once: true }));
('requestIdleCallback' in window ? requestIdleCallback : (f) => setTimeout(f, 300))(kick, { timeout: 1500 });

// Recalculate once fonts and images have settled
document.fonts?.ready.then(() => journey.rebuild());
addEventListener('load', () => journey.rebuild());

/* ---------- Reduce motion toggle ---------- */
initMotionToggle((on) => {
  if (on) { journey.setMode('static'); heroFrame.classList.add('is-warm', 'is-lit'); }
  else { startMotion(); }
  rail.update();
});
matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change', (e) => {
  let pref = null; try { pref = localStorage.getItem('mt-reduce-motion'); } catch (err) {}
  if (pref !== null) return; // an explicit choice wins
  html.classList.toggle('rm', e.matches);
  document.querySelectorAll('[data-motion-toggle]').forEach((t) => { t.checked = e.matches; });
  if (e.matches) journey.setMode('static'); else startMotion();
});
