'use client';
/* TestimonialCarousel: photos pinned on a line (±1.5° tilt), active slide full size,
   neighbours at .88 / 60%. Drag/swipe, prev/next, arrow keys. No autoplay. */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Icon } from '../Icons';
import { PortraitPicture, Ph, Val } from '../ScenePicture';

export default function TestimonialCarousel({ slides }) {
  const [index, setIndex] = useState(Math.min(1, slides.length - 1));
  const [offsets, setOffsets] = useState([]);
  const [drag, setDrag] = useState(null); // px while dragging
  const [dropping, setDropping] = useState(false);
  const viewport = useRef(null);
  const items = useRef([]);
  const dragState = useRef({ active: false, moved: false, x: 0, id: null });

  const measure = useCallback(() => {
    const vw = viewport.current.clientWidth;
    setOffsets(items.current.map((s) => vw / 2 - (s.offsetLeft + s.offsetWidth / 2)));
  }, []);
  useLayoutEffect(measure, [measure]);
  useEffect(() => {
    addEventListener('resize', measure, { passive: true });
    document.fonts?.ready.then(measure);
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { setDropping(true); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(viewport.current);
    return () => { removeEventListener('resize', measure); io.disconnect(); };
  }, [measure]);

  const go = (i) => setIndex(Math.max(0, Math.min(slides.length - 1, i)));
  const base = offsets[index] || 0;

  const onPointerDown = (e) => { if (e.button === 0) dragState.current = { active: true, moved: false, x: e.clientX, id: e.pointerId }; };
  const onPointerMove = (e) => {
    const d = dragState.current;
    if (!d.active || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 6) { d.moved = true; viewport.current.setPointerCapture(d.id); }
    if (d.moved) setDrag(dx);
  };
  const onPointerUp = () => {
    const d = dragState.current;
    if (!d.active) return;
    d.active = false;
    if (d.moved) {
      if (drag < -60) go(index + 1); else if (drag > 60) go(index - 1);
      setTimeout(() => { d.moved = false; }, 0);
    }
    setDrag(null);
  };

  return (
    <div className="carousel" aria-roledescription="carousel" aria-label="Passenger reviews"
      onKeyDown={(e) => { if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); } if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); } }}>
      <div className="carousel__viewport" data-carousel-viewport="" ref={viewport}
        onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}
        onDragStart={(e) => e.preventDefault()}>
        <ul className="carousel__track" style={{ transform: `translate3d(${base + (drag || 0)}px,0,0)`, transition: drag !== null ? 'none' : undefined }}>
          {slides.map((s, i) => (
            <li key={s.name} ref={(el) => { items.current[i] = el; }} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}`}
              className={`story${i === index ? ' is-active' : ''}${dropping ? ' is-dropping' : ''}`} style={{ '--tilt': `${s.tilt}deg`, '--i': i }}
              onClick={() => { if (i !== index && !dragState.current.moved) go(i); }}>
              <figure>
                <PortraitPicture name={s.photo} alt={s.alt} className="story__photo" />
                <blockquote className="story__quote">“{s.quote}”</blockquote>
                <figcaption className="story__meta">
                  <b>{s.name}</b><span><Val v={s.route} /></span>
                  <span className="story__rating">
                    <Ph note="Placeholder: rating not published on the source review">★ rating</Ph> · <Ph note="Placeholder: month of travel">Month</Ph>
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
      <div className="carousel__controls">
        <button type="button" className="round-btn" aria-label="Previous review" disabled={index === 0} onClick={() => go(index - 1)}><Icon name="left" /></button>
        <p className="carousel__count tnum" aria-live="polite">Slide {index + 1} of {slides.length}</p>
        <button type="button" className="round-btn" aria-label="Next review" disabled={index === slides.length - 1} onClick={() => go(index + 1)}><Icon name="right" /></button>
      </div>
    </div>
  );
}
