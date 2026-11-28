/* =========================================================================
   Site content + tunables. Everything marked `ph: true` (or wrapped in
   PH(...)) is a PLACEHOLDER: replace it with confirmed operator data.
   Facts without a placeholder mark come from meghanabus.in (Nov 2026).
   ========================================================================= */

export const PH = (text, note = 'Placeholder: replace with confirmed data') => ({ ph: true, text, note });

/* Cities offered in the From/To search. The five map cities come first. */
export const CITIES = [
  ['Hyderabad', 'Telangana'], ['Vijayawada', 'Andhra Pradesh'], ['Visakhapatnam', 'Andhra Pradesh'],
  ['Bengaluru', 'Karnataka'], ['Tirupati', 'Andhra Pradesh'],
  ['Kurnool', 'Andhra Pradesh'], ['Kadapa', 'Andhra Pradesh'], ['Nellore', 'Andhra Pradesh'], ['Ongole', 'Andhra Pradesh'],
  ['Kavali', 'Andhra Pradesh'], ['Buchireddypalem', 'Andhra Pradesh'], ['Ulavapadu', 'Andhra Pradesh'],
  ['Singarayakonda', 'Andhra Pradesh'], ['Tanguturu', 'Andhra Pradesh'], ['Addanki', 'Andhra Pradesh'],
  ['Nandyala', 'Andhra Pradesh'], ['Allagadda', 'Andhra Pradesh'], ['Mydukuru', 'Andhra Pradesh'],
  ['Rajampet', 'Andhra Pradesh'], ['Railway Koduru', 'Andhra Pradesh'], ['Vontimitta', 'Andhra Pradesh'],
  ['Nandaluru', 'Andhra Pradesh'], ['Pullampet', 'Andhra Pradesh'], ['Khajipeta', 'Andhra Pradesh'],
];

/* Split-flap "next departure" (real: Hyderabad → Tirupati, D: 09:10 PM) */
export const NEXT_DEPARTURE = { route: 'HYD → TPT', time: '21:10' };

/* Destination postcards. `photo` = base name in public/assets/img (4:5, 480/800 widths);
   use `photo: null, art: 'sunrise'|'dusk'|'morning'` to show an illustration instead.
   Journey times are from Hyderabad and are placeholders until confirmed. */
export const DESTINATIONS = {
  hyderabad: { city: 'Hyderabad', photo: 'dest-hyderabad', alt: 'The Charminar in Hyderabad glowing at golden hour.',
    time: 'Origin', fare: PH('₹ —'), deps: PH('— / day') },
  vijayawada: { city: 'Vijayawada', photo: 'dest-vijayawada', alt: 'The Prakasam Barrage across the Krishna river at Vijayawada at sunset.',
    time: PH('~5h'), fare: PH('₹ —'), deps: PH('— / day') },
  visakhapatnam: { city: 'Visakhapatnam', photo: 'dest-vizag', alt: 'Ramakrishna Beach in Visakhapatnam at sunrise, waves on the sand and hills along the coast.',
    time: PH('~12h'), fare: PH('₹ —'), deps: PH('— / day') },
  bengaluru: { city: 'Bengaluru', photo: 'dest-bengaluru', alt: 'The Vidhana Soudha in Bengaluru lit up at dusk.',
    time: PH('~10h'), fare: PH('₹ —'), deps: PH('— / day') },
  tirupati: { city: 'Tirupati', photo: 'dest-tirupati', alt: 'Tirupati at sunrise beneath the Tirumala hills.',
    time: PH('10h 30m'), fare: PH('₹ —'), deps: { text: 'From 9:10 PM' } },
};
/* Order the map bus drives. Must follow the `ROAD` path in components/sections/RoutesSection.jsx. */
export const MAP_DRIVE = ['visakhapatnam', 'vijayawada', 'hyderabad', 'bengaluru', 'tirupati'];

/* Fleet hotspots. x/y are % of the 16:9 interior photo. `place` = tooltip side. */
export const FLEET = {
  'sleeper': [
    { x: 33, y: 71, t: 'Private berth', d: 'Full-length berth with fresh linen and a pillow.' },
    { x: 19, y: 49, t: 'Charging point', d: 'Your own socket at every berth.' },
    { x: 22, y: 37, t: 'Reading light', d: 'Individual light, so your neighbour can sleep.' },
    { x: 15, y: 76, t: 'Blanket', d: 'A clean blanket on every trip.', place: 'right' },
    { x: 52, y: 40, t: 'Privacy curtains', d: 'Draw them and the berth is yours.' },
    { x: 23, y: 56, t: 'Water bottle', d: 'Complimentary drinking water.' },
    { x: 73, y: 18, t: 'Emergency exit', d: 'Clearly marked exits, plus a fire extinguisher and hammer on board.', place: 'below' },
  ],
  'seater-sleeper': [
    { x: 33, y: 46, t: 'Reclining seat', d: 'Wide leather recliner for the lower deck.' },
    { x: 88, y: 60, t: 'Sleeper berth', d: 'Upper berths with curtains for those who want to lie flat.', place: 'left' },
    { x: 11, y: 62, t: 'Charging point', d: 'A socket at every seat.', place: 'right' },
    { x: 17, y: 51, t: 'Reading light', d: 'Individual light at each seat.', place: 'right' },
    { x: 29, y: 84, t: 'Blanket', d: 'A clean blanket on every trip.' },
    { x: 6, y: 72, t: 'Water bottle', d: 'Complimentary drinking water.', place: 'right' },
    { x: 67, y: 20, t: 'Emergency exit', d: 'Marked exits, fire extinguisher and hammer on board.', place: 'below' },
  ],
  'multiaxle': [
    { x: 41, y: 58, t: 'Reclining seat', d: 'Wide recliners with real legroom on Volvo, Mercedes-Benz and Scania multi-axles.' },
    { x: 49, y: 84, t: 'Charging point', d: 'USB charging on the armrest.' },
    { x: 12, y: 52, t: 'Reading light', d: 'Individual light at each seat.', place: 'right' },
    { x: 19, y: 82, t: 'Blanket', d: 'A clean blanket on every trip.', place: 'right' },
    { x: 9, y: 68, t: 'Water bottle', d: 'Complimentary drinking water.', place: 'right' },
    { x: 4, y: 30, t: 'Curtains', d: 'Window curtains for a dark, quiet cabin.', place: 'right' },
    { x: 69, y: 27, t: 'Emergency exit & CCTV', d: 'Marked exits; CCTV on select buses.', place: 'below' },
  ],
};
/* Portrait crop used on phones (4:5 from the 16:9 photo, centred): converts x% */
export const MOBILE_CROP = { from: 0.5 - (0.5625 * 0.8) / 2, width: 0.5625 * 0.8 }; // 4:5 of a 16:9 frame = 45% width

