'use client';
/* DestinationMarker: 20px navy dot with white ring; active = red with a gold halo. A real button. */
export default function DestinationMarker({ dest, name, active, onSelect }) {
  return (
    <button type="button" className="marker" data-dest={dest} aria-pressed={active} onClick={() => onSelect(dest)}>
      <span className="marker__dot" />
      <span className="marker__name">{name}</span>
    </button>
  );
}
