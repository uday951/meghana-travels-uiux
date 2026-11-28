/* =========================================================================
   Road: ONE continuous path behind all content, rebuilt per breakpoint from
   the live layout (so it never crosses text and always meets the scenes).
   - Waypoints are derived from element rects (document coordinates).
   - Catmull-Rom → cubic Bézier for the SVG `d`, sampled analytically into a
     uniform lookup table (x, y, angle, visibility) so the scroll loop never
     touches the DOM for geometry.
   - "Occluders" (frames, panels, text blocks) hide the road and fade the bus,
     like a tunnel, wherever the road passes behind them.
   ========================================================================= */
import { JOURNEY } from '../config.js';

export const breakpoint = () => (innerWidth >= 1200 ? 'd' : innerWidth >= 768 ? 't' : 'm');
const $ = (s) => document.querySelector(s);

function rect(el) {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  const t = r.top + scrollY, l = r.left + scrollX;
  return { l, t, r: l + r.width, b: t + r.height, w: r.width, h: r.height, cx: l + r.width / 2, cy: t + r.height / 2 };
}

export function measure() {
  return {
    hero: rect($('[data-hero-frame]')),
    booking: rect($('#booking-panel')),
    trust: rect($('.trust-strip')),
    routesHead: rect($('#routes .heading-block')),
    routesTrack: rect($('[data-routes-track]')),
    routeLine: rect($('[data-route-line]')),
    comfortHead: rect($('#comfort .heading-block')),
    comfortTrack: rect($('[data-comfort-track]')),
    amenities: rect($('.amenities')),
    safetyHead: rect($('#safety .heading-block')),
    safety: rect($('[data-safety-frame]')),
    gauges: rect($('[data-gauges]')),
    storiesHead: rect($('#stories .heading-block')),
    carousel: rect($('[data-carousel-viewport]')),
    aggregate: rect($('.aggregate')),
    arrivalHead: rect($('#arrival .heading-block')),
    arrival: rect($('[data-arrival-frame]')),
    ticket: rect($('[data-ticket]')),
    ctaHead: rect($('#book .heading-block')),
    ctaBar: rect($('.booking-bar')),
    ctaLinks: rect($('.cta-links')),
    loop: rect($('.turnaround')),
  };
}

const OCCLUDERS = '[data-occlude], .heading-block, .quick-routes, .trust-strip, .route-line, .amenities, .hotspot-list, .gauges, .story figure, .carousel__controls, .aggregate, .ticket, .booking-bar, .offer-line, .cta-links';

/* ---------- waypoints ---------- */
function waypoints(bp, R) {
  const W = document.documentElement.clientWidth;
  const cx = W / 2;
  const P = [];
  const push = (x, y, name) => P.push({ x: Math.round(x), y: Math.round(y), name });
  const gap = (a, b) => (a + b) / 2;

  if (bp === 'm') {
    const xa = cx - JOURNEY.sway.m * W, xb = cx + JOURNEY.sway.m * W;
    const H = R.hero;
    push(H.l + 0.35 * H.w, H.t + 0.82 * H.h, 'terminal');
    push(cx, H.b + 40);
    push(xa, gap(R.trust.b, R.routesHead.t), 'booking');
    push(xb, R.routesHead.cy);
    push(cx, R.routesTrack.cy);
    push(xa, gap(R.routeLine.h ? R.routeLine.b : R.routesTrack.b, R.comfortHead.t), 'routes');
    push(xb, R.comfortHead.cy);
    push(cx, R.comfortTrack.cy, 'comfort');
    push(xa, R.amenities.cy);
    push(xb, gap(R.amenities.b, R.safetyHead.t));
    push(xa, R.safetyHead.cy);
    push(cx, R.safety.cy);
    push(xb, R.gauges.cy);
    push(xa, gap(R.gauges.b, R.storiesHead.t), 'safety');
    push(xb, R.storiesHead.cy);
    const ry = R.carousel.b + 14;
    push(0.1 * W, ry - 60);
    push(0.2 * W, ry);
    push(cx, ry, 'stories');
    push(0.8 * W, ry);
    push(0.9 * W, ry + 60);
    push(xb, R.aggregate.cy);
    push(xa, gap(R.aggregate.b, R.arrivalHead.t));
    push(xb, R.arrivalHead.cy);
    push(R.arrival.l + 0.7 * R.arrival.w, R.arrival.t + 0.72 * R.arrival.h, 'arrival');
    push(xa, R.ticket.cy);
    push(xb, gap(R.ticket.b, R.ctaHead.t));
    push(xa, R.ctaHead.cy);
    push(xb, R.ctaBar.cy);
    loop(P, push, cx, R.loop, 58);
    return P;
  }

  // Desktop + tablet: side lanes beside the centred heading blocks
  const xL = bp === 'd' ? Math.max(84, (cx - 380) / 2) : cx - JOURNEY.sway.t * W;
  const xR = W - xL;
  const H = R.hero;
  push(H.l + 0.30 * H.w, H.t + 0.80 * H.h, 'terminal');      // the bay lane marking
  push(H.l + 0.20 * H.w, H.b - 8);
  push(xL, R.booking.b + 44);
  push(xL, bp === 'd' ? R.trust.cy : gap(R.trust.b, R.routesHead.t), 'booking');
  push(xL, R.routesHead.cy);
  push((xL + cx) / 2, R.routesTrack.t + 80, 'routesIn');     // under the pinned map
  push(cx, R.routesTrack.cy);
  push((cx + xR) / 2, R.routesTrack.b - 80, 'routesOut');
  push(xR, R.comfortHead.cy);
  push(cx, R.comfortTrack.t + 80, 'comfortIn');              // under the pinned cabin
  push(cx, R.comfortTrack.cy, 'comfort');
  push((xL + cx) / 2, R.comfortTrack.b - 80, 'comfortOut');
  push(xL, R.amenities.cy);
  push(xL, bp === 'd' ? R.safetyHead.cy : gap(R.amenities.b, R.safetyHead.t), 'safety');
  push(xL, R.safety.cy);
  push(xL, R.gauges.b + 48);
  push(xL, R.storiesHead.cy);
  const ry = R.carousel.b + 18;                              // photos ride above this line
  push(xL, ry - 80);
  push(xL + 110, ry);
  push(cx, ry, 'stories');
  push(xR - 110, ry);
  push(xR, ry + 80);
  push(xR, R.aggregate.cy);
  push(xR, R.arrivalHead.cy);
  push(R.arrival.l + 0.9 * R.arrival.w, R.arrival.t + 0.5 * R.arrival.h);
  push(R.arrival.l + 0.8 * R.arrival.w, R.arrival.t + 0.78 * R.arrival.h, 'arrival');
  push(xR, R.ticket.cy);
  push(xR, R.ctaHead.cy);
  push(xR, R.ctaLinks.cy);
  loop(P, push, cx, R.loop, bp === 'd' ? 92 : 76);
  return P;
}

