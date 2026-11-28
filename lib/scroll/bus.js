/* Bus sprite controller: ONE bus element, posed from road lookups.
   Today the artwork is a single top-down vector (index.html #bus-sym) that
   rotates to the road tangent. If you later supply a rendered angle set
   (16 angles desktop / 8 mobile, see README), set `sprites` and the
   controller swaps frames whenever the heading crosses a sector boundary
   (±11.25° for 16 angles) and limits the residual tilt to ±8°. */
export class BusController {
  constructor(el, { sprites = null } = {}) {
    this.el = el;
    this.sprites = sprites; // { urls: [...], img: HTMLImageElement } or null
    this.last = { tf: '', o: -1, head: -1, cabin: -1, frame: -1 };
    this.measure();
  }
  measure() {
    this.w = this.el.offsetWidth;
    this.h = this.el.offsetHeight;
  }
  /** x/y in viewport px, a in degrees (0 = nose right), opacity 0..1, bob in px */
  pose(x, y, a, opacity, bob = 0) {
    let rot = a;
    if (this.sprites) {
      const n = this.sprites.urls.length, sector = 360 / n;
      const frame = ((Math.round(a / sector) % n) + n) % n;
      if (frame !== this.last.frame) { this.sprites.img.src = this.sprites.urls[frame]; this.last.frame = frame; }
      rot = Math.max(-8, Math.min(8, a - frame * sector));
    }
    // Centring is done in CSS (`translate: -50% -50%`), so a stale size measurement can never push the bus off the road
    const tf = `translate3d(${x.toFixed(1)}px,${(y + bob).toFixed(1)}px,0) rotate(${rot.toFixed(2)}deg)`;
    if (tf !== this.last.tf) { this.el.style.transform = tf; this.last.tf = tf; }
    const o = Math.round(opacity * 100) / 100;
    if (o !== this.last.o) { this.el.style.opacity = o; this.last.o = o; }
  }
  lights(head, cabin) {
    const h = Math.round(head * 100) / 100, c = Math.round(cabin * 100) / 100;
    if (h !== this.last.head) { this.el.style.setProperty('--head', h); this.last.head = h; }
    if (c !== this.last.cabin) { this.el.style.setProperty('--cabin', c); this.last.cabin = c; }
  }
  brake() {
    if (document.documentElement.classList.contains('rm')) return;
    this.el.classList.remove('is-braking');
    void this.el.offsetWidth; // restart the CSS animation (only on stop entry, not per frame)
    this.el.classList.add('is-braking');
  }
  hide() { this.pose(-500, -500, 0, 0); }
}
