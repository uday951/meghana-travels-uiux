'use client';
/* Split-flap "next departure" clock. Flips once on load (not live-announced). */
import { useEffect, useState } from 'react';
import { isReduced } from '@/lib/hooks';

export default function SplitFlap({ time }) {
  const target = time.replace(':', '').split('');
  const [digits, setDigits] = useState(target);
  const [flipping, setFlipping] = useState([]);
  useEffect(() => {
    if (isReduced()) return;
    const timers = [];
    target.forEach((final, i) => {
      const steps = 3 + i * 2;
      for (let n = 0; n <= steps; n++) {
        timers.push(setTimeout(() => {
          setDigits((d) => { const c = [...d]; c[i] = n >= steps ? final : String((Number(final) + steps - n) % 10); return c; });
          setFlipping((f) => { const c = [...f]; c[i] = n; return c; });
        }, 400 + i * 80 + n * 290));
      }
    });
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [time]);
  const cell = (i) => <span key={`${i}-${flipping[i] ?? 'x'}`} className={`flap__d${flipping[i] !== undefined ? ' is-flipping' : ''}`}>{digits[i]}</span>;
  return (
    <span className="flap" aria-hidden="true">
      {cell(0)}{cell(1)}<span className="flap__sep">:</span>{cell(2)}{cell(3)}
    </span>
  );
}
