# Meghana Travels: "One Road" homepage (Next.js + React)

A cinematic, scroll-driven homepage built as **one continuous bus journey**, from a Hyderabad terminal at dusk to Tirupati at sunrise.

- **Stack:** Next.js 16 (App Router) with React 19, exported as static HTML (`output: 'export'`). Every section is pre-rendered, so the page reads and works with JavaScript disabled.
- **Animation:** GSAP + ScrollTrigger + Lenis are code-split. They load after first paint, and never load when reduced motion is on.

The original plain HTML/CSS/JS build is archived in `static-version/`.

## Run it

```powershell
npm install
```

```powershell
npm run dev
```

Then open http://localhost:3000. Add `?debug` to expose `window.__journey` (road, keyframes, playhead, lenis) for tuning.

```powershell
npm run build
```

`npm run build` writes the static site to `out/`. Deploy that folder to any static host (Vercel, Render, Hostinger, S3/CloudFront, nginx).

```powershell
npm run images
```

`npm run images` runs `tools/optimize-images.py`: raw images in `assets/` become AVIF/WebP/JPEG in `public/assets/img/`. It needs Pillow and an ffmpeg build with libaom-av1.

## Deploy to Vercel

`vercel.json` is already set up: framework Next.js, `npm ci` + `npm run build`, plus cache and security headers. `package.json` pins Node 22 (`engines`). Because `next.config.mjs` uses `output: 'export'`, Vercel publishes the static HTML; there are no serverless functions. Python is not needed on Vercel; the optimised images are already in `public/assets/img`.

**Option A: from GitHub/GitLab/Bitbucket (recommended, auto-deploys on every push).**

1. Push this folder to a repository. `node_modules`, `.next`, `out` and `.vercel` are already in `.gitignore`. The raw `assets/*.png` (about 48 MB) aren't needed for the build, so you can leave them out of the repository.
2. In Vercel, choose **Add New → Project**, then import the repository. Leave the detected settings as they are and click **Deploy**.

**Option B: Vercel CLI (no Git needed).**

```powershell
npx vercel --prod
```

The first run asks you to log in and link or create a project.

**Custom domain:** add it under **Project Settings → Domains**. The site expects to be served from the root of its domain, not a subfolder.

**Preview toolbar note:** on *preview* deployments (not production), Vercel can inject its feedback toolbar script from `vercel.live`. React would see it as an unexpected element and throw hydration error #418, so the pre-paint script in `app/layout.jsx` removes it before React starts. This means the comment toolbar won't show on previews; delete that check if you want it.

## Deploy to Render (alternative)

`render.yaml` sets this up as a Render **Static Site**: build `npm ci && npm run build`, publish `./out`, Node 22.

1. Push the project to GitHub/GitLab.
2. In Render, choose **New → Blueprint**, then pick the repository (or **New → Static Site** with the same build command and publish directory).

Any static host also works the same way: Hostinger (`.htaccess` is included), Cloudflare Pages, GitHub Pages, S3. Upload or publish the `out` folder.

## Project map

| Path | What it is |
|---|---|
| `app/layout.jsx` | `<html>`, fonts (Fraunces + Manrope via `next/font`, self-hosted), pre-paint script (`js` / `rm` classes), LCP preload |
| `app/page.jsx` | Composes the page: sprites → header → rail → `<Journey/>` → 8 sections → footer → mobile bar |
| `app/styles/tokens.css` | **Design tokens**: colour, type scale, spacing, radii, shadows, motion, z-layers |
| `app/styles/base.css` | Reset, typography, layout, **Button**, focus ring, placeholders, cinema frame |
| `app/styles/components.css` | Styles for all reusable components |
| `app/styles/sections.css` | Road and bus layers, the 8 scenes, **Footer**, reduced-motion overrides |
| `components/sections/*` | `Hero`, `BookingSection`, `RoutesSection`, `ComfortSection`, `SafetySection`, `StoriesSection`, `ArrivalSection`, `FinalCTA` |
| `components/ui/*` | **BookingPanel** (tabs: search / manage / track), **SearchFields**, **Combobox**, **DatePicker**, **SplitFlap**, **SegmentedControl**, **Hotspot**, **DestinationMarker**, **Postcard**, **Gauge**, **TestimonialCarousel**, QuickRoutes, MotionToggle |
| `components/Header.jsx`, `JourneyRail.jsx`, `MobileBookingBar.jsx`, `Footer.jsx` | Global UI |
| `components/Journey.jsx` | The road + bus layer; starts the scroll system after first paint |
| `components/AppEffects.jsx` | Trip restore, plus one delegated handler for in-page links, Book Now, tab deep links and route chips |
| `components/Icons.jsx`, `BusSymbol.jsx`, `ScenePicture.jsx` | Icon sprite + `<Icon>`, bus artwork, `<picture>` helpers, `<Ph>` placeholder marker |
| `lib/config.js` | **All content and tunables**: cities, destinations, map markers, fleet hotspots, testimonials, contact, journey tuning |
| `lib/store.js` | Tiny external stores (`useSyncExternalStore`): `trip` (shared by every search form, persisted to sessionStorage) and `ui` (tab requests, active map destination, reduced motion) |
| `lib/scroll/road.js` | One road per breakpoint, built from the live layout and sampled into a lookup table |
| `lib/scroll/bus.js` | Bus sprite controller (pose, lights, brake flash, optional angle sprites) |
| `lib/scroll/journey.js` | Master timeline, dwell-zone remap, scene tweens, static reduced-motion fallback |
| `lib/scroll/nav.js` | `scrollToY`, `scrollToSection`, `focusBooking` |
| `public/assets/img/` | Optimised images served by the site |
| `assets/` | Raw source images (input to `npm run images`) |

