# M.A.K Beauty Care — Web App

The **Launch Core** implementation of M.A.K’s direct-to-consumer beauty store: a reference-led storefront for body care, skin care and fragrance, plus the owner’s storefront control room.

> **Current state:** working, locally verified review build. The storefront and owner dashboard are backed by a real Postgres database, Prisma and server-side business rules. Clerk, Neon, Vercel Blob and Resend are integrated in code; production credentials and the sending domain have not yet been supplied, so the local review build runs in a clearly labelled demo-session mode.

![M.A.K storefront](docs/screenshots/01-home-desktop.png)

## What is implemented

### Storefront
- Reference-led, mobile-first design: temporary M.A.K wordmark, deep purple/lilac palette, editorial serif display type, product photography, and a light theme.
- Home, Shop all, category pages (Body Care / Skin Care / Fragrances), product detail, About, Contact, FAQ, policy drafts (shipping & returns, privacy, terms), cart, checkout, private order status page, sign-in/up, account and order history.
- Products with up to **two option types** (for example Size + Scent), generated variants, per-variant price/stock/SKU/optional image, compare-at prices, featured flags, optional beauty fields (benefits, ingredients, how to use, skin type, scent notes), and multiple images.
- Browser-persisted bag, stock-aware quantity controls, variant availability and low-stock messaging.
- Checkout is an **order request**, not an online payment. Server-side validation re-prices every line from the database, checks stock and active delivery zones, and calculates the delivery fee / free-delivery threshold.
- Private order pages via an unguessable token: status timeline, items, totals, delivery details, MTN MoMo / Airtel Money instructions, and a form to submit a transaction reference plus an optional receipt.
- Optional shopper accounts via Clerk (guest checkout remains available). Account order history is matched by the verified contact email on the order.
- SEO foundations: metadata, canonical URLs, product JSON-LD, sitemap, robots rules, noindex on private routes.

### Owner dashboard (`/admin`)
- **Owner cockpit:** action queue (orders to confirm, payments to verify, paid to pack, packed to ship), sales snapshot (today / 7 days / 30 days), top products, low-stock variants, customer count.
- **Products:** search/filter, image upload and reorder, alt text, option builder, variant pricing/stock, draft/published/archived states, featured flag, delete-free archiving.
- **Orders:** status/search filters, detail view with customer and delivery info, payment reference + private receipt viewing, status transitions, timeline, cancel/refund notes.
- **Customers:** searchable profile list, read-only profile with order history, total paid spend, contact details, consent timestamp and identity-link state.
- **Settings:** support email/phone, owner alert email, free-delivery threshold, MTN/Airtel instructions, delivery zone CRUD (active/inactive, flat fee, sort order).
- The owner role is enforced **server-side** on every admin page, action, upload and receipt request. It is not just hidden navigation.

### Business rules implemented
- Stock is **not** reserved or reduced when an order is submitted or confirmed.
- Stock decreases once when M.A.K marks an order **Paid**, inside a transaction.
- If there is not enough stock at Paid, the transaction rolls back and the owner sees an actionable error.
- Cancelling restores any stock that was deducted. Refunds are tracked offline with a required note and do not automatically restock.
- Order numbers and customer-facing status tokens are random; request keys make checkout retries idempotent.
- Payment references are rejected if already attached to another order. Receipt files are private and admin-only.
- Emails are best-effort: a missing provider or failed send never rolls back an order change.

## Screenshots

The `docs/screenshots/` folder contains full-resolution captures from the production build:

- `01-home-desktop.png`, `02-shop-desktop.png`, `03-product-desktop.png`
- `04-admin-dashboard.png`, `05-admin-orders.png`, `06-admin-order.png`
- `07-order-delivered.png` (customer status page)
- `08-admin-products.png`, `09-admin-product-editor.png`, `10-admin-settings.png`
- `11-home-mobile.png`, `12-admin-mobile.png`

Source placeholder-photo credits are in [docs/PHOTO-CREDITS.md](docs/PHOTO-CREDITS.md).

## Stack

| Layer | Choice |
| --- | --- |
| App | Next.js 16.5.3 App Router, React 19.3.1, TypeScript, Tailwind CSS 4 |
| Database | Neon Postgres in production; Prisma Postgres for local development |
| ORM | Prisma 7.10.1 (`prisma-client` generator, driver adapters) |
| Auth | Clerk (`@clerk/nextjs` 7.15.3) |
| Hosting | Vercel |
| Files | Vercel Blob (public catalog store + private receipt store; local fallback in demo mode only) |
| Email | Resend |

