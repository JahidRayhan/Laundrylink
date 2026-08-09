# LaundryLink Web Dashboard

React + TypeScript + Tailwind dashboard for **laundry shop owners**, **admins**,
and the **super admin** — per the SRS, customers use the Flutter mobile app
instead, so this dashboard doesn't include customer-facing screens.

## Tech Stack

- Vite + React + TypeScript
- Tailwind CSS (custom design tokens — see `tailwind.config.js`)
- Redux Toolkit (auth state, persisted to localStorage)
- React Router (role-scoped protected routes)
- Axios (JWT auto-attached via interceptor)

## Setup

```bash
npm install
cp .env.example .env
```

Edit `.env` if your backend isn't running on the default:
```
VITE_API_URL=http://localhost:5000/api
```

Run the backend first (see `laundrylink-backend/README.md`), then:

```bash
npm run dev
```

Opens at `http://localhost:5173` (or the next free port).

## What's built

| Role | Pages |
|---|---|
| Shop Owner | Overview (shop registration + status), Services (CRUD), Orders (status lifecycle) |
| Admin | Overview, Verification queue (shops + delivery partners + listing fee activation), Delivery Zones (pricing by difficulty tier) |
| Super Admin | Platform defaults (commission/listing fee/delivery pricing), Create Admin accounts |

## Design notes

- **Token system**: denim blue (`#2D5DA1`) as primary, marigold (`#E8A33D`) as
  accent, cool paper background — deliberately avoiding the generic
  cream+terracotta or near-black+neon defaults. Space Grotesk for headings,
  Inter for body, IBM Plex Mono for order IDs and money figures.
- **Signature element**: the order-status tracker (`StatusStepper.tsx`) renders
  the lifecycle as a clothesline with clip markers instead of a generic
  progress bar — the one place this dashboard spends its visual budget.
- Everything else (tables, forms, cards) stays deliberately plain — this is a
  tool people use daily, not a marketing page.

## How the pages map to the backend

- Shop registration (`ShopOverview.tsx`) → `POST /api/shops`, then polls
  `GET /api/shops/mine` for verification/listing status.
- Order status buttons only ever show actions the backend's
  `SHOP_ALLOWED_TRANSITIONS` map actually accepts — kept in sync manually
  between `ShopOrders.tsx` and `order.controller.ts`. If you add new statuses
  on the backend, update both.
- Admin's "Verified — awaiting listing fee" section filters shops client-side
  from `GET /api/shops` (the privileged/admin view returns all shops) since
  the prototype API doesn't have a dedicated filtered endpoint for that
  specific combination — noted as a known simplification.

## Known gaps

- No customer or delivery-partner web views (by design — those live in the
  Flutter app per the SRS's scope split).
- No file upload UI for shop verification docs or delivery partner NID/selfie
  images yet — the backend expects URL strings (e.g. from Cloudinary). Add an
  upload widget here once you wire up Cloudinary's client SDK.
- No pagination on lists (services, orders, zones) — fine at prototype data
  volumes, worth adding before any real traffic.
- Build was verified with `tsc -b && vite build` (clean, zero errors/warnings)
  and a live `vite dev` boot check, but not yet exercised against a running
  backend + real MongoDB data — do that next and report anything that looks
  off.
