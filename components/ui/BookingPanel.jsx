'use client';
/* BookingPanel: departure-board header (tabs + split-flap clock) and three
   WAI-ARIA tab panels: Search Buses | Manage Booking | Track Bus.
   Without JS all three panels are shown stacked and submit to the live site. */
import { useEffect, useRef, useState } from 'react';
import SearchFields from './SearchFields';
import SplitFlap from './SplitFlap';
import { Icon } from '@/components/Icons';
import { ui, useStore } from '@/lib/store';
import { useMounted } from '@/lib/hooks';
import { NEXT_DEPARTURE, LINKS } from '@/lib/config';

const TABS = [['search', 'Search Buses'], ['manage', 'Manage Booking'], ['track', 'Track Bus']];

export default function BookingPanel({ primary = false, prefix = '' }) {
  const mounted = useMounted();
  const [tab, setTab] = useState('search');
  const tabRefs = useRef({});
  const request = useStore(ui, (s) => s.tabRequest);
  useEffect(() => { if (primary && request) setTab(request.name); }, [primary, request]);

  const id = (k) => `${prefix}${k}`;
  const onKeyDown = (e, i) => {
    const n = { ArrowRight: (i + 1) % 3, ArrowLeft: (i + 2) % 3, Home: 0, End: 2 }[e.key];
    if (n === undefined) return;
    e.preventDefault();
    setTab(TABS[n][0]);
    tabRefs.current[TABS[n][0]]?.focus();
  };
  const panel = (name) => ({
    role: 'tabpanel', id: id(`panel-${name}`), 'aria-labelledby': id(`tab-${name}`),
    hidden: mounted ? tab !== name : undefined, // no-JS: every panel visible
  });

  return (
    <div className="booking" id={primary ? 'booking-panel' : undefined} data-occlude={primary ? '' : undefined}>
      <div className="booking__head">
        <div className="booking__tabs" role="tablist" aria-label="Booking options">
          {TABS.map(([name, label], i) => (
            <button key={name} type="button" role="tab" id={id(`tab-${name}`)} aria-controls={id(`panel-${name}`)}
              aria-selected={tab === name} tabIndex={tab === name ? 0 : -1} ref={(el) => { tabRefs.current[name] = el; }}
              onClick={() => setTab(name)} onKeyDown={(e) => onKeyDown(e, i)}>{label}</button>
          ))}
        </div>
        <div className="departures" aria-label={`Next departure: Hyderabad to Tirupati at ${NEXT_DEPARTURE.time}`}>
          <span className="departures__label" aria-hidden="true">Departures</span>
          <span className="departures__route" aria-hidden="true">{NEXT_DEPARTURE.route}</span>
          <SplitFlap time={NEXT_DEPARTURE.time} />
        </div>
      </div>

      <SearchFields prefix={id('booking-')} className="booking__panel booking__panel--search" tabProps={panel('search')} />

      <form className="booking__panel booking__panel--manage" action="https://www.meghanabus.in/manage-bookings.html" method="get" {...panel('manage')}>
        {!mounted && <h3 className="label booking__nojs-title">Manage Booking</h3>}
        <div className="field">
          <label className="label" htmlFor={id('manage-pnr')}>PNR / Ticket number</label>
          <input id={id('manage-pnr')} name="pnr" className="field__input" type="text" autoComplete="off" placeholder="e.g. MT1234567" required />
        </div>
        <div className="field">
          <label className="label" htmlFor={id('manage-contact')}>Phone or email</label>
          <input id={id('manage-contact')} name="contact" className="field__input" type="text" autoComplete="email" placeholder="Used while booking" required />
        </div>
        <div className="field field--submit"><button className="btn btn--primary btn--block" type="submit">Find Booking</button></div>
      </form>

      <form className="booking__panel booking__panel--track" action={LINKS.track} method="get" {...panel('track')}>
        {!mounted && <h3 className="label booking__nojs-title">Track Bus</h3>}
        <div className="field field--wide">
          <label className="label" htmlFor={id('track-id')}>PNR or bus number</label>
          <input id={id('track-id')} name="q" className="field__input" type="text" autoComplete="off" placeholder="e.g. MT1234567 or AP 39 XX 0000" required />
        </div>
        <div className="field field--submit"><button className="btn btn--primary btn--block" type="submit"><Icon name="tracking" />Track Live</button></div>
        <p className="booking__hint">Live tracking switches on 1 hour before boarding.</p>
      </form>
    </div>
  );
}
