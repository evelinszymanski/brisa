# Brisa: how are Florianópolis' beaches today?

#### Video Demo: https://youtu.be/j4bDAfvMT7g

#### Description:

Brisa is a trilingual (Portuguese, English, Spanish) web app that answers one question for anyone heading to the beach in Florianópolis, Brazil: _what are the conditions right now?_ Until now, answering it meant piecing together the state environmental agency's bathing-water portal (IMA-SC), a weather forecast and a sea forecast, each with its own format and vocabulary. Brisa gathers all of it per beach and per lagoon, explains it in plain language, and shows the source and date of every number.

The home page opens with a short summary, "Today in Floripa": the day's highest UV index, how many sampling points currently have water suitable for swimming, recent rain, and air and sea temperature. Below it, beaches are grouped by region of the island (north, east, south, bay), each with a badge such as "10 of 12 suitable", and the two lagoons (Conceição and Peri) get their own section. A list page for beaches and another for lagoons let you filter by "Favorites" (saved only in your browser) and "Swimming", and sort by name, water quality, smallest waves, least wind or warmest water. Each place has a detail page with the water-quality history per sampling point, a map of those points, wave height and wind, and UV hour by hour. A separate island map lists every place, with an equivalent text list.

## Design principles

**Show data and explain it; never recommend.** The site gives no scores and does not say where to go. The "Swimming" filter prints its exact criterion on screen (at least one suitable point, according to IMA-SC). Every explanatory text cites a source, and a unit test fails if a text is published without a verified one. All thresholds live in `lib/domain/thresholds.ts`, each with its source; a value that could not be verified is marked _provisional_ and the interface shows only the raw number instead of an interpretation (this is the case for the heavy-rain limit).

**Water quality is per sampling point, not per beach.** IMA-SC classifies each collection point as suitable ("própria") or unsuitable ("imprópria") under CONAMA Resolution 274/2000: at least 4 of the last 5 samples below 800 E. coli per 100 mL, and the latest below 2,000. A beach can have several points with different results, so the interface says "3 of 5 points suitable" instead of collapsing it into one verdict. Points are tied to places by code, never by name, because IMA's labels are inconsistent (a point called "Armação" is in Lagoa do Peri). Because "própria" alone is jargon, the site always says it is for swimming ("própria para banho").

**Lagoons are separate.** Quality varies sharply from point to point in a lagoon, and open-sea waves and offshore/onshore wind labels do not apply there.

**No backend of my own, and resilient to failures.** Next.js `"use cache"` keeps IMA data for 6 hours and weather data for 30 minutes, so the agency's server receives few requests. If a source fails the page says "unavailable" instead of inventing a number, and `/api/health` reports the status of the sources.

**Accessibility.** Status is never conveyed by color alone (icon plus text), the map has a list equivalent, and the hero video is decorative, pausable, and respects `prefers-reduced-motion` and data-saver. Every page is checked with axe on desktop and mobile.

## Files

- `app/[locale]/page.tsx`: the home page. `layout.tsx` holds the header, footer and fonts. `praias/` and `lagoas/` hold the lists and the `[slug]` detail pages; `mapa/` the island map; `como-ler-os-dados/` every explanation with its sources (generated from the message files); `sobre/`, `error.tsx` and `not-found.tsx` complete the routes. `app/icon.svg`, `favicon.ico` and `apple-icon.png` are the logo icons.
- `app/api/health/route.ts`, `sitemap.ts`, `robots.ts`: source health check, sitemap with hreflang alternates, robots.
- `lib/sources/ima.ts` and `meteo.ts`: pure adapters that fetch IMA-SC and Open-Meteo and validate the responses with Zod, so a changed format fails loudly.
- `lib/data/`: cached loaders (`sources.ts`) and `places-data.ts`, which assembles everything a page needs in one pass.
- `lib/domain/`: pure, tested rules: water summary and the "4 of 5" criterion, stale-analysis flag, wind (Beaufort scale and offshore/onshore from the beach's orientation), sea state, UV bands, rain, heat index, and list filtering and sorting (`list.ts`), and the numbers behind the home summaries (`home.ts`).
- `lib/places.ts` is the schema of `data/places.json` (40 places: 38 beaches and 2 lagoons, each linked to its IMA points by code). `lib/references.ts` lists the cited sources, `lib/geo.ts` handles coastline orientation and distances, and `lib/favorites.ts` stores favorites in the browser.
- `components/`: grouped by what they show. `home/` has the three home sections (`TodaySummary`, `RegionCards`, `LagoonList`); `conditions/` the blocks of a place page (sun, waves, wind, tiles, hourly strip); `points/` the per-point water block (verdict, counts, map panel, list, detail); `WaterBadge` is the one place that turns a water summary into a badge and its label. Also `PlaceCard`, `PlaceExplorer` (filters and sorting), `PlacesMap` (MapLibre island map with no third-party tiles), `MobileMenu`, `SeaHero` and a few smaller pieces.
- `messages/`: `pt.json`, `en.json`, `es.json` and `glossary.md` (terminology and Spanish style guide). `i18n/` has the translated routes (`/en/beaches/…`, `/es/playas/…`), and `proxy.ts` picks the language from the browser.
- `scripts/`: curation and monitoring: download the IMA inventory, group points into places, compute each beach's orientation from OpenStreetMap, validate the data, and check that the real sources still have the expected format (run daily by a GitHub workflow in `.github/workflows/`, next to the CI that runs lint, types, tests, a build and Lighthouse).
- `tests/`: Vitest unit tests (using real source responses as fixtures) and Playwright end-to-end plus axe accessibility tests. `docs/FONTES.md` records each source with the passage I verified.

## Design decisions I debated

- **Wind terminology.** "Terral" and "maral" (offshore/onshore) appear only as a geometric definition (the angle between the wind and the sea-facing direction of the beach), because no accessible technical source supported claims about their effect on the sea.
- **Rain.** No source I read gives a 24-hour rule, so the site shows the model's value and cites IMA and SEMIL-SP instead of inventing a deadline.
- **Activity filters.** I first planned filters for family, surf, kite and SUP, but those would need curated, sourced data I could not verify, so I removed them (and the code behind them) rather than ship guesses. Only filters computable from real data remain.
- **Region cards.** My first version repeated every count under a badge. Now there is only the badge ("10 of 12 suitable") and a "no recent sampling" note when relevant; "for swimming" is explained once, under the section title.
- **A lean footer.** Every page already cites its sources, so the footer keeps only the independence notice, the emergency number (193) and the attribution that Open-Meteo's license requires.

## Running it

Requires Node 24 and pnpm.

```bash
pnpm install
pnpm dev          # http://localhost:3000 (redirects to /pt, /en or /es)
pnpm test         # unit tests
pnpm test:e2e     # end-to-end and accessibility
pnpm build && pnpm start
```

## Limits and attribution

Water status holds for the point and day of collection (weekly in the summer season, monthly otherwise) and can change between samples. Weather and sea data come from a model, not from measurements at the beach, and the sea data is open-sea, so it does not measure surf. Open-Meteo's free tier is non-commercial, so the site has no ads or subscriptions.

Sources: IMA-SC (water quality) · [Weather data by Open-Meteo.com](https://open-meteo.com/) (CC BY 4.0) · © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors (ODbL). The hero video is illustrative (Mixkit, free license) and does not show Florianópolis. This is an independent project, not affiliated with IMA-SC, the City of Florianópolis or the fire department. **Emergency at sea: 193.**
