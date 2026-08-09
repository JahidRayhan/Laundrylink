# LaundryLink Backend API

Node.js + Express + TypeScript + MongoDB REST API for LaundryLink — a
Pathao/DoorDash-style laundry marketplace connecting customers, independent
laundry shops, and delivery partners.

This implements the SRS + Money-Layer Addendum: JWT auth with role-based
access control, shop onboarding (verification + listing fee gate), zone-based
delivery pricing, and a simulated settlement ledger (listing fee + commission
model, no real payment gateway).

## Tech Stack

- Node.js + Express + TypeScript
- MongoDB Atlas (via Mongoose)
- JWT authentication, bcrypt password hashing
- Zod available for request validation (not yet wired into every route — see
  "Known gaps" below)

## Project Structure

```
src/
  config/          constants (roles, statuses, enums) + DB connection
  models/          Mongoose schemas (10 collections)
  middleware/       auth (JWT + RBAC), central error handler
  controllers/      route handlers, grouped by module
  routes/           Express routers, mounted under /api
  services/         shared business logic (ledger settlement math)
  utils/            catchAsync wrapper, ApiError, JWT helpers, seed script
  app.ts            Express app assembly
  server.ts         entrypoint — loads env, connects DB, starts listening
```

## Setup

### 1. Prerequisites
- Node.js 18+ 
- A free MongoDB Atlas cluster (https://www.mongodb.com/cloud/atlas) — the
  SRS assumes free-tier hosting throughout.

### 2. Install
```bash
npm install
```

### 3. Configure environment
```bash
cp .env.example .env
```
Edit `.env`:
- `MONGO_URI` — your Atlas connection string (create a free M0 cluster, add
  a database user, whitelist your IP or `0.0.0.0/0` for development)
- `JWT_SECRET` — any long random string
- `SUPER_ADMIN_EMAIL` / `SUPER_ADMIN_PASSWORD` — credentials for the seeded
  Super Admin account

### 4. Seed initial data
```bash
npm run seed
```
This creates:
- A Super Admin account (from your `.env` credentials)
- Default platform config (commission rate, listing fee defaults)
- Three sample delivery zones (Easy/Medium/Hard tiers)

### 5. Run
```bash
npm run dev
```
API available at `http://localhost:5000`. Health check: `GET /health`.

### 6. Build for production
```bash
npm run build
npm start
```

## API Overview

All routes are prefixed with `/api`. Auth via `Authorization: Bearer <token>`.

| Module | Base path | Notes |
|---|---|---|
| Auth | `/api/auth` | register, login, logout, me |
| Shops | `/api/shops` | public browsing; shop owner registration/management |
| Services | `/api/services` | shop's service catalog (wash/iron/dry clean/etc.) |
| Orders | `/api/orders` | placement, status transitions, completion (triggers commission + ledger) |
| Delivery Partners | `/api/delivery-partners` | registration, availability, job accept/pickup/deliver, GPS |
| Zones | `/api/zones` | Admin-managed delivery pricing by difficulty tier |
| Admin | `/api/admin` | verification, listing activation, suspensions, settlement views |
| Super Admin | `/api/superadmin` | admin creation, platform config, commission overrides |
| Reviews | `/api/reviews` | post-completion ratings |
| Notifications | `/api/notifications` | in-app notification list |

### Typical demo flow
1. `POST /api/auth/register` (role: `shop_owner`) → `POST /api/shops` to register a shop
2. Log in as Super Admin (seeded) → promote yourself or seed an Admin via `POST /api/superadmin/admins`
3. As Admin: `PUT /api/admin/shops/:id/verify` → `PUT /api/admin/shops/:id/activate-listing`
4. Shop owner: `POST /api/services` to add services
5. Register a customer → `POST /api/orders` to place an order (delivery price auto-calculated from the shop's zone)
6. Register + verify a delivery partner → `GET /api/delivery-partners/available` → accept → pickup → deliver
7. `PUT /api/orders/:id/complete` → commission + ledger entries generated automatically
8. Admin: `GET /api/admin/ledger/shop/:shopId` to see what the shop owes the platform

## Design decisions worth knowing about

- **Money flow**: shop collects COD cash directly from the customer, then
  owes the platform commission (tracked as a ledger debit). The platform
  separately owes the delivery partner their payout. Settlement is simulated
  — Admin manually marks balances as settled via `POST /api/admin/ledger/settle`.
  See the SRS Addendum for the reasoning.
- **Verification vs. Listing**: these are deliberately separate gates on a
  shop. `verificationStatus` = identity/legitimacy check. `listingStatus` =
  commercial activation (fee paid). Both must be true for a shop to receive
  orders.
- **Delivery assignment**: pull-based for the prototype — verified partners
  browse unassigned deliveries and accept them (`GET /api/delivery-partners/available`).
  No automatic dispatch engine. BR-6 (one active delivery at a time) is
  enforced in `acceptDelivery`.
- **Snapshotting**: `Order.partnerPayout` and `Order.commissionAmount` are
  captured at order-time / completion-time respectively, so later changes to
  zone pricing or a shop's commission rate never retroactively affect past
  orders.

## Known gaps / next steps

- Request body validation is manual (`if (!field) throw...`) rather than
  using Zod schemas — fine for a prototype, but worth formalizing before
  connecting a real frontend so error messages are consistent.
- No automated test suite yet. The sandbox this was built in couldn't reach
  MongoDB's binary download servers to run an in-memory DB smoke test, so
  verification here was: strict TypeScript compile (`tsc --noEmit`), full
  build to JS, and confirming the Express app loads with all routers wired.
  Recommend running through the demo flow above against a real Atlas cluster
  once you have `.env` configured, and reporting back anything that breaks.
- No automated reassignment if a delivery partner rejects/times out on a job
  — matches the SRS's stated prototype limitation, but flagging it since it's
  a real gap for a "day in the life" demo.
- File uploads (shop docs, NID/selfie images) currently expect a URL string
  in the request body (e.g. already uploaded to Cloudinary from the
  frontend). No server-side upload handling yet — that would live in the
  React dashboard / Flutter app using Cloudinary's client SDK, per the SRS's
  free-tier service choices.