/* Turnaround loop: in from the right, clockwise, finishing on the left side heading up */
function loop(P, push, cx, L, r) {
  const cy = L.t + L.h * 0.5;
  push(cx + r * 2.6, cy - r * 1.5);
  // ~300° clockwise sweep: right side (heading down) → bottom → left → top, ending pointed up/right
  for (let deg = 0; deg <= 250; deg += 25) {
    const a = (deg * Math.PI) / 180;
    push(cx + Math.cos(a) * r, cy + Math.sin(a) * r, deg === 250 ? 'book' : undefined);
  }
}

/* ---------- geometry ---------- */
function bezierPath(P) {
  let d = `M${P[0].x} ${P[0].y}`;
  const segs = [];
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2;
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    segs.push([p1, c1, c2, p2]);
    d += ` C${c1.x.toFixed(1)} ${c1.y.toFixed(1)} ${c2.x.toFixed(1)} ${c2.y.toFixed(1)} ${p2.x} ${p2.y}`;
  }
  return { d, segs };
}
const cubic = (a, b, c, e, t) => {
  const u = 1 - t;
  return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * e;
};

function sample(segs, step) {
  // dense pass with cumulative length, then uniform resample
  const dx = [], dy = [], dl = [];
  const knots = [0];
  let L = 0, px = segs[0][0].x, py = segs[0][0].y;
  dx.push(px); dy.push(py); dl.push(0);
  for (const [p1, c1, c2, p2] of segs) {
    const est = Math.hypot(c1.x - p1.x, c1.y - p1.y) + Math.hypot(c2.x - c1.x, c2.y - c1.y) + Math.hypot(p2.x - c2.x, p2.y - c2.y);
    const n = Math.max(4, Math.ceil(est / 2));
    for (let k = 1; k <= n; k++) {
      const t = k / n;
      const x = cubic(p1.x, c1.x, c2.x, p2.x, t), y = cubic(p1.y, c1.y, c2.y, p2.y, t);
      L += Math.hypot(x - px, y - py); px = x; py = y;
      dx.push(x); dy.push(y); dl.push(L);
    }
    knots.push(L);
  }
  const N = Math.max(2, Math.ceil(L / step) + 1);
  const X = new Float32Array(N), Y = new Float32Array(N), A = new Float32Array(N);
  let j = 0;
  for (let i = 0; i < N; i++) {
    const s = Math.min(L, i * step);
    while (j < dl.length - 2 && dl[j + 1] < s) j++;
    const f = (s - dl[j]) / ((dl[j + 1] - dl[j]) || 1);
    X[i] = dx[j] + (dx[j + 1] - dx[j]) * f;
    Y[i] = dy[j] + (dy[j + 1] - dy[j]) * f;
  }
  for (let i = 0; i < N; i++) {
    const a = Math.max(0, i - 3), b = Math.min(N - 1, i + 3);
    A[i] = (Math.atan2(Y[b] - Y[a], X[b] - X[a]) * 180) / Math.PI;
  }
  return { X, Y, A, N, total: L, knots };
}

