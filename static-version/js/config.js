/* =========================================================================
   Site content + tunables. Everything marked `ph: true` (or wrapped in
   PH(...)) is a PLACEHOLDER: replace it with confirmed operator data.
   Facts without a placeholder mark come from meghanabus.in (Nov 2026).
   ========================================================================= */

export const PH = (text, note = 'Placeholder: replace with confirmed data') => ({ ph: true, text, note });

/* Cities served (from the route list on meghanabus.in) */
export const CITIES = [
  ['Hyderabad', 'Telangana'], ['Tirupati', 'Andhra Pradesh'], ['Kurnool', 'Andhra Pradesh'],
  ['Kadapa', 'Andhra Pradesh'], ['Nellore', 'Andhra Pradesh'], ['Ongole', 'Andhra Pradesh'],
  ['Kavali', 'Andhra Pradesh'], ['Buchireddypalem', 'Andhra Pradesh'], ['Ulavapadu', 'Andhra Pradesh'],
  ['Singarayakonda', 'Andhra Pradesh'], ['Tanguturu', 'Andhra Pradesh'], ['Addanki', 'Andhra Pradesh'],
  ['Nandyala', 'Andhra Pradesh'], ['Allagadda', 'Andhra Pradesh'], ['Mydukuru', 'Andhra Pradesh'],
  ['Rajampet', 'Andhra Pradesh'], ['Railway Koduru', 'Andhra Pradesh'], ['Vontimitta', 'Andhra Pradesh'],
  ['Nandaluru', 'Andhra Pradesh'], ['Pullampet', 'Andhra Pradesh'], ['Khajipeta', 'Andhra Pradesh'],
];

/* Split-flap "next departure" (real: Hyderabad → Tirupati, D: 09:10 PM) */
export const NEXT_DEPARTURE = { route: 'HYD → TPT', time: '21:10' };

/* Destination postcards. `photo` = base name in assets/img (4:5, 480/800 widths) or null for a labelled slot. */
export const DESTINATIONS = {
  hyderabad: { city: 'Hyderabad', photo: 'dest-hyderabad', alt: 'The Charminar in Hyderabad glowing at golden hour.',
    time: 'Origin', fare: PH('₹ —'), deps: PH('— / day') },
  kurnool: { city: 'Kurnool', photo: null, slot: 'Kurnool photo needed (4:5, e.g. Konda Reddy Fort)',
    time: PH('~4h'), fare: PH('₹ —'), deps: PH('— / day') },
  kadapa: { city: 'Kadapa', photo: null, slot: 'Kadapa photo needed (4:5)',
    time: PH('~7h'), fare: PH('₹ —'), deps: PH('— / day') },
  tirupati: { city: 'Tirupati', photo: 'dest-tirupati', alt: 'Tirupati at sunrise beneath the Tirumala hills.',
    time: PH('10h 30m'), fare: PH('₹ —'), deps: { text: 'From 9:10 PM' } },
  nellore: { city: 'Nellore', photo: null, slot: 'Nellore photo needed (4:5)',
    time: PH('~8h'), fare: PH('₹ —'), deps: PH('— / day') },
  ongole: { city: 'Ongole', photo: null, slot: 'Ongole photo needed (4:5)',
    time: PH('~6h'), fare: PH('₹ —'), deps: PH('— / day') },
};
/* Order the map bus drives (the HYD → TPT corridor). Must match markers in index.html. */
export const MAP_DRIVE = ['hyderabad', 'kurnool', 'kadapa', 'tirupati'];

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
  dwellVh: 0.45,          // dwell zone length, as a fraction of the viewport height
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
