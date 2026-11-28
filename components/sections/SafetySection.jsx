/* 5 · THE DRIVER'S SEAT: low side-on tracking shot wipes to the cockpit;
   five commitments as dashboard gauges along the bottom of the frame. */
import { ScenePicture, PortraitPicture, Ph } from '../ScenePicture';
import Gauges from '../ui/Gauge';
import { CONTACT, DRIVER } from '@/lib/config';

const GAUGES = [
  { icon: 'driver', v: 0.82, read: <><Ph note="Placeholder: average driver experience">__</Ph> yrs</>, label: 'Average driver experience', tnum: true },
  { icon: 'wrench', v: 1, read: 'Every trip', label: 'Fleet checked before departure' },
  { icon: 'shield', v: 1, read: 'Onboard safety', label: 'Emergency exits, fire extinguisher, hammer, ladies seats, CCTV on select buses' },
  { icon: 'tracking', v: 0.95, read: 'Live tracking', label: 'On almost all buses, from 1 hour before boarding' },
  { icon: 'headset', v: 1, read: '24×7', label: <>Customer helpline <a href={`tel:${CONTACT.tel}`} className="tnum">{CONTACT.phone}</a></> },
];

export default function SafetySection() {
  return (
    <section className="section safety" id="safety" data-stop="safety" aria-labelledby="safety-title">
      <div className="heading-block">
        <p className="eyebrow">The Driver&apos;s Seat</p>
        <h2 className="h2" id="safety-title">Experienced Hands on Every Wheel.</h2>
        <p className="subtitle">Five promises we keep on every overnight run, from the depot to your stop.</p>
      </div>
      <div className="cinema safety__frame is-dark" data-safety-frame="" data-occlude="">
        <ScenePicture name="safety-side" className="safety__side" />
        <div className="safety__wipe" data-safety-wipe="">
          <div className="safety__wipe-inner" data-safety-wipe-inner="">
            <ScenePicture name="safety-cockpit" alt="Over the driver's shoulder: hands on the wheel of a coach, an empty highway ahead under a pre-dawn sky." />
          </div>
        </div>
        {DRIVER.photo && (
          <figure className="driver-inset">
            <PortraitPicture name={DRIVER.photo} alt={`${DRIVER.name}, Meghana Travels driver`} className="driver-inset__photo" sizes="148px" />
            <figcaption><b>{DRIVER.name}</b><span>{DRIVER.years} years with Meghana</span></figcaption>
          </figure>
        )}
      </div>
      <Gauges items={GAUGES} />
    </section>
  );
}
