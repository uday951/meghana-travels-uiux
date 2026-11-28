'use client';
/* Quick route chips: clicking fills the search (handled by AppEffects via data-route). */
import { ui, useStore } from '@/lib/store';
import { QUICK_ROUTES } from '@/lib/config';

export default function QuickRoutes() {
  const chip = useStore(ui, (s) => s.chip);
  return (
    <div className="quick-routes">
      <span className="label">Popular</span>
      <ul>
        {QUICK_ROUTES.map(([f, t]) => {
          const key = `${f}|${t}`;
          return <li key={key}><button type="button" className="chip" data-route={key} aria-pressed={chip === key}>{f} → {t}</button></li>;
        })}
      </ul>
    </div>
  );
}
