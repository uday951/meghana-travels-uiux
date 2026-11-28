import { Fraunces, Manrope } from 'next/font/google';
import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import './styles/sections.css';

const fraunces = Fraunces({ subsets: ['latin'], axes: ['opsz'], style: ['normal', 'italic'], variable: '--font-fraunces', display: 'swap' });
const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope', display: 'swap' });

export const metadata = {
  title: 'Meghana Travels: Overnight AC Coaches, Hyderabad to Tirupati',
  description: 'Overnight AC sleeper and multi-axle coaches linking Hyderabad, Vijayawada, Visakhapatnam, Bengaluru and Tirupati. Live bus tracking on almost all buses. Book your seat in under a minute.',
  icons: { icon: '/assets/img/logo-mark.png' },
};
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#FFFFFF' };

/* Runs before paint: JS flag + remembered reduced-motion preference.
   Also removes host toolbar scripts injected into the page (Vercel's preview-deployment
   feedback toolbar from vercel.live). If one lands inside <body>, React sees a node it
   didn't render, throws hydration error #418 and re-renders the whole page on load. */
const boot = `(function(d){var h=d.documentElement;h.classList.remove('no-js');h.classList.add('js');
var p=null;try{p=localStorage.getItem('mt-reduce-motion')}catch(e){}
var s=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
if(p==='1'||(p===null&&s))h.classList.add('rm');
try{var mo=new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var a=ms[i].addedNodes;for(var j=0;j<a.length;j++){var n=a[j];
if(n.nodeName==='SCRIPT'&&/^https:\\/\\/vercel\\.live\\//.test(n.getAttribute('src')||''))n.parentNode&&n.parentNode.removeChild(n);}}});
mo.observe(h,{childList:true,subtree:true});d.addEventListener('DOMContentLoaded',function(){setTimeout(function(){mo.disconnect()},0)});}catch(e){}
})(document);`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${manrope.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        {/* LCP: the hero poster with headlights on */}
        <link rel="preload" as="image" type="image/avif" fetchPriority="high" media="(min-width: 768px)"
          imageSrcSet="/assets/img/hero-on-960.avif 960w, /assets/img/hero-on-1600.avif 1600w" imageSizes="(max-width: 1400px) 100vw, 1360px" />
        <link rel="preload" as="image" type="image/avif" fetchPriority="high" media="(max-width: 767px)" href="/assets/img/hero-on-m-720.avif" />
      </head>
      <body>{children}</body>
    </html>
  );
}
