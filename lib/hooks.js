'use client';
import { useEffect, useState, useSyncExternalStore } from 'react';

/** false during SSR + hydration, true after mount. Used for progressive enhancement:
 *  the server HTML is the no-JS version; behaviour switches on once mounted. */
export function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}

export function useMediaQuery(query) {
  return useSyncExternalStore(
    (cb) => { const mq = matchMedia(query); mq.addEventListener('change', cb); return () => mq.removeEventListener('change', cb); },
    () => matchMedia(query).matches,
    () => false,
  );
}

export const isReduced = () => typeof document !== 'undefined' && document.documentElement.classList.contains('rm');

/* Dates */
const fmt = typeof Intl !== 'undefined' ? new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : null;
export const isoToday = (offset = 0) => {
  const d = new Date(); d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
export const formatISO = (iso) => {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return fmt.format(new Date(y, m - 1, d));
};
