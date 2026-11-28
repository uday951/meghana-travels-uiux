/* =========================================================================
   Journey: the master scroll system.
   - ONE GSAP timeline, scrubbed by ONE ScrollTrigger over the whole page,
     with a label per stop. Its time unit is scroll pixels, so every scene
     tween sits at the scroll position where it happens.
   - A proxy `t` runs linearly 0 → maxScroll; `remap(t)` turns it into road
     length with flat DWELL ZONES at each stop (the bus slows, stops, waits)
     and ease-in-out between stops. Scrolling up runs the same function
     backwards, so everything reverses exactly.
   - Static mode (reduced motion / before libs load): no scrub, no pinning
     effects; the bus is posed at the stop of whichever section is on screen.
   ========================================================================= */
import { buildRoad, poseAt, drawRoad } from './road.js';
import { BusController } from './bus.js';
import { JOURNEY, MAP_DRIVE } from '../config.js';
import { setLenis } from './nav.js';
import { ui } from '../store.js';

const $ = (s) => document.querySelector(s);
const DEBUG = typeof location !== 'undefined' && new URLSearchParams(location.search).has('debug'); // ?debug exposes window.__journey
/* Trapezoid easing: speed ramps up over the first `a`, cruises, ramps down over the last `a`.
   Peak speed is only 1/(1-a)× the average (ease-in-out quad peaks at 2×), so long stretches
   between stops no longer make the bus sprint. */
