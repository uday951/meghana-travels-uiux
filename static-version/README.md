> **Archived:** this is the original plain HTML/CSS/JS build, kept for comparison. The live project is the Next.js app at the repository root (see ../README.md). Run this copy with `python static-version/serve.py 5173`.

# Meghana Travels: "One Road" homepage

A cinematic, scroll-driven homepage. It is one continuous bus journey from a Hyderabad terminal at dusk to Tirupati at sunrise. The site is static HTML/CSS with small ES modules and no build step. Every piece of content is in `index.html`, so the page works without JavaScript. The animation layer (GSAP + ScrollTrigger + Lenis) loads only after first paint, and never loads when reduced motion is on.

## Run it

```powershell
python tools/serve.py 5173
```

Then open http://localhost:5173. Add `?debug` to expose `window.__journey` (road, keyframes, playhead) for tuning.

Any static server works. `tools/serve.py` just turns caching off so edited modules reload.

## Folder map

| Path | What it is |
|---|---|
| `index.html` | All 8 sections, header, journey rail, footer, mobile bar, icon sprite, bus artwork (`#bus-sym`) |
| `css/tokens.css` | **Design tokens**: colour, type scale, spacing, radii, shadows, motion, z-layers |
| `css/base.css` | Reset, typography, layout, **Button**, focus ring, placeholder styles, cinema frame |
| `css/components.css` | Header, Menu, Switch, **JourneyRail**, **BookingPanel** (tabs, fields, **Combobox**, **DatePicker**, split-flap clock), chips, trust strip, **SegmentedControl**, **Hotspot**, **DestinationMarker**, **Postcard**, **Gauge**, carousel controls, ticket and stamp, CTA booking bar, **MobileBookingBar**, sheet |
| `css/sections.css` | Road and bus layers, the 8 scenes, **Footer**, reduced-motion overrides |
| `js/config.js` | **Content and tunables**: cities, destinations, fleet hotspots, next departure, journey tuning |
| `js/components/*.js` | `booking-panel.js` (tabs, search, shared trip state, chips, flap clock), `combobox.js`, `datepicker.js`, `segmented-hotspots.js`, `routes-map.js`, `carousel.js`, `chrome.js` (header, menu, motion toggle, rail, mobile bar, gauges) |
| `js/scroll/road.js` | One road path per breakpoint, built from the live layout and sampled into a lookup table |
| `js/scroll/bus.js` | Bus sprite controller (pose, lights, brake flash, optional angle-sprite swapping) |
| `js/scroll/journey.js` | Master timeline, dwell-zone remap, scene tweens, static reduced-motion fallback |
| `tools/optimize-images.py` | Raw PNG → AVIF/WebP/JPEG at the sizes the page uses (+ logo cut-outs) |
| `assets/*.png` | Your raw images (kept untouched) |
| `assets/img/` | Optimised output used by the page |

## How the scroll system works

- **One road.** `road.js` measures the real layout and places waypoints in the side lanes beside the centred heading blocks (desktop), or as a serpentine (tablet ±30%, mobile ±18%). It then builds a single Catmull-Rom → Bézier path behind all content. Frames, panels and text blocks are "occluders": the road passes *under* them like a tunnel and the bus fades, so the road never runs through text.
- **One timeline.** `journey.js` builds one GSAP timeline whose time unit is scroll pixels. A single ScrollTrigger (`scrub: 0.8`) drives it over the whole page, with a label per stop (`terminal`, `booking`, `routes`, `comfort`, `safety`, `stories`, `arrival`, `book`).
- **Dwell zones.** A proxy `t` runs linearly. `evalK(t)` remaps it to road length with flat zones at each stop (default 45% of the viewport height, `JOURNEY.dwellVh`) and ease-in-out between stops. Scrolling up runs the same function backwards, so the journey reverses exactly.
- **Lights.** Headlights come on once the bus leaves the bay and dim at Tirupati. Cabin lights glow around the interior scene. The brake lights flash once on each forward stop entry. A ±1px suspension bob follows Lenis scroll velocity.
- **Smoothness:** Lenis (`JOURNEY.lerp`) already smooths the scroll, so the timeline scrub is a light `0.5` (the brief suggested ≈0.8; two layers of lag felt rubbery). The optional gold "travelled" line is off by default (`JOURNEY.travelledLine`), because updating it repaints the whole page-tall road SVG on every frame.
- **Pinning** uses CSS `position: sticky` (Routes and Comfort, tablet and up only). The hero is not pinned, because the booking panel docks over the frame.
- **Resize, fonts, images:** the road and timeline rebuild (debounced) on width or orientation change, on large height changes, and whenever the document height changes.
- **Reduced motion** (OS setting, or the remembered toggle in the header menu and footer): no Lenis, no scrub, no sticky scenes. The road is fully drawn and the bus is posed at the nearest on-screen stop.

## Swapping in real assets and data

### Brand colours

`css/tokens.css` already uses values **sampled from your logo**: navy `#13264F`, red `#D13232`, gold `#F8A220`. To use official brand values instead, edit `--brand-navy`, `--brand-red` and `--brand-gold` (plus the shades below each), then recheck contrast: white on red must stay ≥ 4.5:1, and gold stays decorative only. The bus artwork in `index.html` (`#bus-sym`) repeats the navy and red hex values; update those too.

### Photos