/* Per-sample visibility: 0 inside an occluder, ramping to 1 over `ramp` px outside it */
function visibility(S, occ, step, ramp = 44) {
  const V = new Float32Array(S.N);
  const hidden = new Uint8Array(S.N);
  for (let i = 0; i < S.N; i++) {
    const x = S.X[i], y = S.Y[i];
    for (const o of occ) if (x > o.l + 4 && x < o.r - 4 && y > o.t + 4 && y < o.b - 4) { hidden[i] = 1; break; }
  }
  const far = 1e9, dist = new Float32Array(S.N).fill(far);
  let last = -far;
  for (let i = 0; i < S.N; i++) { if (hidden[i]) last = i; dist[i] = (i - last) * step; }
  last = far;
  for (let i = S.N - 1; i >= 0; i--) { if (hidden[i]) last = i; dist[i] = Math.min(dist[i], (last - i) * step); }
  for (let i = 0; i < S.N; i++) V[i] = hidden[i] ? 0 : Math.min(1, dist[i] / ramp);
  return V;
}

export function buildRoad() {
  const bp = breakpoint();
  const R = measure();
  const P = waypoints(bp, R);
  const { d, segs } = bezierPath(P);
  const step = JOURNEY.sampleStep;
  const S = sample(segs, step);
  const occ = [...document.querySelectorAll(OCCLUDERS)].map(rect).filter((r) => r && r.w > 0 && r.h > 0);
  S.V = visibility(S, occ, step);
  const stops = {};
  P.forEach((p, i) => { if (p.name) stops[p.name] = { len: S.knots[i], x: p.x, y: p.y }; });
  const end = P[P.length - 1], before = P[P.length - 2];
  return { bp, R, P, d, S, step, stops, end, endAngle: Math.atan2(end.y - before.y, end.x - before.x) };
}

/* Pose lookup: length → {x, y, a, v} (no DOM access) */
export function poseAt(road, len) {
  const S = road.S;
  const f = Math.max(0, Math.min(S.total, len)) / road.step;
  const i = Math.min(S.N - 2, Math.floor(f)), k = f - i;
  let da = S.A[i + 1] - S.A[i];
  if (da > 180) da -= 360; if (da < -180) da += 360;
  return {
    x: S.X[i] + (S.X[i + 1] - S.X[i]) * k,
    y: S.Y[i] + (S.Y[i + 1] - S.Y[i]) * k,
    a: S.A[i] + da * k,
    v: S.V[i] + (S.V[i + 1] - S.V[i]) * k,
  };
}

/* Render: navy asphalt, navy-100 edge lines, white dashed centre, gold travelled line */
export function drawRoad(svg, road) {
  const W = document.documentElement.clientWidth;
  const H = document.documentElement.scrollHeight;
  const rw = JOURNEY.roadWidth[road.bp];
  svg.setAttribute('width', W);
  svg.setAttribute('height', H);
  // Samples are in DOCUMENT coordinates, but the road layer sits inside <main> (below the
  // header). Shift the SVG so its origin is the document's top-left, or the bus drifts off the road.
  const host = svg.parentElement.getBoundingClientRect();
  svg.style.top = `${-(host.top + scrollY)}px`;
  svg.style.left = `${-(host.left + scrollX)}px`;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const e = road.end, a = road.endAngle;
  const ax = e.x + Math.cos(a) * rw * 0.2, ay = e.y + Math.sin(a) * rw * 0.2;
  const arrow = (dx, dy) => `${(ax + Math.cos(a) * dx - Math.sin(a) * dy).toFixed(1)} ${(ay + Math.sin(a) * dx + Math.cos(a) * dy).toFixed(1)}`;
  svg.innerHTML = `
    <path class="road-asphalt" d="${road.d}" stroke-width="${rw}"/>
    <path class="road-edge" d="${road.d}" stroke-width="${rw - 7}"/>
    <path class="road-inner" d="${road.d}" stroke-width="${rw - 10}"/>
    <path class="road-centre" d="${road.d}" stroke-width="${road.bp === 'm' ? 1.5 : 2}" stroke-dasharray="12 14"/>
    <path class="road-travelled" data-travelled d="${road.d}" stroke-width="3" stroke-dasharray="${road.S.total.toFixed(1)} ${road.S.total.toFixed(1)}" stroke-dashoffset="${road.S.total.toFixed(1)}"/>
    <path class="road-arrow" d="M${arrow(rw * 0.42, 0)} L${arrow(0, -rw * 0.3)} L${arrow(0, rw * 0.3)} Z"/>`;
  return svg.querySelector('[data-travelled]');
}
