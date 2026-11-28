'use client';
/* Desktop journey rail: 8 stop buttons; the current stop is red. */
import { useEffect, useState } from 'react';
import { getJourney } from '@/lib/scroll/instance';
import { scrollToY } from '@/lib/scroll/nav';

export const STOPS = [
  ['terminal', 'The Terminal'], ['booking', 'Departure Bay'], ['routes', 'The Highway'], ['comfort', 'Inside the Coach'],
  ['safety', "The Driver's Seat"], ['stories', 'Travel Memories'], ['arrival', 'Tirupati at Sunrise'], ['book', 'Your Next Journey'],
];
const stops = () => getJourney()?.stops() || [];

export default function JourneyRail() {
  const [current, setCurrent] = useState('terminal');
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      let name = 'terminal';
      for (const s of stops()) if (scrollY >= s.scroll - innerHeight * 0.35) name = s.name;
      setCurrent(name);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => removeEventListener('scroll', onScroll);
  }, []);
  return (
    <nav className="journey-rail" aria-label="Journey stops">
      <ol>
        {STOPS.map(([key, label], i) => (
          <li key={key}>
            <button type="button" aria-label={`Stop ${i + 1}: ${label}`} aria-current={current === key ? 'step' : undefined}
              onClick={() => { const s = stops().find((x) => x.name === key); if (s) scrollToY(s.scroll); else document.getElementById(key === 'terminal' ? 'top' : key)?.scrollIntoView(); }}>
              <span />
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
