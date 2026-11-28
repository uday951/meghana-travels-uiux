/* 7 · TIRUPATI AT SUNRISE: the bus decelerates, brake lights flash once, headlights dim,
   and an ARRIVED stamp presses onto the ticket (driven by the scroll system). */
import { ScenePicture, Ph } from '../ScenePicture';
import { Icon } from '../Icons';

export default function ArrivalSection() {
  return (
    <section className="section arrival" id="arrival" data-stop="arrival" aria-labelledby="arrival-title">
      <div className="heading-block">
        <p className="eyebrow">Tirupati at Sunrise</p>
        <h2 className="h2" id="arrival-title">You&apos;ve Arrived. Every Mile Was Worth It.</h2>
      </div>
      <div className="cinema arrival__frame" data-arrival-frame="" data-occlude="">
        <ScenePicture name="arrival-dim" alt="Sunrise over the Tirumala hills near Tirupati, morning mist in the valley, a Meghana coach parked at the arrival bay." />
        <ScenePicture name="arrival-brake" className="arrival__brake js-only" data-arrival-brake="" />
        <span className="mist mist--a" aria-hidden="true" data-mist="a" />
        <span className="mist mist--b" aria-hidden="true" data-mist="b" />
        <span className="arrival-marker" aria-hidden="true"><span />Tirupati</span>
      </div>
      <div className="ticket" data-ticket="">
        <div className="ticket__main">
          <span className="label">Meghana Travels · Boarding pass</span>
          <p className="ticket__route"><b>HYD</b><Icon name="right" /><b>TPT</b></p>
          <p className="ticket__meta tnum">Dep 21:10 · <Ph note="Placeholder: confirm the scheduled journey time">10h 30m</Ph> · Arrived <Ph note="Placeholder: confirm the scheduled arrival time">06:15</Ph></p>
        </div>
        <div className="ticket__stub"><span className="label">Seat</span><b className="tnum">L4</b></div>
        <span className="stamp" data-stamp="" aria-hidden="true">Arrived</span>
      </div>
    </section>
  );
}
