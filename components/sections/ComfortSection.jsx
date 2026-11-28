'use client';
/* 4 · INSIDE THE COACH: push through the window into the cabin (scroll-driven),
   fleet selector swaps photo + hotspots; hotspots are also listed on phones. */
import { useEffect, useState } from 'react';
import { ScenePicture } from '../ScenePicture';
import SegmentedControl from '../ui/SegmentedControl';
import Hotspot from '../ui/Hotspot';
import { Icon } from '../Icons';
import { useMediaQuery } from '@/lib/hooks';
import { FLEET, MOBILE_CROP } from '@/lib/config';

const PHOTOS = [
  { key: 'sleeper', img: 'interior-sleeper', label: 'AC Sleeper',
    alt: 'Inside an AC sleeper coach at night: two tiers of private berths with white linen, folded navy blankets, reading lights and navy curtains along a warmly lit aisle.' },
  { key: 'seater-sleeper', img: 'interior-seater-sleeper', label: 'AC Seater / Sleeper',
    alt: 'Inside an AC seater-sleeper coach: a reclining leather seat with a folded blanket beside upper and lower sleeper berths with curtains.' },
  { key: 'multiaxle', img: 'interior-volvo', label: 'Multi-Axle Seater',
    alt: 'Inside a multi-axle seater coach: rows of wide reclining leather seats with white headrest covers and warm aisle lighting.' },
];
const AMENITIES = [['charge', 'Charging point'], ['pillow', 'Pillow'], ['towel', 'Towel'], ['water', 'Water bottle'], ['wifi', 'Wi-Fi'], ['tv', 'Central TV'], ['lady', 'Ladies seats']];

export default function ComfortSection() {
  const [fleet, setFleet] = useState('sleeper');
  const [open, setOpen] = useState(null);
  const mobile = useMediaQuery('(max-width: 767px)');
  const spots = FLEET[fleet];

  useEffect(() => setOpen(null), [fleet]);
  useEffect(() => {
    if (open === null) return;
    const onKey = (e) => { if (e.key === 'Escape') { document.querySelector(`[aria-controls="hs-${fleet}-${open}"]`)?.focus(); setOpen(null); } };
    const onDoc = (e) => { if (!e.target.closest('.hotspot')) setOpen(null); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('click', onDoc);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('click', onDoc); };
  }, [open, fleet]);

  return (
    <section className="section comfort" id="comfort" data-stop="comfort" aria-labelledby="comfort-title">
      <div className="heading-block">
        <p className="eyebrow">Inside the Coach</p>
        <h2 className="h2" id="comfort-title">Rest Easy. We&apos;ll Handle the Road.</h2>
        <p className="subtitle">Multi-axle Volvo, Mercedes-Benz and Scania coaches, set up for a proper night&apos;s sleep.</p>
      </div>
      <div className="comfort__track" data-comfort-track="" data-occlude="">
        <div className="comfort__stage" data-comfort-stage="">
          <div className="comfort__window js-only" data-comfort-window="" aria-hidden="true">
            <ScenePicture name="bus-window" sizes="100vw" />
          </div>
          <div className="comfort__interior" data-comfort-interior="">
            {PHOTOS.map((p) => (
              <figure key={p.key} className={`interior${fleet === p.key ? ' is-active' : ''}`} aria-hidden={fleet !== p.key}>
                <ScenePicture name={p.img} alt={p.alt} sizes="100vw" />
              </figure>
            ))}
            <div className="hotspots" data-hotspots="">
              {spots.map((s, i) => {
                let x = s.x;
                let place = s.place;
                if (mobile) {
                  x = ((s.x / 100 - MOBILE_CROP.from) / MOBILE_CROP.width) * 100;
                  if (x < 6 || x > 94) return null; // outside the portrait crop: still listed below
                  if (x > 70) place = 'left';
                  if (x < 30) place = 'right';
                }
                return <Hotspot key={`${fleet}-${i}`} id={`hs-${fleet}-${i}`} x={x} y={s.y} title={s.t} text={s.d} place={place}
                  open={open === i} onToggle={() => setOpen(open === i ? null : i)} />;
              })}
            </div>
          </div>
          <SegmentedControl label="Choose a coach type" value={fleet} onChange={setFleet}
            options={PHOTOS.map((p) => ({ value: p.key, label: p.label }))} />
        </div>
      </div>
      <ol className="hotspot-list container" aria-label="Features in this coach">
        {spots.map((s) => <li key={s.t}><span><b>{s.t}</b>{s.d}</span></li>)}
      </ol>
      <ul className="amenities container" aria-label="Onboard amenities">
        {AMENITIES.map(([icon, label]) => <li key={label}><Icon name={icon} />{label}</li>)}
      </ul>
    </section>
  );
}