> Next.js, Prisma and Clerk versions were checked against the npm registry and official docs during implementation. Prisma 8 is currently an RC; this project stays on the stable 7.10.1 line.

## Local review — quick start

Prerequisite: Node.js 20.9+ (built and verified on Node 26.15) and npm.

```powershell
npm install
npm run db:start      # starts local Prisma Postgres; prints DATABASE_URL + SHADOW_DATABASE_URL
# copy .env.example to .env and make sure those two URLs are in .env
npm run db:deploy     # applies prisma/migrations
npm run db:seed       # seeds 24 products / 56 variants / 3 zones / settings
npm run dev           # http://localhost:3000
```

`npm install` generates the Prisma client through the `postinstall` script. If your environment disables install scripts, run `npm run db:generate` before starting the app.

The local `.env` used for this build has `MAK_DEMO_MODE="true"`. Open `/sign-in` and choose:

- **Continue as shopper** — demo shopper account and order history.
- **Continue as owner** — opens `/admin` with a clearly marked local owner session.

Demo sessions are **local-only** and must never be enabled in production: they bypass Clerk. Set `MAK_DEMO_MODE="false"` and configure Clerk before any deployment.

To reset a local database from scratch, run `npx prisma migrate reset` and then `npm run db:seed`.

## Configuration — production integrations

Copy `.env.example` to `.env` locally, or add the variables in Vercel. Do not commit `.env` or paste secrets into chat or source.

### Clerk (existing M.A.K application)
The code is already wired for the Clerk application selected in the Dashboard. **Do not run `clerk init` or create a new Clerk application.**

1. Ensure the selected application is claimed and add `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` from its Dashboard.
2. Set `MAK_DEMO_MODE="false"`.
3. Set `MAK_OWNER_EMAIL` to the owner’s Google-account email (required). Optionally also set `MAK_OWNER_CLERK_USER_ID` for a stricter allowlist. The owner Clerk user must also have a linked Google external account; dashboard access is denied otherwise.
4. In Clerk, enable the agreed shopper methods: email/password, Google, and phone. Phone authentication requires Clerk’s paid plan in production and Uganda must be explicitly enabled in the SMS allowlist.
5. Set sign-in/sign-up URLs to `/sign-in` and `/sign-up` and fallback after sign-in to `/account`. The owner can then click **Owner** in the header or open `/admin`.

`src/proxy.ts` runs Clerk middleware only when Clerk is configured and demo mode is off. `src/lib/auth.ts` enforces the owner identity; server actions call `requireAdmin()` themselves.

### Neon
Set `DATABASE_URL` (pooled) and `DIRECT_URL` (direct) from Neon. Prisma CLI uses `DIRECT_URL` when present; the runtime switches to the Neon driver adapter for `neon.tech` hosts. Run `npm run db:deploy` then `npm run db:seed` against the new database.

### Vercel Blob
Create a public store for catalog images and a private store for payment receipts and set `BLOB_READ_WRITE_TOKEN` (or use Vercel OIDC with `BLOB_STORE_ID`). The admin upload route stores product images publicly; receipts are stored with `access: "private"` and only served through `/api/receipts/[orderId]` for the owner.

In local demo mode without a Blob token, product images go to `public/uploads/products` and receipts to `.data/receipts`; both are gitignored and local-only.

### Resend
Set `RESEND_API_KEY` and `RESEND_FROM_EMAIL`, verify the M.A.K sending domain in Resend and publish SPF/DKIM/DMARC. Without a key, customer and owner emails are skipped and logged; order flows still work. Emails are not retried or queued.

### Vercel deployment checklist
- Import the repo and set all environment variables for Production and Preview.
- Build command: `npm run build` (the `prebuild` script runs `prisma generate`).
- Run `npm run db:deploy` against Neon from CI or locally before the first deployment.
- Required for the site to serve data: `DATABASE_URL` (pooled). `DIRECT_URL` (unpooled) is used by `npm run db:deploy`; `DATABASE_URL_UNPOOLED`, `POSTGRES_URL_NON_POOLING`, `POSTGRES_URL` and `POSTGRES_PRISMA_URL` are also recognised fallbacks for common Neon/Vercel integrations.
- After pointing at a fresh Neon database, run `npm run db:deploy` and `npm run db:seed` once. Without those steps the schema and starter catalog do not exist.
- Ensure `MAK_DEMO_MODE` is unset/false in every hosted environment.
- Verify the production domain in Resend and set `NEXT_PUBLIC_APP_URL` to the real https URL.
- Confirm the Clerk owner allowlist and the production SMS allowlist.