### How React and the scroll system fit together

React renders all markup, and is the source of truth for content and interactive state (tabs, fields, fleet, carousel, postcard).

The scroll system in `lib/scroll` is plain JS, started once by `<Journey/>`. It only writes `transform`/`opacity` styles and a few SVG attributes on elements marked with `data-*` hooks (`data-hero-frame`, `data-map-bus`, `data-comfort-window`, …), and React never sets those properties. The two talk through the stores: the timeline sets `ui.mapActive` when the map bus dwells at a city, and the Reduce motion switch sets `ui.reduced`, which the journey listens to.

If you rename a `data-*` hook in a component, update the matching selector in `lib/scroll/road.js` or `journey.js`.

## How the scroll journey works

- **One road.** Waypoints follow side lanes beside the centred headings on desktop, and a serpentine on tablet (±30%) and mobile (±18%). They join into one Catmull-Rom → Bézier path behind all content. Frames, panels and text blocks are occluders: the road passes *under* them and the bus fades, like a tunnel.
- **One timeline.** A single GSAP timeline is scrubbed by one ScrollTrigger over the whole page. Its time unit is scroll pixels, with a label for each of the 8 stops. A proxy `t` is remapped to road length with **dwell zones** (`JOURNEY.dwellVh`) at each stop and ease-in-out between, so scrolling up reverses everything exactly.
- **Lights.** Headlights come on after the bay and dim at Tirupati. Cabin lights glow in the Comfort scene. The brake lights flash on each forward stop entry. A ±1px bob follows scroll velocity.
- **Pinning.** CSS `position: sticky` for Routes and Comfort (tablet and up).
- **Rebuilds.** The road and timeline rebuild on width/orientation change, on large height changes, and when the document height changes.
- **Reduced motion** (OS setting, or the remembered switch in the menu and footer): no Lenis, no scrub, no sticky scenes. The road is fully drawn and the bus is posed at the nearest on-screen stop.
- **Smoothness.** Lenis `lerp` 0.12 with scrub 0.5 (the brief suggested ≈0.8; two layers of smoothing felt rubbery). The optional gold "travelled" line (`JOURNEY.travelledLine`) is off by default because it repaints the whole page-tall road on every frame.

## Swapping in real assets and data

- **Brand colours:** `app/styles/tokens.css` uses values sampled from the logo: navy `#13264F`, red `#D13232`, gold `#F8A220`. The bus artwork in `components/BusSymbol.jsx` repeats the navy and red hex values; update those too. After any change, recheck contrast: white on red must stay ≥ 4.5:1, and gold stays decorative only.
- **Photos:** replace the file in `assets/` (same name), then run `npm run images`.
- **Routes and map:** edit `CITIES`, `DESTINATIONS`, `MARKERS` and `MAP_DRIVE` in `lib/config.js`. Marker `x`/`y` are percentages of the 1000×562 map: `x = (120 + (lon − 77.4) / 3.5 × 760) / 10`, `y = (520 − (lat − 13.2) / 4.6 × 460) / 5.62`. The `ROAD` path in `RoutesSection.jsx` must pass through the drive markers.
- **Fleet hotspots:** edit `FLEET` in `lib/config.js` (percentages of the 16:9 interior photo).
- **Booking engine:** the search forms validate and sync, then show a hand-off message. Wire the real engine in `onSubmit` in `components/ui/SearchFields.jsx` (marked "Integration point"). Manage Booking posts to `manage-bookings.html`; Track Bus goes to the live tracker.
- **Bus sprites (optional):** pass `{ sprites: { urls, img } }` to `BusController`. Use 16 angles at 22.5° steps for desktop (≤ 600 KB) and 8 for mobile (≤ 250 KB). The controller swaps frames at ±11.25° and clamps the remaining tilt to ±8°.

### Placeholders still to replace

Anything with a dashed amber underline (`<Ph>` / `.ph`) or a striped box (`.ph-slot`) is a placeholder. Hover it to see what is needed.

| Where | What is needed |
|---|---|
| Ratings and stats | Average rating, number of reviews, years in service, daily departures |
| Postcards | Fares, journey times and departures per day (all five cities have photos) |
| Safety section | Average driver experience; a real, consented driver portrait |
| Testimonials | Rating and month of travel for the four reviews; Rajesh's route |
| Ticket stub | HYD → TPT journey time and arrival time |
| CTA | WhatsApp number |
| Footer | Social profile links; official payment and security badges |

## Real content used (from meghanabus.in)

Next departure (Hyderabad → Tirupati at 9:10 PM), fleet (Volvo, Mercedes-Benz and Scania multi-axle; AC Sleeper and Sleeper/Seater), amenities, live tracking on almost all buses, round-the-clock support, the 15% online offer, contact details, and four real testimonials (excerpts of 160 characters or fewer).

## Route map

The map shows **Hyderabad, Vijayawada, Visakhapatnam, Bengaluru and Tirupati**. The map bus drives Visakhapatnam → Vijayawada → Hyderabad → Bengaluru → Tirupati. These cities were chosen by the client; the route list on meghanabus.in currently names a different set (Kurnool, Kadapa, Nellore, Ongole…), so confirm the services before launch. To change the map, edit `DESTINATIONS`, `MAP_DRIVE` and `MARKERS` in `lib/config.js` and the `ROAD` path in `RoutesSection.jsx`. Any number of stops works.

## Not yet measured

Lighthouse/Core Web Vitals, and a mid-range Android phone with 4× CPU throttling. Run both on the `npm run build` output before launch.
