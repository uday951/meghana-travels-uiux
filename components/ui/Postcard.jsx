'use client';
/* Postcard: photo, city, journey time, fares from ₹, departures, "View buses". */
import { forwardRef } from 'react';
import { Icon } from '../Icons';
import { Val } from '../ScenePicture';
import { DESTINATIONS } from '@/lib/config';
import CityArt from './CityArt';

const Postcard = forwardRef(function Postcard({ dest, pos, shown, announce, onClose, onView }, ref) {
  const d = dest ? DESTINATIONS[dest] : null;
  const style = pos ? { '--pc-x': `${pos.x}px`, '--pc-y': `${pos.y}px` } : undefined;
  return (
    <article className={`postcard${shown && d ? ' is-shown' : ''}`} ref={ref} style={style} hidden={!d}
      aria-live={announce ? 'polite' : 'off'} onKeyDown={(e) => { if (e.key === 'Escape') onClose(); }}>
      {d && (
        <>
          <div className="postcard__photo">
            {d.photo ? (
              <picture>
                <source type="image/avif" srcSet={`/assets/img/${d.photo}-480.avif`} />
                <source type="image/webp" srcSet={`/assets/img/${d.photo}-480.webp`} />
                <img src={`/assets/img/${d.photo}-800.jpg`} width="480" height="600" alt={d.alt} decoding="async" />
              </picture>
            ) : <CityArt city={d.city} mood={d.art} />}
          </div>
          <div className="postcard__body">
            <h3 className="postcard__city">{d.city}</h3>
            <dl className="postcard__facts">
              <div><dt className="label">Journey</dt><dd><Val v={d.time} /></dd></div>
              <div><dt className="label">Fares from</dt><dd><Val v={d.fare} /></dd></div>
              <div><dt className="label">Departures</dt><dd><Val v={d.deps} /></dd></div>
            </dl>
            <button type="button" className="btn btn--secondary btn--sm" aria-label={`View buses to ${d.city}`} onClick={() => onView(d.city)}>View buses</button>
          </div>
          <button type="button" className="postcard__close" aria-label="Close" onClick={onClose}><Icon name="close" /></button>
        </>
      )}
    </article>
  );
});
export default Postcard;