const easeTrap = (f, a = JOURNEY.ramp) => {
  const v = 1 / (1 - a);
  if (f < a) return (v * f * f) / (2 * a);
  if (f > 1 - a) return 1 - (v * (1 - f) * (1 - f)) / (2 * a);
  return v * (a / 2 + (f - a));
};
const easeInOut = (f) => easeTrap(f);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function createJourney() {
  const routesMap = { setActive: (key) => ui.set({ mapActive: key, mapAnnounce: false }) };
  const html = document.documentElement;
  const svg = $('[data-road-svg]');
  const bus = new BusController($('[data-bus]'));
  const mapBusEl = $('[data-map-bus]');
  const mapActive = $('[data-map-active]');
  const stamp = $('[data-stamp]');
  const map = sampleMap();

  let mode = null, libs = null, road = null, travelled = null;
  let tl = null, st = null, lenis = null, proxy = { t: 0 };
  let K = [], M = null, ph = {}, stops = [];
  let lastW = innerWidth, lastH = innerHeight, lastDocH = 0;
  let rafPending = false;
  const state = { seg: -1, t: 0, head: 0, cabin: 0, autoKey: undefined, stamped: null, mapKey: '', travelled: -1 };

  /* ---------- map (route network) ---------- */
  function sampleMap() {
    const path = $('[data-map-road]');
    const total = path.getTotalLength();
    const n = Math.ceil(total / 2);
    const X = new Float32Array(n + 1), Y = new Float32Array(n + 1);
    for (let i = 0; i <= n; i++) { const p = path.getPointAtLength((i / n) * total); X[i] = p.x; Y[i] = p.y; }
    const marks = MAP_DRIVE.map((key) => {
      const li = $(`.marker[data-dest="${key}"]`).closest('li');
      const mx = parseFloat(li.style.getPropertyValue('--x')) * 10, my = parseFloat(li.style.getPropertyValue('--y')) * 5.62;
      let best = 0, bd = Infinity;
      for (let i = 0; i <= n; i++) { const d = (X[i] - mx) ** 2 + (Y[i] - my) ** 2; if (d < bd) { bd = d; best = i; } }
      return (best / n) * total;
    });
    mapActive.style.strokeDasharray = `${total} ${total}`;
    mapActive.style.strokeDashoffset = total;
    return { X, Y, n, total, marks };
  }
  function setMapBus(len, opacity) {
    const f = clamp(len / map.total, 0, 1) * map.n;
    const i = Math.min(map.n - 1, Math.floor(f)), k = f - i;
    const x = map.X[i] + (map.X[i + 1] - map.X[i]) * k, y = map.Y[i] + (map.Y[i + 1] - map.Y[i]) * k;
    const a = Math.max(0, i - 2), b = Math.min(map.n, i + 3);
    const ang = (Math.atan2(map.Y[b] - map.Y[a], map.X[b] - map.X[a]) * 180) / Math.PI;
    const key = `${x.toFixed(1)}|${y.toFixed(1)}|${opacity}`;
    if (key === state.mapKey) return;
    state.mapKey = key;
    mapBusEl.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(1)})`);
    mapBusEl.style.opacity = opacity;
    mapActive.style.strokeDashoffset = (map.total - len).toFixed(1);
  }

  /* ---------- the remap: scroll t → road length, with dwell zones ---------- */
  function evalK(t) {
    let i = 0;
    while (i < K.length - 2 && t >= K[i + 1].t) i++;
    const a = K[i], b = K[i + 1];
    const f = clamp((t - a.t) / (b.t - a.t || 1), 0, 1);
    const e = b.linear ? f : easeInOut(f);
    return { len: a.len + (b.len - a.len) * e, seg: i, dwell: a.len === b.len };
  }
  function evalM(t) {
    if (!M) return null;
    let i = 0;
    while (i < M.length - 2 && t >= M[i + 1].t) i++;
    const a = M[i], b = M[i + 1];
    const f = easeInOut(clamp((t - a.t) / (b.t - a.t || 1), 0, 1));
    const m = a.m + (b.m - a.m) * f;
    const j = Math.min(map.marks.length - 2, Math.floor(m));
    return { m, len: map.marks[j] + (map.marks[j + 1] - map.marks[j]) * (m - j) };
  }

  function plan() {
    const R = road.R, L = (n) => road.stops[n].len, bp = road.bp;
    const vh = innerHeight;
    const max = Math.max(1, document.documentElement.scrollHeight - vh);
    const hC = parseFloat(getComputedStyle(html).getPropertyValue('--header-h-compact')) || 64;
    const D = vh * JOURNEY.dwellVh;
    const af = JOURNEY.anchor[bp];
    const sOf = (n) => clamp(road.stops[n].y - vh * af, 0, max);
    K = [{ t: 0, len: 0 }, { t: D * 0.6, len: 0 }];
    const dwell = (s, len) => { K.push({ t: s - D / 2, len }); K.push({ t: s + D / 2, len }); return s; };
    ph = { D, max, vh, hC };
    if (bp !== 'm') {
      ph.sB = dwell(sOf('booking'), L('booking'));
      ph.ma = R.routesTrack.t - hC; ph.mb = R.routesTrack.b - vh;
      K.push({ t: ph.ma, len: L('routesIn') }); K.push({ t: ph.mb, len: L('routesOut'), linear: true });
      ph.ca = R.comfortTrack.t - hC; ph.cb = R.comfortTrack.b - vh;
      K.push({ t: ph.ca, len: L('comfortIn') });
      K.push({ t: ph.ca + (ph.cb - ph.ca) * 0.5, len: L('comfort'), linear: true });
      K.push({ t: ph.cb, len: L('comfortOut'), linear: true });
      // Map phase: dwell at every MAP_DRIVE stop, drive between them (any number of stops)
      const n = MAP_DRIVE.length, P = ph.mb - ph.ma, dw = P * (0.52 / n), tr = (P - n * dw) / (n - 1);
      let t = ph.ma;
      M = [{ t, m: 0 }];
      for (let k = 0; k < n; k++) { t += dw; M.push({ t, m: k }); if (k < n - 1) { t += tr; M.push({ t, m: k + 1 }); } }
    } else {
      M = null;
      ph.sB = dwell(sOf('booking'), L('booking'));
      ph.sR = dwell(sOf('routes'), L('routes'));
      ph.ca = R.comfortTrack.t - vh; ph.cb = R.comfortTrack.b - vh * 0.3;
      dwell(clamp(R.comfortTrack.cy - vh / 2, 0, max), L('comfort'));
    }
    ph.sS = dwell(sOf('safety'), L('safety'));
    ph.sSt = dwell(sOf('stories'), L('stories'));
    ph.sA = dwell(clamp(R.arrival.cy - vh / 2, 0, max), L('arrival'));
    const sE = Math.min(max - 2, sOf('book'));
    K.push({ t: sE, len: L('book') }); K.push({ t: max, len: L('book') });
    // keep it monotonic; compress if the plan overflows the page
    for (let i = 1; i < K.length; i++) {
      if (K[i].t <= K[i - 1].t) K[i].t = K[i - 1].t + 1;
      if (K[i].len < K[i - 1].len) K[i].len = K[i - 1].len;
    }
    const over = K[K.length - 1].t;
    if (over > max) K.forEach((k) => { k.t *= max / over; });
    // Speed cap: long stretches between stops borrow scroll from the neighbouring dwell
    // zones (down to a minimum wait) so the bus never covers much more road than you scroll.
    const minD = vh * JOURNEY.minDwellVh;
    for (let i = 1; i < K.length - 1; i++) {
      const a = K[i], b = K[i + 1];
      if (b.linear || b.len === a.len) continue;
      let need = (b.len - a.len) / JOURNEY.maxSpeed - (b.t - a.t);
      if (need <= 0) continue;
      const prev = K[i - 1], next = K[i + 2];
      const canPrev = prev && prev.len === a.len ? Math.max(0, a.t - prev.t - minD) : 0;
      const canNext = next && next.len === b.len && !next.linear ? Math.max(0, next.t - b.t - minD) : 0;
      const fromPrev = Math.min(canPrev, Math.max(need / 2, need - canNext));
      a.t -= fromPrev; need -= fromPrev;
      b.t += Math.min(canNext, need);
    }

    stops = [
      { name: 'terminal', scroll: 0 },
      { name: 'booking', scroll: ph.sB },
      { name: 'routes', scroll: bp === 'm' ? ph.sR : ph.ma + 2 },
      { name: 'comfort', scroll: bp === 'm' ? clamp(R.comfortTrack.cy - vh / 2, 0, max) : ph.ca + (ph.cb - ph.ca) * 0.5 },
      { name: 'safety', scroll: ph.sS },
      { name: 'stories', scroll: ph.sSt },
      { name: 'arrival', scroll: ph.sA },
      { name: 'book', scroll: max },
    ];
  }

  /* ---------- master timeline ---------- */
  function timeline() {
    const { gsap } = libs;
    const R = road.R, bp = road.bp, { vh, hC, D, max } = ph;
    tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
    tl.to(proxy, { t: max, duration: max }, 0);
    stops.forEach((s) => tl.addLabel(s.name, s.scroll));

    // Hero → Booking: frame eases back 100 → 92%, bus pulls out of the bay
    tl.fromTo('[data-hero-frame]', { scale: 1 }, { scale: bp === 'm' ? 0.96 : 0.92, transformOrigin: '50% 100%', duration: Math.max(1, R.hero.b - vh * 0.3) }, 0);

    if (bp !== 'm') {
      // Booking → Routes: crane up, the map rises and tilts to a 35° aerial view
      const rise = vh - hC;
      tl.fromTo('[data-map-plane]', { '--tilt': '62deg', '--plane-y': '10%' }, { '--tilt': '35deg', '--plane-y': '-2%', ease: 'power1.out', duration: rise }, ph.ma - rise);
      tl.fromTo('.map-frame', { y: 90, opacity: 0.3 }, { y: 0, opacity: 1, ease: 'power1.out', duration: rise * 0.85 }, ph.ma - rise);
    }
    // Routes → Comfort: push through the window, cross-fade into the cabin
    const Lc = ph.cb - ph.ca;
    const win = '[data-comfort-window]', inter = '[data-comfort-interior]';
    tl.fromTo(win, { scale: 1 }, { scale: bp === 'm' ? 1.6 : 2.6, ease: 'power2.in', duration: Lc * 0.38 }, ph.ca);
    tl.fromTo(win, { opacity: 1 }, { opacity: 0, duration: Lc * 0.14 }, ph.ca + Lc * 0.26);
    tl.fromTo(inter, { scale: 1.14 }, { scale: 1, ease: 'power2.out', duration: Lc * 0.3 }, ph.ca + Lc * 0.26);
    tl.fromTo(['.comfort__stage .segmented', '[data-hotspots]'], { opacity: 0 }, { opacity: 1, duration: Lc * 0.08 }, ph.ca + Lc * 0.4);
    ph.comfortReady = ph.ca + Lc * 0.48;

    // Comfort → Safety: side-on tracking shot, horizontal wipe to the cockpit
    const F = R.safety;
    const a = F.t - vh * (bp === 'm' ? 0.85 : 0.8), b = F.t - vh * (bp === 'm' ? 0.3 : 0.12);
    tl.fromTo('.safety__side', { scale: 1.12 }, { scale: 1, duration: b - a + vh * 0.3 }, a - vh * 0.3);
    tl.fromTo('[data-safety-wipe]', { xPercent: 100 }, { xPercent: 0, ease: 'power2.inOut', duration: b - a }, a);
    tl.fromTo('[data-safety-wipe-inner]', { xPercent: -100 }, { xPercent: 0, ease: 'power2.inOut', duration: b - a }, a);

    // Stories → Arrival: mist parallax; arrival: brake lights flash once, then dim
    const A = R.arrival;
    tl.fromTo('[data-mist="a"]', { xPercent: -6 }, { xPercent: 6, duration: vh * 1.8 }, A.t - vh);
    tl.fromTo('[data-mist="b"]', { xPercent: 5 }, { xPercent: -5, duration: vh * 1.8 }, A.t - vh);
    const s0 = ph.sA - D / 2;
    tl.fromTo('[data-arrival-brake]', { opacity: 1 }, { opacity: 0.4, duration: D * 0.06 }, s0);
    tl.fromTo('[data-arrival-brake]', { opacity: 0.4 }, { opacity: 1, duration: D * 0.06, immediateRender: false }, s0 + D * 0.06);
    tl.fromTo('[data-arrival-brake]', { opacity: 1 }, { opacity: 0, duration: D * 0.3, immediateRender: false }, s0 + D * 0.3);
    tl.set({}, {}, max);

    st = libs.ScrollTrigger.create({ start: 0, end: max, scrub: JOURNEY.scrub, animation: tl });
  }

  /* ---------- per-frame update (GSAP ticker: one rAF loop) ---------- */
  function frame(time) {
    const t = proxy.t;
    const k = evalK(t);
    const p = poseAt(road, k.len);
    const sy = window.scrollY;
    const vel = lenis ? Math.abs(lenis.velocity || 0) : 0;
    const bob = Math.sin(time * 22) * Math.min(1, vel / 14);
    const opacity = t < K[1].t ? 0 : p.v;
    bus.pose(p.x, p.y - sy, p.a, opacity, bob);

    const headT = t < K[1].t ? 0 : t >= ph.sA - ph.D / 2 ? 0.12 : 1;
    const cabinT = t > ph.ca - ph.vh * 0.6 && t < ph.cb + ph.vh * 0.6 ? 1 : 0;
    state.head += (headT - state.head) * 0.12;
    state.cabin += (cabinT - state.cabin) * 0.08;
    bus.lights(state.head, state.cabin);

    if (JOURNEY.travelledLine) {
      // Repaints the whole road SVG, so only update in coarse 24px steps
      const off = Math.round((road.S.total - k.len) / 24) * 24;
      if (off !== state.travelled) { travelled.style.strokeDashoffset = off; state.travelled = off; }
    }

    if (k.dwell && k.seg !== state.seg && t > state.t && opacity > 0.5) bus.brake();
    state.seg = k.seg; state.t = t;

    if (M) {
      const mm = evalM(t);
      const inMap = t >= ph.ma - 40 && t <= ph.mb + 40;
      setMapBus(mm.len, inMap ? 1 : 0);
      let key = null;
      if (t >= ph.ma - 10 && t <= ph.mb + 10) {
        const idx = Math.round(mm.m);
        if (Math.abs(mm.m - idx) < 0.12) key = MAP_DRIVE[idx];
      }
      if (key !== state.autoKey) { state.autoKey = key; routesMap.setActive(key, { announce: false }); }
    }
    const stamped = t >= ph.sA - ph.D * 0.1;
    if (stamped !== state.stamped) { state.stamped = stamped; stamp.classList.toggle('is-stamped', stamped); }
  }

  /* ---------- static mode (reduced motion, or before the libs arrive) ---------- */
  const STATIC_VISIBLE = { d: ['booking', 'safety', 'stories', 'book'], t: ['booking', 'safety', 'stories', 'book'], m: ['booking', 'routes', 'safety', 'stories', 'book'] };
  function placeStatic() {
    rafPending = false;
    if (mode !== 'static' || !road) return;
    // Static pose: the visible stop nearest the middle of the screen (if any is on screen)
    const sy = window.scrollY, mid = sy + innerHeight / 2;
    let name = null, best = Infinity;
    for (const n of STATIC_VISIBLE[road.bp]) {
      const s = road.stops[n];
      if (!s || s.y < sy + 40 || s.y > sy + innerHeight - 40) continue;
      const d = Math.abs(s.y - mid);
      if (d < best) { best = d; name = n; }
    }
    if (!name) { bus.hide(); return; }
    const p = poseAt(road, road.stops[name].len);
    bus.pose(p.x, p.y - window.scrollY, p.a, p.v > 0.4 ? 1 : 0);
  }
  const onStaticScroll = () => { if (!rafPending) { rafPending = true; requestAnimationFrame(placeStatic); } };
  function staticStops() {
    const hdr = $('[data-header]').offsetHeight;
    stops = [...document.querySelectorAll('[data-stop]')].map((s) => ({ name: s.dataset.stop, scroll: s.getBoundingClientRect().top + scrollY - hdr }));
    stops[0].scroll = 0;
  }

  /* ---------- build / modes ---------- */
  function build() {
    if (tl) { st.kill(); tl.revert(); tl = null; st = null; }
    road = buildRoad();
    travelled = drawRoad(svg, road);
    bus.measure();
    lastDocH = document.documentElement.scrollHeight;
    if (DEBUG) window.__journey = { road, get K() { return K; }, get ph() { return ph; }, get t() { return proxy.t; }, lenis: () => lenis };
    if (mode === 'motion') {
      travelled.style.display = JOURNEY.travelledLine ? '' : 'none';
      plan();
      timeline();
      state.seg = -1; state.autoKey = undefined; state.stamped = null; state.mapKey = ''; state.travelled = -1;
      frame(0);
    } else {
      travelled.style.display = 'none'; // reduced motion: the road is simply fully drawn
      bus.lights(1, 0);
      staticStops();
      setMapBus(map.marks[map.marks.length - 1], 1);
      placeStatic();
    }
  }

  function enterStatic() {
    addEventListener('scroll', onStaticScroll, { passive: true });
    stamp.classList.add('is-stamped');
  }
  function leaveStatic() {
    removeEventListener('scroll', onStaticScroll);
  }

  function enterMotion() {
    const { gsap, ScrollTrigger, Lenis } = libs;
    ScrollTrigger.config({ autoRefreshEvents: 'visibilitychange,DOMContentLoaded,load' });
    lenis = new Lenis({ lerp: JOURNEY.lerp, smoothWheel: true, syncTouch: false });
    setLenis(lenis);
    html.classList.add('mt-smooth');
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(lenisRaf);
    gsap.ticker.add(frame);
    gsap.ticker.lagSmoothing(0);
    document.addEventListener('visibilitychange', onVis);
  }
  const lenisRaf = (time) => lenis && lenis.raf(time * 1000);
  const onVis = () => { if (!lenis) return; document.hidden ? lenis.stop() : lenis.start(); };
  function leaveMotion() {
    if (!libs) return;
    const { gsap } = libs;
    gsap.ticker.remove(lenisRaf);
    gsap.ticker.remove(frame);
    document.removeEventListener('visibilitychange', onVis);
    if (tl) { st.kill(); tl.revert(); tl = null; st = null; }
    lenis?.destroy(); lenis = null; setLenis(null);
    html.classList.remove('mt-smooth');
    routesMap.setActive(null);
  }

  function setMode(next, loadedLibs) {
    if (loadedLibs) libs = loadedLibs;
    if (next === 'motion' && !libs) next = 'static';
    if (next === mode) return;
    if (mode === 'motion') leaveMotion();
    if (mode === 'static') leaveStatic();
    mode = next;
    if (mode === 'motion') enterMotion(); else enterStatic();
    build();
    if (mode === 'motion') libs.ScrollTrigger.refresh();
  }

  // Keyboard users tabbing into the cabin before it has faded in: bring the stop into view
  const onComfortFocus = () => {
    if (mode === 'motion' && proxy.t < ph.comfortReady && lenis) lenis.scrollTo(stops.find((s) => s.name === 'comfort').scroll, { immediate: true });
  };
  const comfortStage = $('[data-comfort-stage]');
  comfortStage.addEventListener('focusin', onComfortFocus);

  /* Rebuild on (debounced) resize / orientation change and when the document height settles */
  let timer = 0;
  const schedule = () => { clearTimeout(timer); timer = setTimeout(() => {
    const wChanged = innerWidth !== lastW;
    const hChanged = Math.abs(innerHeight - lastH) > (innerWidth < 768 ? 160 : 60);
    const docChanged = Math.abs(document.documentElement.scrollHeight - lastDocH) > 1;
    if (!wChanged && !hChanged && !docChanged) return;
    lastW = innerWidth; lastH = innerHeight;
    build();
    if (mode === 'motion') libs.ScrollTrigger.refresh();
  }, 220); };
  addEventListener('resize', schedule, { passive: true });
  addEventListener('orientationchange', schedule);
  const ro = new ResizeObserver(schedule);
  ro.observe(document.body);

  return {
    setMode,
    rebuild: () => { if (!mode) return; build(); if (mode === 'motion') libs.ScrollTrigger.refresh(); },
    stops: () => stops,
    get mode() { return mode; },
    destroy() {
      if (mode === 'motion') leaveMotion();
      if (mode === 'static') leaveStatic();
      mode = null;
      clearTimeout(timer);
      removeEventListener('resize', schedule);
      removeEventListener('orientationchange', schedule);
      ro.disconnect();
      comfortStage.removeEventListener('focusin', onComfortFocus);
      bus.hide();
    },
  };
}
