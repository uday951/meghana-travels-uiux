/* 2 · THE DEPARTURE BAY: booking panel docked over the hero frame, quick routes, trust strip. */
import BookingPanel from '../ui/BookingPanel';
import QuickRoutes from '../ui/QuickRoutes';
import { Icon } from '../Icons';
import { Ph } from '../ScenePicture';

export default function BookingSection() {
  return (
    <section className="booking-section" id="booking" data-stop="booking" aria-labelledby="booking-title">
      <h2 className="sr-only" id="booking-title">Book, manage or track your journey</h2>
      <div className="container">
        <BookingPanel primary />
        <QuickRoutes />
        <ul className="trust-strip">
          <li><Icon name="star" /><span><b className="tnum"><Ph note="Placeholder: add the real average rating">4.x</Ph></b> passenger rating</span></li>
          <li><b className="tnum"><Ph note="Placeholder: add years in service">__</Ph></b> years on the road</li>
          <li><b className="tnum"><Ph note="Placeholder: add daily departures">__</Ph></b> daily departures</li>
          <li><Icon name="headset" /><span><b>Round-the-clock</b> support</span></li>
        </ul>
      </div>
    </section>
  );
}
