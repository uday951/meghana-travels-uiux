'use client';
/* The ONE road + ONE bus layer, and the scroll system that drives them.
   Static (reduced-motion) mode starts at once; GSAP, ScrollTrigger and Lenis are
   code-split and only loaded after first paint, and never when motion is reduced. */
import { useEffect } from 'react';
import { createJourney } from '@/lib/scroll/journey';
import { setJourney } from '@/lib/scroll/instance';
import { ui } from '@/lib/store';

let libsPromise = null;
const loadLibs = () => (libsPromise ||= Promise.all([import('gsap'), import('gsap/ScrollTrigger'), import('lenis')]).then(([g, st, l]) => {
  const gsap = g.gsap || g.default;
  const ScrollTrigger = st.ScrollTrigger || st.default;
  gsap.registerPlugin(ScrollTrigger);
  return { gsap, ScrollTrigger, Lenis: l.default || l.Lenis };
}));

export default function Journey() {
  useEffect(() => {
    const html = document.documentElement;
    const journey = createJourney();
    setJourney(journey);
    journey.setMode('static');

    const startMotion = () => {
      if (html.classList.contains('rm')) return;
      loadLibs().then((libs) => { if (!html.classList.contains('rm')) journey.setMode('motion', libs); })
        .catch(() => { /* libs failed to load: the static journey stays */ });
    };
    // After first paint: idle callback or first interaction, whichever comes first
    let started = false;
    const events = ['scroll', 'pointerdown', 'keydown', 'touchstart'];
    const kick = () => {
      if (started) return;
      started = true;
      events.forEach((e) => removeEventListener(e, kick));
      startMotion();
    };
    events.forEach((e) => addEventListener(e, kick, { passive: true }));
    const idle = window.requestIdleCallback ? requestIdleCallback(kick, { timeout: 1500 }) : setTimeout(kick, 300);

    // Recalculate once fonts and images have settled
    document.fonts?.ready.then(() => journey.rebuild());
    const onLoad = () => journey.rebuild();
    addEventListener('load', onLoad);

    // Reduce-motion toggle / OS preference
    let last = html.classList.contains('rm');
    const unsub = ui.subscribe(() => {
      const r = ui.get().reduced;
      if (r === last) return;
      last = r;
      if (r) journey.setMode('static'); else startMotion();
    });
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    const onMq = (e) => {
      let pref = null; try { pref = localStorage.getItem('mt-reduce-motion'); } catch (err) {}
      if (pref !== null) return; // an explicit choice wins
      html.classList.toggle('rm', e.matches);
      ui.set({ reduced: e.matches });
    };
    mq.addEventListener('change', onMq);

    return () => {
      events.forEach((e) => removeEventListener(e, kick));
      window.cancelIdleCallback ? cancelIdleCallback(idle) : clearTimeout(idle);
      removeEventListener('load', onLoad);
      mq.removeEventListener('change', onMq);
      unsub();
      journey.destroy();
      setJourney(null);
    };
  }, []);

  return (
    <>
      <div className="road-layer" aria-hidden="true">
        <svg className="road-svg" data-road-svg xmlns="http://www.w3.org/2000/svg" />
      </div>
      <div className="bus" aria-hidden="true" data-bus>
        <svg className="bus__svg" viewBox="-60 -40 300 80"><use href="#bus-sym" /></svg>
      </div>
    </>
  );
}
