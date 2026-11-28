/* 8 · YOUR NEXT JOURNEY: compact booking bar (same component, prefilled), WhatsApp / Call / App,
   and the turnaround loop where the road points back up the page. */
import SearchFields from '../ui/SearchFields';
import { Icon } from '../Icons';
import { CONTACT } from '@/lib/config';

export default function FinalCTA() {
  return (
    <section className="section cta" id="book" data-stop="book" aria-labelledby="cta-title">
      <div className="heading-block">
        <p className="eyebrow">Your Next Journey</p>
        <h2 className="h2" id="cta-title">Your Next Journey Starts with Meghana.</h2>
        <p className="subtitle">Book in under a minute. Travel in comfort tonight.</p>
      </div>
      <SearchFields prefix="cta-" withReturn={false} compact submitLabel="Book Your Seat" className="booking-bar container" ariaLabel="Quick search" />
      <p className="offer-line"><span className="offer-line__tag">Offer</span> 15% off online bookings, no coupon code needed.</p>
      <ul className="cta-links">
        <li><a className="btn btn--ghost" href="#" data-placeholder-link title="Placeholder: WhatsApp number not published yet"><Icon name="chat" /><span className="ph">WhatsApp</span></a></li>
        <li><a className="btn btn--ghost" href={`tel:${CONTACT.tel}`}><Icon name="phone" />Call {CONTACT.phone}</a></li>
        <li><a className="btn btn--ghost" href="https://www.meghanabus.in/download-apps.html"><Icon name="app" />Get the app</a></li>
      </ul>
      <div className="turnaround" aria-hidden="true" />
    </section>
  );
}
