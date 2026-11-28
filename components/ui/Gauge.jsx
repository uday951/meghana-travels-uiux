'use client';
/* Gauge: a dashboard dial (gold arc fills to `v`) with icon, reading and label.
   Gauges: the row; switches the arcs on the first time it is seen. */
import { useEffect, useRef, useState } from 'react';
import { Icon } from '../Icons';

export function Gauge({ icon, v, read, label, tnum }) {
  return (
    <li className="gauge" style={{ '--v': v }}>
      <svg className="gauge__dial" viewBox="0 0 120 70" aria-hidden="true">
        <path className="gauge__track" d="M10 62 A50 50 0 0 1 110 62" />
        <path className="gauge__value" d="M10 62 A50 50 0 0 1 110 62" pathLength="1" />
      </svg>
      <span className="gauge__icon" aria-hidden="true"><Icon name={icon} /></span>
      <b className={`gauge__read${tnum ? ' tnum' : ''}`}>{read}</b>
      <span className="gauge__label">{label}</span>
    </li>
  );
}

export default function Gauges({ items }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <ul className={`gauges${on ? ' is-on' : ''}`} ref={ref} data-gauges="">
      {items.map((g) => <Gauge key={g.icon} {...g} />)}
    </ul>
  );
}
