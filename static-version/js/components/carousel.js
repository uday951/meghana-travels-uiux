/* TestimonialCarousel: centred active slide, neighbours scaled down,
   drag/swipe + prev/next + arrow keys, no autoplay. */
export function initCarousel(root) {
  const viewport = root.querySelector('[data-carousel-viewport]');
  const track = root.querySelector('[data-carousel-track]');
  const slides = [...track.children];
  const prev = root.querySelector('[data-carousel-prev]');
  const next = root.querySelector('[data-carousel-next]');
  const status = root.querySelector('[data-carousel-status]');
  let index = Math.min(1, slides.length - 1);
  let offsets = [];
  let base = 0;

  const measure = () => {
    const vw = viewport.clientWidth;
    offsets = slides.map((s) => vw / 2 - (s.offsetLeft + s.offsetWidth / 2));
  };
  const go = (i, { announce = true } = {}) => {
    index = Math.max(0, Math.min(slides.length - 1, i));
    base = offsets[index] || 0;
    track.style.transform = `translate3d(${base}px,0,0)`;
    slides.forEach((s, j) => s.classList.toggle('is-active', j === index));
    prev.disabled = index === 0;
    next.disabled = index === slides.length - 1;
    if (announce) status.textContent = `Slide ${index + 1} of ${slides.length}`;
  };

  prev.addEventListener('click', () => go(index - 1));
  next.addEventListener('click', () => go(index + 1));
  root.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); }
  });
  slides.forEach((s, j) => s.addEventListener('click', () => { if (j !== index && !dragged) go(j); }));

  // Pointer drag (horizontal only; vertical scroll stays native via touch-action: pan-y)
  let startX = 0, dx = 0, dragging = false, dragged = false, pid = null;
  viewport.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    dragging = true; dragged = false; startX = e.clientX; dx = 0; pid = e.pointerId;
  });
  viewport.addEventListener('pointermove', (e) => {
    if (!dragging || e.pointerId !== pid) return;
    dx = e.clientX - startX;
    if (!dragged && Math.abs(dx) > 6) { dragged = true; viewport.setPointerCapture(pid); track.style.transition = 'none'; }
    if (dragged) track.style.transform = `translate3d(${base + dx}px,0,0)`;
  });
  const end = () => {
    if (!dragging) return;
    dragging = false;
    track.style.transition = '';
    if (dragged) {
      if (dx < -60) go(index + 1); else if (dx > 60) go(index - 1); else go(index, { announce: false });
      setTimeout(() => { dragged = false; }, 0);
    }
  };
  viewport.addEventListener('pointerup', end);
  viewport.addEventListener('pointercancel', end);
  viewport.addEventListener('dragstart', (e) => e.preventDefault());

  const refresh = () => { measure(); go(index, { announce: false }); };
  addEventListener('resize', refresh, { passive: true });
  document.fonts?.ready.then(refresh);
  refresh();
  status.textContent = `Slide ${index + 1} of ${slides.length}`;

  // Photos drop onto the line with a 40ms stagger, once, when first seen
  const io = new IntersectionObserver(([en]) => {
    if (!en.isIntersecting) return;
    slides.forEach((s, j) => { s.style.setProperty('--i', j); s.classList.add('is-dropping'); });
    io.disconnect();
  }, { threshold: 0.25 });
  io.observe(viewport);
  return { go, refresh };
}
