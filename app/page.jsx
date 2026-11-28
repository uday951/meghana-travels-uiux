import IconSprite from '@/components/Icons';
import BusSymbol from '@/components/BusSymbol';
import AppEffects from '@/components/AppEffects';
import Header from '@/components/Header';
import JourneyRail from '@/components/JourneyRail';
import Journey from '@/components/Journey';
import Hero from '@/components/sections/Hero';
import BookingSection from '@/components/sections/BookingSection';
import RoutesSection from '@/components/sections/RoutesSection';
import ComfortSection from '@/components/sections/ComfortSection';
import SafetySection from '@/components/sections/SafetySection';
import StoriesSection from '@/components/sections/StoriesSection';
import ArrivalSection from '@/components/sections/ArrivalSection';
import FinalCTA from '@/components/sections/FinalCTA';
import Footer from '@/components/Footer';
import MobileBookingBar from '@/components/MobileBookingBar';
import { CITIES } from '@/lib/config';

export default function HomePage() {
  return (
    <>
      <IconSprite />
      <BusSymbol />
      <a className="skip-link" href="#booking" data-skip-booking>Skip to booking</a>
      <Header />
      <JourneyRail />
      <main id="main">
        <Journey />
        <Hero />
        <BookingSection />
        <RoutesSection />
        <ComfortSection />
        <SafetySection />
        <StoriesSection />
        <ArrivalSection />
        <FinalCTA />
      </main>
      <Footer />
      <MobileBookingBar />
      <datalist id="cities">{CITIES.map(([c]) => <option key={c} value={c} />)}</datalist>
      <AppEffects />
    </>
  );
}
