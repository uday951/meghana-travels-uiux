'use client';
/* Combobox: WAI-ARIA 1.2 editable combobox with list autocomplete.
   Without JS it is a plain text input backed by <datalist id="cities">. */
import { useMemo, useRef, useState } from 'react';
import { CITIES } from '@/lib/config';

function Highlight({ text, q }) {
  if (!q) return text;
  const i = text.toLowerCase().indexOf(q);
  if (i < 0) return text;
  return <>{text.slice(0, i)}<mark>{text.slice(i, i + q.length)}</mark>{text.slice(i + q.length)}</>;
}

export default function Combobox({ id, name, value, onChange, placeholder, mounted }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const listRef = useRef(null);
  const closeTimer = useRef(0);
  const q = value.trim().toLowerCase();
  const items = useMemo(() => {
    if (!q) return CITIES.slice(0, 8);
    const starts = CITIES.filter(([c]) => c.toLowerCase().startsWith(q));
    const has = CITIES.filter(([c]) => !c.toLowerCase().startsWith(q) && c.toLowerCase().includes(q));
    return [...starts, ...has];
  }, [q]);
  const listId = `${id}-list`;

  const show = () => { setOpen(true); setActive(-1); };
  const close = () => { setOpen(false); setActive(-1); };
  const choose = (c) => { onChange(c); close(); };
  const move = (d) => {
    if (!items.length) return;
    const n = (active + d + items.length) % items.length;
    setActive(n);
    listRef.current?.children[n]?.scrollIntoView({ block: 'nearest' });
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); if (!open) show(); move(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (!open) show(); move(-1); }
    else if (e.key === 'Enter' && open && active >= 0) { e.preventDefault(); choose(items[active][0]); }
    else if (e.key === 'Escape') { if (open) { e.preventDefault(); e.stopPropagation(); close(); } else onChange(''); }
    else if (e.key === 'Tab' && open && active >= 0) choose(items[active][0]);
  };
  const onBlur = () => {
    const m = CITIES.find(([c]) => c.toLowerCase() === q);
    if (m && m[0] !== value) onChange(m[0]);
    closeTimer.current = setTimeout(close, 120);
  };

  return (
    <div className="combobox">
      <input id={id} name={name} type="text" className="field__input" placeholder={placeholder} autoComplete="off" required
        role="combobox" aria-autocomplete="list" aria-expanded={open} aria-controls={listId}
        aria-activedescendant={open && active >= 0 ? `${listId}-o${active}` : undefined}
        list={mounted ? undefined : 'cities'}
        value={value}
        onChange={(e) => { onChange(e.target.value); show(); }}
        onFocus={() => { clearTimeout(closeTimer.current); if (!value) show(); }}
        onClick={() => { if (!open) show(); }}
        onKeyDown={onKeyDown} onBlur={onBlur} />
      <ul className="combobox__list" id={listId} role="listbox" aria-label="Cities" hidden={!open} ref={listRef}
        onMouseDown={(e) => e.preventDefault()}>
        {open && (items.length ? items.map(([c, s], i) => (
          <li key={c} role="option" id={`${listId}-o${i}`} aria-selected={i === active} onClick={() => choose(c)}>
            <span><Highlight text={c} q={q} /></span><small>{s}</small>
          </li>
        )) : <li className="combobox__empty" role="presentation">No matching city. We&apos;ll add more routes soon.</li>)}
      </ul>
    </div>
  );
}
