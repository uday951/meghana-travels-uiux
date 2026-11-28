'use client';
/* Hotspot: 18px white dot, 2px navy ring, 2.4s pulse; opens a small anchored tip (disclosure). */
export default function Hotspot({ id, x, y, title, text, place, open, onToggle }) {
  return (
    <div className={`hotspot${place ? ` hotspot--${place}` : ''}`} style={{ '--x': `${x}%`, '--y': `${y}%` }}>
      <button type="button" className="hotspot__btn" aria-expanded={open} aria-controls={id}
        onClick={(e) => { e.stopPropagation(); onToggle(); }}>
        <span className="sr-only">{title}</span>
      </button>
      <div className="hotspot__tip" id={id} hidden={!open}><b>{title}</b>{text}</div>
    </div>
  );
}
