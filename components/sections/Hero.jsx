'use client';
/* 1 · THE TERMINAL: coach parked in Bay 1 at blue hour. On load the cabin lights
   fade up, then the headlights ignite with a soft bloom. */
import { useEffect, useRef, useState } from 'react';
import { ScenePicture } from '../ScenePicture';
import { isReduced } from '@/lib/hooks';

export default function Hero() {
  const [phase, setPhase] = useState(''); // '' → 'is-warm' → 'is-warm is-lit'
  const img = useRef(null);
  useEffect(() => {
    // Start once the lit poster has loaded (or after 2.5s at the latest). Plain timers only:
    // decode()/requestAnimationFrame can stall in background tabs and left the lights off.
    const el = img.current?.querySelector('img');
    const timers = [];
    let started = false;
    const ignite = () => {
      if (started) return;
      started = true;
      document.documentElement.classList.add('is-loaded'); // gold underline draws in
      if (isReduced()) { setPhase('is-warm is-lit'); return; }
      timers.push(setTimeout(() => setPhase('is-warm'), 300));          // cabin lights fade up
      timers.push(setTimeout(() => setPhase('is-warm is-lit'), 1600));  // then the headlights ignite
    };
    if (!el || el.complete) timers.push(setTimeout(ignite, 120));
    else {
      el.addEventListener('load', ignite, { once: true });
      el.addEventListener('error', ignite, { once: true });
      timers.push(setTimeout(ignite, 2500));
    }
    return () => {
      timers.forEach(clearTimeout);
      el?.removeEventListener('load', ignite);
      el?.removeEventListener('error', ignite);
    };
  }, []);

  return (
    <section className="section hero" id="top" data-stop="terminal" aria-labelledby="hero-title">
      <div className="heading-block hero__heading">
        <p className="eyebrow">Hyderabad · Vijayawada · Visakhapatnam · Bengaluru · Tirupati</p>
        <h1 className="h1" id="hero-title">
          Some Journeys Take You Places. Ours Create{' '}
          <span className="underline-word">Memories.
            <svg className="underline-word__stroke" viewBox="0 0 300 18" preserveAspectRatio="none" aria-hidden="true"><path d="M3 12 C 70 4, 180 3, 297 9" pathLength="1" /></svg>
          </span>
        </h1>
        <p className="subtitle">Overnight AC coaches across Telangana and Andhra Pradesh, with live tracking on almost every bus.</p>
      </div>
      <div className={`cinema hero__frame ${phase}`} data-occlude="" data-hero-frame="" ref={img}>
        <ScenePicture name="hero-on" priority
          alt="A white Meghana coach with navy and red livery, parked in Bay 1 of a modern bus terminal at blue hour, cabin and headlights glowing." />
        {/* lights-off plate: fades out on load (JS only) */}
        <ScenePicture name="hero-off" className="hero__off js-only" priority />
        <span className="hero__dim js-only" aria-hidden="true" />
        <span className="hero__cabin js-only" aria-hidden="true" />
        <span className="hero__bloom hero__bloom--l js-only" aria-hidden="true" />
        <span className="hero__bloom hero__bloom--r js-only" aria-hidden="true" />
        <span className="bay-tag" aria-hidden="true"><b>Bay 1</b> HYD → TPT</span>
      </div>
    </section>
  );
}
