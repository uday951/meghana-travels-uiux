'use client';
/* Sticky header (72 → 64px), primary nav, phone, Book Now, menu popover with Reduce motion,
   and the tablet gold progress bar. In-page links are handled globally by AppEffects. */
import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icons';
import MotionToggle from './ui/MotionToggle';
import { CONTACT } from '@/lib/config';

export const NAV = [
  { href: '#routes', label: 'Routes' },
  { href: '#comfort', label: 'Fleet' },
  { href: '#safety', label: 'Safety' },
  { href: 'https://www.meghanabus.in/offers.html', label: 'Offers' },
  { href: '#booking', label: 'Manage Booking', tab: 'manage' },
  { href: '#booking', label: 'Track Bus', tab: 'track' },
  { href: '#footer-support', label: 'Support' },
];
const NavLinks = () => NAV.map((n) => <li key={n.label}><a href={n.href} data-open-tab={n.tab}>{n.label}</a></li>);

export default function Header() {
  const [compact, setCompact] = useState(false);
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const btnRef = useRef(null);
  const barRef = useRef(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      setCompact(window.scrollY > 8);
      const max = document.documentElement.scrollHeight - innerHeight;
      if (barRef.current) barRef.current.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e) => { if (!menuRef.current?.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') { setOpen(false); btnRef.current?.focus(); } };
    document.addEventListener('click', onDoc);
    document.addEventListener('keydown', onKey);
    menuRef.current?.querySelector('.menu__panel a, .menu__panel input')?.focus();
    return () => { document.removeEventListener('click', onDoc); document.removeEventListener('keydown', onKey); };
  }, [open]);

  return (
    <header className={`site-header${compact ? ' is-compact' : ''}`} data-header>
      <div className="site-header__inner">
        <a className="brand" href="#top" aria-label="Meghana Travels, home">
          <img src="/assets/img/logo-mark.png" width="256" height="233" alt="" className="brand__mark" />
          <span className="brand__word" aria-hidden="true"><b>MEGHANA</b><small>Travels Pvt. Ltd.</small></span>
        </a>
        <nav className="site-nav" aria-label="Primary"><ul><NavLinks /></ul></nav>
        <a className="header-phone tnum" href={`tel:${CONTACT.tel}`}><Icon name="phone" /><span>{CONTACT.phone}</span></a>
        <a className="btn btn--primary btn--sm header-cta" href="#booking" data-book-now>Book Now</a>
        <div className="menu" ref={menuRef}>
          <button ref={btnRef} className="menu__btn" type="button" aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen((o) => !o)}>
            <Icon name="menu" /><span className="sr-only">Menu</span>
          </button>
          <div className="menu__panel" id="site-menu" hidden={!open} onClick={(e) => { if (e.target.closest('a')) setOpen(false); }}>
            <ul className="menu__nav">
              <NavLinks />
              <li><a href={`tel:${CONTACT.tel}`}>Call {CONTACT.phone}</a></li>
            </ul>
            <MotionToggle />
          </div>
        </div>
      </div>
      <div className="progress-bar" aria-hidden="true"><span ref={barRef} /></div>
    </header>
  );
}
