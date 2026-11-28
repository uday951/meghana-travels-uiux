'use client';
/* 3 · THE HIGHWAY: 35° aerial map of the real network. The map-scale bus drives
   Visakhapatnam → Vijayawada → Hyderabad → Bengaluru → Tirupati (driven by the scroll system); markers are buttons;
   a single postcard rises above the active marker (bottom sheet on phones). */
import { useLayoutEffect, useRef, useState } from 'react';
import DestinationMarker from '../ui/DestinationMarker';
import Postcard from '../ui/Postcard';
import { ui, trip, useStore } from '@/lib/store';
import { focusBooking } from '@/lib/scroll/nav';
import { DESTINATIONS, MARKERS } from '@/lib/config';

// Visakhapatnam → Vijayawada → Hyderabad → Bengaluru → Tirupati (passes exactly through each marker)
const ROAD = 'M827 116 C 740 150 620 200 525 207 C 430 214 330 190 271 140 C 210 230 150 380 166 479 C 240 500 320 460 381 429';

export default function RoutesSection() {
  const active = useStore(ui, (s) => s.mapActive);
  const announce = useStore(ui, (s) => s.mapAnnounce);
  const frame = useRef(null);
  const card = useRef(null);
  const [pos, setPos] = useState(null);
  const [shown, setShown] = useState(false);

  const select = (key) => ui.set({ mapActive: key, mapAnnounce: true });

  // Place the postcard above (or below) the active marker, then let it rise in
  useLayoutEffect(() => {
    setShown(false);
    if (!active) return;
    const raf = requestAnimationFrame(() => {
      if (matchMedia('(max-width: 767px)').matches) setPos(null);
      else {
        const fr = frame.current.getBoundingClientRect();
        const dot = frame.current.querySelector(`.marker[data-dest="${active}"] .marker__dot`).getBoundingClientRect();
        const cw = card.current.offsetWidth, ch = card.current.offsetHeight;
        let x = dot.left + dot.width / 2 - fr.left - cw / 2;
        let y = dot.top - fr.top - ch - 22;
        if (y < 12) y = dot.bottom - fr.top + 44; // no room above: drop below the marker
        x = Math.max(12, Math.min(fr.width - cw - 12, x));
        y = Math.max(12, Math.min(fr.height - ch - 12, y));
        setPos({ x, y });
      }
      requestAnimationFrame(() => setShown(true));
    });
    return () => cancelAnimationFrame(raf);
  }, [active]);

  const viewBuses = (city) => {
    const t = trip.get();
    const from = t.from && t.from !== city ? t.from : city === 'Hyderabad' ? '' : 'Hyderabad';
    trip.set({ from, to: city === 'Hyderabad' ? t.to : city });
    ui.set({ mapActive: null });
    focusBooking('search');
  };

  return (
    <section className="section routes" id="routes" data-stop="routes" aria-labelledby="routes-title">
      <div className="heading-block">
        <p className="eyebrow">The Highway</p>
        <h2 className="h2" id="routes-title">Every Road Leads Somewhere Beautiful.</h2>
        <p className="subtitle">Overnight routes linking Hyderabad, Vijayawada, Visakhapatnam, Bengaluru and Tirupati.</p>
      </div>
      <div className="routes__track" data-routes-track="" data-occlude="">
        <div className="routes__stage" data-routes-stage="">
          <div className="map-frame" ref={frame}>
            <div className="map-plane" data-map-plane="">
              <svg className="map-svg" viewBox="0 0 1000 562" aria-hidden="true">
                <rect width="1000" height="562" fill="var(--scene-land)" />
                {/* Bay of Bengal: coast runs past Visakhapatnam, the Krishna delta and down towards Chennai */}
                <path d="M1000 0 L1000 20 C 960 45 900 80 848 116 C 790 150 720 168 650 200 C 600 222 560 250 530 290 C 495 335 460 365 462 410 C 465 450 486 480 478 562 L1000 562 Z" fill="var(--scene-water)" />
                <g fill="var(--scene-field)">
                  <path d="M90 230 c40-30 110-20 130 10 s-20 70-80 70 -80-50-50-80Z" />
                  <path d="M340 280 c50-25 120-5 120 35 s-60 60-110 45 -60-55-10-80Z" />
                  <path d="M230 380 c30-30 100-30 120 0 s-20 60-70 60 -80-30-50-60Z" />
                  <path d="M560 70 c40-20 100 0 100 30 s-50 45-90 35 -45-45-10-65Z" />
                  <path d="M40 60 c30-20 80-15 90 10 s-15 40-50 40 -60-30-40-50Z" />
                </g>
                {/* rivers: Godavari, Krishna, Penna */}
                <g fill="none" stroke="#B8D0E6" strokeLinecap="round">
                  <path d="M330 40 C 420 60 520 90 600 120 C 650 140 690 160 715 175" strokeWidth="6" />
                  <path d="M0 250 C 120 240 260 262 360 242 C 440 226 490 206 525 205 C 555 207 570 220 590 240" strokeWidth="7" />
                  <path d="M200 380 C 300 360 380 372 465 375" strokeWidth="5" />
                </g>
                {/* other services (dashed navy) */}
                <g fill="none" stroke="var(--brand-navy)" strokeWidth="2" strokeDasharray="6 7" opacity=".55">
                  <path d="M271 140 C 450 60 680 70 827 116" />
                  <path d="M271 140 C 320 250 360 350 381 429" />
                  <path d="M525 207 C 480 300 420 380 381 429" />
                </g>
                <path data-map-road="" d={ROAD} fill="none" stroke="var(--brand-navy)" strokeWidth="18" strokeLinecap="round" />
                <path d={ROAD} fill="none" stroke="#fff" strokeWidth="1.5" strokeDasharray="6 8" strokeLinecap="round" />
                <path data-map-active="" d={ROAD} fill="none" stroke="var(--brand-red)" strokeWidth="5" strokeLinecap="round" />
                <g data-map-bus="" className="map-bus"><use href="#bus-sym" x="-64.6" y="-17.5" width="130" height="35" /></g>
                <text x="770" y="380" className="map-label" textAnchor="middle">Bay of Bengal</text>
              </svg>
              <ul className="markers">
                {MARKERS.map((m) => (
                  <li key={m.key} style={{ '--x': `${m.x}%`, '--y': `${m.y}%` }}>
                    <DestinationMarker dest={m.key} name={DESTINATIONS[m.key].city} active={active === m.key} onSelect={select} />
                  </li>
                ))}
              </ul>
            </div>
            <Postcard ref={card} dest={active} pos={pos} shown={shown} announce={announce}
              onClose={() => ui.set({ mapActive: null })} onView={viewBuses} />
          </div>
        </div>
      </div>
      {/* Vertical route line: the phone view (and no-JS view) of the same network */}
      <ol className="route-line container" data-route-line="">
        {MARKERS.map((m) => (
          <li key={m.key}>
            <button type="button" data-dest={m.key} aria-pressed={active === m.key} onClick={() => select(m.key)}>
              <span className="route-line__dot" /><b>{DESTINATIONS[m.key].city}</b><span>{m.sub}</span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
