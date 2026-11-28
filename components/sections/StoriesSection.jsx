/* 6 · TRAVEL MEMORIES: first light; real reviews ride above the road. */
import TestimonialCarousel from '../ui/TestimonialCarousel';
import { Ph } from '../ScenePicture';
import { TESTIMONIALS } from '@/lib/config';

export default function StoriesSection() {
  return (
    <section className="section stories" id="stories" data-stop="stories" aria-labelledby="stories-title">
      <div className="heading-block">
        <p className="eyebrow">Travel Memories</p>
        <h2 className="h2" id="stories-title">Memories Made on the Way.</h2>
        <p className="subtitle">In our passengers&apos; own words.</p>
      </div>
      <TestimonialCarousel slides={TESTIMONIALS} />
      <p className="aggregate">
        <span className="stars" aria-hidden="true">★★★★★</span>
        <span>Rated <b className="tnum"><Ph note="Placeholder: average rating">4.x</Ph></b> from <b className="tnum"><Ph note="Placeholder: number of reviews">__</Ph></b> reviews</span>
        <a href="https://www.meghanabus.in/testimonials.html">Read all reviews</a>
      </p>
    </section>
  );
}
