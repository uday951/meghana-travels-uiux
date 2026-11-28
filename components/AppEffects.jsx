'use client';
/* Page-wide behaviour with no UI of its own:
   - restores the trip (sessionStorage) and defaults the date to today
   - one delegated click handler for in-page anchors, Book Now / Skip to booking,
     tab deep links (Manage / Track), quick-route chips and footer route links. */
import { useEffect } from 'react';
import { hydrateTrip, trip, ui } from '@/lib/store';
import { isoToday } from '@/lib/hooks';
import { focusBooking, scrollToSection } from '@/lib/scroll/nav';

export default function AppEffects() {
  useEffect(() => {
    // Re-apply the <html> flags the pre-paint script set. If React ever re-renders <html>
    // (e.g. a hydration mismatch caused by a host injecting a toolbar script),
    // it resets className and the road, bus and other JS-only layers would be hidden.
    const html = document.documentElement;
    let pref = null; try { pref = localStorage.getItem('mt-reduce-motion'); } catch (e) {}
    const sysReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    html.classList.remove('no-js');
    html.classList.add('js', 'is-hydrated');
    html.classList.toggle('rm', pref === '1' || (pref === null && sysReduced));

    hydrateTrip({ date: isoToday() });
    ui.set({ reduced: html.classList.contains('rm') });

    const onClick = (e) => {
      const route = e.target.closest('[data-route]');
      if (route) {
        e.preventDefault();
        const [from, to] = route.dataset.route.split('|');
        trip.set({ from, to });
        ui.set({ chip: route.dataset.route });
        focusBooking('search');
        return;
      }
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      e.preventDefault();
      if (a.hasAttribute('data-placeholder-link')) return;
      if (a.hasAttribute('data-book-now') || a.hasAttribute('data-skip-booking')) { focusBooking('search'); return; }
      if (a.dataset.openTab) { focusBooking(a.dataset.openTab); return; }
      const id = a.getAttribute('href').slice(1);
      if (id) scrollToSection(id);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
  return null;
}
