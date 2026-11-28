'use client';
/* The search form used by the hero BookingPanel, the final CTA bar and the
   mobile sheet. All three read/write the same trip store, so they stay in sync. */
import { useState } from 'react';
import Combobox from './Combobox';
import DatePicker from './DatePicker';
import { Icon } from '@/components/Icons';
import { trip, useStore } from '@/lib/store';
import { useMounted, isoToday, formatISO } from '@/lib/hooks';
import { CITIES, LINKS } from '@/lib/config';

const known = (v) => CITIES.some(([c]) => c.toLowerCase() === String(v).trim().toLowerCase());

export default function SearchFields({ prefix, withReturn = true, compact = false, submitLabel = 'Search Buses', className, ariaLabel, tabProps }) {
  const t = useStore(trip);
  const mounted = useMounted();
  const [status, setStatus] = useState(null);
  const [swapped, setSwapped] = useState(false);
  const id = (k) => `${prefix}${k}`;
  const today = mounted ? isoToday() : undefined;

  const onSubmit = (e) => {
    e.preventDefault();
    const problems = [];
    if (!known(t.from)) problems.push('a city to leave from');
    if (!known(t.to)) problems.push('a destination');
    if (t.from && t.from.trim().toLowerCase() === t.to.trim().toLowerCase()) problems.push('two different cities');
    if (!t.date) problems.push('a journey date');
    if (problems.length) {
      setStatus({ error: true, text: `Please choose ${problems.join(', ')}.` });
      document.getElementById(id(known(t.from) ? (known(t.to) ? 'date' : 'to') : 'from'))?.focus();
      return;
    }
    // Integration point: hand off to the live booking engine (see README "Booking engine").
    setStatus({ error: false, from: t.from, to: t.to, date: t.date, ret: withReturn ? t.ret : '' });
  };

  return (
    <form className={className} action={LINKS.booking} method="get" noValidate={mounted} onSubmit={onSubmit} aria-label={ariaLabel} {...tabProps}>
      <div className="field field--from">
        <label className="label" htmlFor={id('from')}>From</label>
        <Combobox id={id('from')} name="from" placeholder="Leaving from" mounted={mounted}
          value={t.from} onChange={(v) => trip.set({ from: v })} />
      </div>
      <button type="button" className={`swap${swapped ? ' is-swapped' : ''}`} aria-label="Swap From and To"
        onClick={() => { trip.set((s) => ({ ...s, from: s.to, to: s.from })); setSwapped((x) => !x); }}>
        <Icon name="swap" />
      </button>
      <div className="field field--to">
        <label className="label" htmlFor={id('to')}>To</label>
        <Combobox id={id('to')} name="to" placeholder="Going to" mounted={mounted}
          value={t.to} onChange={(v) => trip.set({ to: v })} />
      </div>
      <div className="field field--date">
        <label className="label" htmlFor={id('date')}>Journey Date</label>
        <DatePicker id={id('date')} name="date" mounted={mounted} min={today} value={t.date}
          onChange={(v) => trip.set((s) => ({ ...s, date: v, ret: s.ret && s.ret < v ? '' : s.ret }))} />
      </div>
      {withReturn && (
        <div className="field field--date field--return">
          <label className="label" htmlFor={id('return')}>Return Date <span className="optional">(optional)</span></label>
          <DatePicker id={id('return')} name="return" optional mounted={mounted} min={t.date || today} value={t.ret}
            onChange={(v) => trip.set({ ret: v })} />
        </div>
      )}
      <div className="field field--submit">
        <button className={`btn btn--primary btn--block${compact ? ' btn--lg' : ''}`} type="submit">
          {!compact && <Icon name="search" />}{submitLabel}
        </button>
      </div>
      <p className={`booking__status${status?.error ? ' is-error' : ''}`} role="status">
        {status && (status.error ? status.text : (
          <>Showing buses for <b>{status.from} → {status.to}</b> on {formatISO(status.date)}
            {status.ret ? `, returning ${formatISO(status.ret)}` : ''}. <a href={LINKS.booking}>Continue to seat selection</a></>
        ))}
      </p>
    </form>
  );
}