The production build does not query the database. Prisma is created lazily on the first runtime query and `/sitemap.xml` renders on demand, so a missing or unreachable database no longer breaks the Vercel build; it will instead surface as a runtime error until `DATABASE_URL` is correctly set.

## Tests and verification

```powershell
npm run typecheck
npm run lint
npm run test            # pure domain tests; no database needed
npm run test:integration  # runs the real order functions against the seeded local database
npm run build
```

Verified during this build:
- `tsc --noEmit`, ESLint and production `next build` pass.
- 4 pure domain tests: delivery-threshold boundary, totals, order state machine, variant-structure validation, checkout/payment validation.
- 5 database integration tests: idempotent request keys, stock only at Paid and only once, cancellation restores stock, Paid without reference rejected, stock-shortage rollback, duplicate payment reference rejected.
- Headless-browser journey: selected `200 ml / Vanilla Amber` × 2, added to bag, checked out as a guest with email `shopper@makbeauty.example`, confirmed as owner, submitted reference + receipt, owner read the private receipt, marked Paid → Processing → Shipped → Delivered, and the demo shopper saw the delivered order in account history. Cart/stock totals were checked against Postgres; stock moved from 5 to 3 only at Paid.
- Admin browser QA: created and published a new product with uploaded image and Size variants, verified it on the storefront, confirmed option-structure locking for a product with orders, saved settings, added/deleted a zone, and checked mobile admin with no horizontal overflow.

The local database used during verification contains the seeded catalog plus one admin-created QA product (`Calm Bloom Body Mist`) and one delivered QA order (`MAK-261219-D84947`). The seed script itself produces only the catalog, settings and zones.

## Deliberately deferred from the Launch Core

These were agreed as later increments and are **not** in this build: customer reviews/ratings and review request emails, wishlist, dark mode, promo codes, structured homepage content editor, staff roles, admin-created orders, on-site product search, customer notes/tags/enforced flagging/anonymisation tools, marketing campaign sending (email consent is captured), CSV import/export, multi-currency, bundles/gift cards, saved addresses, native mobile app/PWA push, analytics/pixels, Sentry or other monitoring vendors.

## Known limitations / before public launch

- **Credentials:** Clerk keys, the owner Google email, Neon URLs, a Vercel Blob token, Resend key and sending domain are still needed. Real Clerk production phone auth has not been exercised with keys; it is wired to the standard Clerk components and requires the paid plan + SMS allowlist.
- **Content:** the brand story, FAQ, policy pages, contact details, product descriptions/ingredients, support phone and payment instructions are sample review content. M.A.K must approve final copy and policies. The included stock photographs are placeholders (see credits).
- **Payments:** manual verification is a human control. Receipts are private but not virus-scanned; references can be re-used with different receipts, so check the provider statement. No automated MoMo/Airtel API, refund API or chargeback flow exists.
- **Uploads:** validation permits images up to 8 MB; server-side uploads may be constrained by the hosting platform’s request-body limit. If large uploads become common, switch to Vercel Blob client uploads.
- **Email:** sends are best-effort, not queued/retried. Without a verified domain, Resend test mode cannot deliver to real customers.
- **Legacy app:** the previous Expo/Convex prototype in `../mak-app` is untouched and still exists. It should be retired after M.A.K validates this web replacement; no data migration was required because that app was demo-only.
- **Privacy:** account deletion/anonymisation tooling is deferred. Do not collect real customer data at public scale until retention/deletion processes and final policies are in place.

## Project layout

```
prisma/              schema, initial migration, catalog data, seed
src/app/
  (storefront)/      public store and account pages
  admin/             owner dashboard pages
  actions/           server actions with business/authentication checks
  api/               upload and private receipt routes
src/components/      storefront, checkout, auth and admin UI components
src/lib/             prisma, auth, catalog, orders, email, storage, validation, pricing
tests/               domain + database integration tests
docs/                photo credits and screenshots
public/images/       licensed placeholder product photography
```
