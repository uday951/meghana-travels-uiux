'use client';
/* SegmentedControl: WAI-ARIA radiogroup with a sliding navy thumb. */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

export default function SegmentedControl({ label, options, value, onChange }) {
  const refs = useRef({});
  const [thumb, setThumb] = useState(null);
  const idx = options.findIndex((o) => o.value === value);

  const valueRef = useRef(value);
  valueRef.current = value;
  // Measure the selected option; only update state when the geometry actually changed
  const place = useCallback(() => {
    const el = refs.current[valueRef.current];
    if (!el) return;
    const w = el.offsetWidth, x = el.offsetLeft;
    setThumb((t) => (t && t.w === w && t.x === x ? t : { w, x }));
  }, []);
  useLayoutEffect(place, [value, place]);
  useEffect(() => {
    let alive = true;
    addEventListener('resize', place, { passive: true });
    document.fonts?.ready.then(() => { if (alive) place(); });
    return () => { alive = false; removeEventListener('resize', place); };
  }, [place]);

  const onKeyDown = (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const next = options[(idx + d + options.length) % options.length].value;
    onChange(next);
    refs.current[next]?.focus();
  };

  return (
    <div className="segmented" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={o.value === value} tabIndex={o.value === value ? 0 : -1}
          ref={(el) => { refs.current[o.value] = el; }} onClick={() => onChange(o.value)} onKeyDown={onKeyDown}>{o.label}</button>
      ))}
      <span className="segmented__thumb" aria-hidden="true"
        style={thumb ? { width: thumb.w, transform: `translateX(${thumb.x}px)` } : undefined} />
    </div>
  );
}