/* Scroll-system tunables */
export const JOURNEY = {
  dwellVh: 0.35,          // dwell zone length, as a fraction of the viewport height
  maxSpeed: 1.25,         // target average road-px per scroll-px between stops (dwell zones shrink to honour it)
  minDwellVh: 0.15,       // ...but every stop still waits at least this long
  ramp: 0.22,             // share of each stop-to-stop stretch spent speeding up / slowing down
  anchor: { d: 0.55, t: 0.58, m: 0.7 }, // where a visible stop sits in the viewport (fraction from top)
  scrub: 0.5,             // brief suggests ≈0.8; Lenis already smooths, so 0.5 avoids a double-lag feel
  roadWidth: { d: 52, t: 44, m: 30 },
  sway: { t: 0.3, m: 0.18 }, // serpentine amplitude (fraction of width) on tablet / mobile
  sampleStep: 4,          // px between road samples
  travelledLine: false,   // optional gold 'travelled' line behind the bus (costs a large repaint while scrolling)
  lerp: 0.12,             // Lenis smoothing (higher = snappier)
};

/* External endpoints */
export const LINKS = {
  booking: 'https://www.meghanabus.in/',
  track: 'https://mtpl.trackingo.in/live_track',
};

/* Real passenger reviews from meghanabus.in/testimonials.html (excerpts ≤160 chars).
   Rating and month are not published by the source: placeholders until confirmed. */
export const TESTIMONIALS = [
  { photo: 'story-2', alt: 'A made-up sleeper berth at dawn with a folded navy blanket and a book on white linen.', tilt: -1.5,
    quote: 'The staff was very helpful and showed special attention to the well-being of my toddler.', name: 'Dinesh', route: 'From Tirupati' },
  { photo: 'story-1', alt: 'A reclining coach seat beside the window as the sun rises over green hills.', tilt: 1.2,
    quote: 'The travel experience was great, my grandparents were not fatigued and they also helped us reach on time.', name: 'Sartish', route: 'From Hyderabad' },
  { photo: 'story-5', alt: 'A steaming steel tumbler of filter coffee at a roadside stall at dawn, a white coach waiting behind.', tilt: -0.8,
    quote: 'One of the finest bus operating services. The travel experience was awesome… Very clean and value for money.', name: 'Rajesh', route: PH('Route', 'Placeholder: route not stated in the review') },
  { photo: 'story-4', alt: 'The view through a coach windscreen of an empty highway at first light.', tilt: 1.5,
    quote: 'Since my first ride with Meghana Travels, I have been their regular customer… luxurious buses and their reasonable rates.', name: 'Sandeep', route: 'Bengaluru → Kadapa' },
];

export const QUICK_ROUTES = [
  ['Hyderabad', 'Tirupati'], ['Hyderabad', 'Vijayawada'], ['Hyderabad', 'Visakhapatnam'],
  ['Hyderabad', 'Bengaluru'], ['Bengaluru', 'Tirupati'], ['Vijayawada', 'Tirupati'],
];

/* Map markers: % of the 1000×562 map, projected from lat/lon (see README) */
export const MARKERS = [
  { key: 'hyderabad', x: 27.1, y: 24.9, sub: 'Origin · Kukatpally, KPHB, Kachiguda' },
  { key: 'vijayawada', x: 52.5, y: 36.8, sub: 'On the Krishna' },
  { key: 'visakhapatnam', x: 82.7, y: 20.6, sub: 'On the Bay of Bengal coast' },
  { key: 'bengaluru', x: 16.6, y: 85.2, sub: 'Karnataka' },
  { key: 'tirupati', x: 38.1, y: 76.3, sub: 'Departs Hyderabad 9:10 PM' },
];

/* Safety section driver inset: shown only once a real, consented photo is supplied.
   photo = base name in public/assets/img (4:5, 480/800 widths, via npm run images). */
export const DRIVER = { photo: null, name: '', years: '' };

export const CONTACT = {
  phone: '80084 04886', tel: '+918008404886', phone2: '98667 56999', tel2: '+919866756999',
  email: 'mtpl2754@gmail.com',
  address: ['Near Addagutta Society, Kukatpally,', 'Medchal, Hyderabad, Telangana 500072'],
};