1. Drop the new PNG/JPG into `assets/` using the same file name (see the shot list below).
2. Run `python tools/optimize-images.py`. It needs Pillow plus ffmpeg with libaom-av1.
3. To change a portrait crop, edit the focal-x value in `SCENES` in that script.

### Placeholders still to replace

Anything with a **dashed amber underline** (`.ph`) or a **striped box** (`.ph-slot`) is a placeholder. Hover it to see what is needed.

| Where | What is needed |
|---|---|
| Trust strip, stories footer | Average rating, number of reviews, years in service, daily departures |
| Postcards (`js/config.js` → `DESTINATIONS`) | Fares from ₹, departures per day, journey times |
| Postcard photos | **Kurnool, Kadapa, Nellore, Ongole** (4:5, at least 1200×1500). Only Hyderabad and Tirupati photos exist so far. |
| Safety | Average driver experience; **real, consented driver portrait** (4:5) with first name and years of service |
| Testimonials | Star rating and month of travel for the 4 real reviews (the source site does not publish them); Rajesh's route |
| Ticket stub | Confirm the HYD → TPT journey time and arrival time (the 21:10 departure is real) |
| CTA | WhatsApp number |
| Footer | Social profile URLs; official UPI/Visa/Mastercard/RuPay/SSL badge files |

### Routes and the map

- City list (combobox): `CITIES` in `js/config.js`.
- Markers: the `<ul class="markers">` in `index.html`. `--x` and `--y` are percentages of the 1000×562 map, computed as `x = (120 + (lon − 77.4) / 3.5 × 760) / 10`% and `y = (520 − (lat − 13.2) / 4.6 × 460) / 5.62`%.
- The map bus drives `MAP_DRIVE` (Hyderabad → Kurnool → Kadapa → Tirupati). The `data-map-road` path must pass through those markers.
- Fleet hotspots: `FLEET` in `js/config.js` (x/y are percentages of the 16:9 interior photo).

### Bus sprites (optional upgrade)

The moving bus is currently one top-down vector (`#bus-sym`), coloured in the sampled livery. It rotates to the road tangent, so it needs no angle set. To use rendered sprites instead:

- **Desktop:** 16 angles at 22.5° steps, transparent WebP/AVIF, 480×480, ≤ 600 KB in total.
- **Mobile:** 8 angles, top-down three-quarter view, 240×240, ≤ 250 KB in total.
- Separate overlay layers for headlights, brake lights and interior lights.

Pass `{ sprites: { urls, img } }` to `new BusController(...)` in `journey.js`. The controller swaps frames at ±11.25° and clamps the residual tilt to ±8°.

### Image sequences (optional)

The window push-in (S4) and the cockpit reveal (S5) currently use transform/opacity zooms, wipes and cross-fades. To add canvas sequences: export 60–90 frames (≤ 2.5 MB each set, desktop only) and replace the `[data-comfort-window]` tweens in `timeline()` with a frame index driven by the same playhead.

### Booking engine

The search forms validate city and date, sync across the hero panel, final CTA bar and mobile sheet (sessionStorage), then show a hand-off message that links to meghanabus.in. Wire the real engine in the `submit` handler of `js/components/booking-panel.js` (marked "Integration point"). Manage Booking submits to `manage-bookings.html`. Track Bus submits to the live tracker at `mtpl.trackingo.in`.

### Production checklist

- Self-host GSAP 3.12.5, ScrollTrigger and Lenis 1.1.13 (currently loaded from cdnjs/unpkg in `js/main.js`). Self-host Fraunces and Manrope as subset WOFF2 files and preload the display font.
- Optionally minify CSS and JS.

## Real content used (from meghanabus.in)

- **Network:** Hyderabad hub; Kurnool, Kadapa, Tirupati, Nellore, Ongole and 15 smaller stops.
- **Next departure:** Hyderabad → Tirupati at 9:10 PM.
- **Fleet:** Volvo, Mercedes-Benz and Scania multi-axle coaches; AC Sleeper and AC Sleeper/Seater layouts.
- **Amenities:** charging point, pillow, towel, water bottle, Wi-Fi, central TV, ladies seats, emergency exit, fire extinguisher, hammer, CCTV on select buses.
- **Live tracking** on almost all buses, starting 1 hour before boarding.
- **Round-the-clock** support.
- **Offer:** 15% off online bookings, no coupon code needed.
- **Contact:** helpline 80084 04886 / 98667 56999, head-office address, email.
- **Testimonials:** four real reviews, quoted as excerpts of 160 characters or fewer.

## Notes and deviations from the brief

- **Real network on the map.** The map shows the real network (no Vijayawada, Visakhapatnam, Bengaluru or Chennai routes are listed on meghanabus.in). The generated `dest-vijayawada`, `dest-vizag`, `dest-bengaluru` and `dest-chennai` images are optimised but unused.
- **Fleet selector.** The third option is "Multi-Axle Seater" (Volvo, Mercedes-Benz, Scania), matching the real fleet.
- **MotionPathPlugin is not used.** The road is sampled analytically into a lookup table, which is cheaper per frame. The map-scale bus is a second `<use>` of the same bus artwork inside the tilted map plane; only one is visible at a time.
- **Not yet measured:** Lighthouse/Core Web Vitals, and a mid-range Android test with 4× CPU throttling. Run these before launch.
