'use client';
/* Tiny external stores (useSyncExternalStore). Shared by React components AND the
   non-React scroll system, so no provider wiring is needed. */
import { useSyncExternalStore } from 'react';

export function createStore(initial) {
  let state = initial;
  const subs = new Set();
  return {
    get: () => state,
    set: (patch) => {
      const next = typeof patch === 'function' ? patch(state) : { ...state, ...patch };
      if (next === state) return;
      state = next;
      subs.forEach((f) => f());
    },
    subscribe: (f) => { subs.add(f); return () => subs.delete(f); },
    initial,
  };
}

/** Select a primitive (or stable object) from a store. Server render uses the initial state. */
export function useStore(store, selector = (s) => s) {
  return useSyncExternalStore(store.subscribe, () => selector(store.get()), () => selector(store.initial));
}

/* ---------- Trip: shared by every search form (hero panel, CTA bar, mobile sheet) ---------- */
const TRIP_KEY = 'mt-trip';
export const trip = createStore({ from: '', to: '', date: '', ret: '' });
let tripHydrated = false;
export function hydrateTrip(defaults) {
  if (tripHydrated) return;
  tripHydrated = true;
  let saved = {};
  try { saved = JSON.parse(sessionStorage.getItem(TRIP_KEY) || '{}'); } catch (e) { /* private mode */ }
  const merged = { ...trip.get(), ...defaults, ...saved };
  if (defaults.date && (!merged.date || merged.date < defaults.date)) merged.date = defaults.date;
  trip.set(merged);
  trip.subscribe(() => { try { sessionStorage.setItem(TRIP_KEY, JSON.stringify(trip.get())); } catch (e) {} });
}

/* ---------- UI: cross-component requests ---------- */
export const ui = createStore({
  tabRequest: null,     // { name: 'search'|'manage'|'track', n } → hero booking panel switches tab
  mapActive: null,      // destination key shown on the routes map postcard
  mapAnnounce: true,    // announce postcard changes (user clicks) vs. scroll-driven (silent)
  chip: null,           // pressed quick-route chip
  reduced: false,       // reduced motion on
});
