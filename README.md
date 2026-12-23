# DRESLA

Style, considered.

An editorial styling studio built with Next.js App Router, React, strict TypeScript, Tailwind, GSAP and Motion. Runs locally without API keys.

## Run

Use Node 22.23 or compatible and npm. Run `npm ci`, then `npm run dev`. Open http://localhost:3000. For production run `npm run build` then `npm start`. Webpack outputs to dist.

## Explore

- Open /men or /women. Filter the collection, lock garments by name, and browse the remaining combinations. Unlock or reset to recover from empty matches. The URL stores filters, locks and selected look.
- Swipe the image or use arrow keys with the viewer focused. Multi-view images change angle. Single-view images change looks. The bottom arrows always browse outfits.
- /stylist remembers answers in the browser. Collection, weather and budget are exact constraints. Occasion, style, colour, fit and additional preferences contribute descending weights. Studio filters are all exact. The stylist opens a selected look without imposing soft preferences.
- /saved and recent history are browser-local. Share links point to /outfit/[slug]. There is no authentication or remote sync.

## Data and assets

app/catalog.ts maps the 62 records to media and shared piece names scoped by collection. app/engine.ts handles scoring, filtering and search. For a cloud migration, replace local catalog reads and the useLocal persistence hook with authenticated repository calls. Keep stable ids and migrate garment names to foreign keys before renaming.

All photos are original AI-generated editorial concepts converted to WebP. No real product inventory or model endorsement is implied. Fabric, price tier and weather tags are styling assumptions. Review these before commercial use. app/backgrounds.json contains sampled backdrop colours by public path.

| Public files | Identity and mapping | Resolution | Status |
|---|---|---|---|
| hero.webp | Campaign pair | 1254 × 1254 | Homepage |
| men0–2.webp | men-0 suede model | 512 × 1024 each | Front, side, back |
| women0–2.webp | women-0 ivory model | 512 × 1024 each | Front, side, back |
| 0–29.webp | men-1 through men-30 in order | 280 × 561 | Front previews |
| 30–59.webp | women-1 through women-30 in order | 280 × 561 | Front previews |

Each numbered preview identifies a separate shoot by look id. Replace previews with full-resolution head-to-shoe portraits (target 1200 × 2400 or above) before large-format deployment. For each add matching side and rear photographs in media.views in that order. Optional media.frames accepts ordered rotation frames and media.video accepts a stationary-camera turntable. No sequences or videos shipped. Keep identical model, clothes, framing and lighting. Review hands, garment fidelity, floor shadows and backdrop edges. No simulated rotation.

## Verification

Run `npm test` for catalog references, matching, locks and search. Run `npx tsc --noEmit` for type checking. For browser checks install Chromium with `npx playwright install chromium`, run the built server with `npm start -- -p 3217` and run `node check.cjs` in another terminal. This writes viewport screenshots under /tmp and reports overflow. The navigation timing printed by the script is local browser timing only.

No formal WCAG audit, Lighthouse scores, real-device testing or production field metrics are included. The generated backgrounds vary slightly. The catalog is finite, so some combinations have no alternatives.
