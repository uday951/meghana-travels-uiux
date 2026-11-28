'use client';
/* Mobile: fixed bottom bar (From → To summary + Search) that opens the full
   BookingPanel in a sheet. Hidden while any booking form is on screen. */
import { useEffect, useRef, useState } from 'react';
import BookingPanel from './ui/BookingPanel';
import { Icon } from './Icons';
import { trip, useStore } from '@/lib/store';

export default function MobileBookingBar() {
  const from = useStore(trip, (s) => s.from);
  const to = useStore(trip, (s) => s.to);
  const [away, setAway] = useState(false);
  const [ready, setReady] = useState(false);
  const sheet = useRef(null);

  useEffect(() => {
    setReady(true);
    const visible = new Set();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => (en.isIntersecting ? visible.add(en.target) : visible.delete(en.target)));
      setAway(visible.size > 0);
    }, { threshold: 0.15 });
    document.querySelectorAll('#booking-panel, .booking-bar').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const open = () => { sheet.current?.showModal(); sheet.current?.querySelector('[role="tab"][aria-selected="true"]')?.focus(); };
  const close = () => sheet.current?.close();

  return (
    <>
      <div className={`mobile-bar${away ? ' is-away' : ''}`} hidden={!ready}>
        <button type="button" className="mobile-bar__summary" aria-haspopup="dialog" onClick={open}>
          <span className="label">Your trip</span>
          <b>{from && to ? `${from} → ${to}` : 'Choose your route'}</b>
        </button>
        <button type="button" className="btn btn--primary" aria-haspopup="dialog" onClick={open}><Icon name="search" />Search</button>
      </div>
      <dialog className="sheet" ref={sheet} aria-labelledby="sheet-title" onClick={(e) => { if (e.target === sheet.current) close(); }}>
        <div className="sheet__head">
          <h2 className="h3" id="sheet-title">Book your journey</h2>
          <button type="button" className="round-btn" aria-label="Close" onClick={close}><Icon name="close" /></button>
        </div>
        <div className="sheet__body">{ready && <BookingPanel prefix="sheet-" />}</div>
      </dialog>
    </>
  );
}
