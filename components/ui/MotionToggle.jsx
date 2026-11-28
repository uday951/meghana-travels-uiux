'use client';
/* Remembered "Reduce motion" switch (header menu + footer). Flips html.rm and tells the journey. */
import { useEffect } from 'react';
import { ui, useStore } from '@/lib/store';

export function setReduced(on, remember = true) {
  document.documentElement.classList.toggle('rm', on);
  if (remember) { try { localStorage.setItem('mt-reduce-motion', on ? '1' : '0'); } catch (e) {} }
  ui.set({ reduced: on });
}

export default function MotionToggle({ className = '' }) {
  const reduced = useStore(ui, (s) => s.reduced);
  useEffect(() => { ui.set({ reduced: document.documentElement.classList.contains('rm') }); }, []);
  return (
    <label className={`switch ${className}`}>
      <input type="checkbox" role="switch" checked={reduced} onChange={(e) => setReduced(e.target.checked)} />
      <span className="switch__track" aria-hidden="true" />
      <span>Reduce motion</span>
    </label>
  );
}
