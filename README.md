# AgriDirect

AgriDirect is a React prototype exploring a Tamil Nadu farmer-to-consumer marketplace. It brings together sample produce listings, district-level farmer discovery, price comparisons, and demo workflows for consumers, farmers, and bulk buyers.

> **Prototype notice:** This project uses sample marketplace data and browser-local demo state. Authentication, live market prices, real order processing, payments, and delivery are not connected. Do not use it to place real orders.

## Features

- Browse sample produce listings with search, category, region, district, availability, and sorting controls.
- View sample farmer profiles and their district-level produce listings.
- Compare sample farm-gate, retail, and bulk reference prices.
- Add products to a wishlist and cart, adjust quantities, and create a local demo order request.
- Try bulk procurement enquiry, farmer quote, and buyer acceptance workflows using local demo data.
- Switch between consumer, farmer, and business demo profiles.
- Explore sample farmer listing and profile editing in the Farmer Portal.
- Switch between English, Tamil, and bilingual interface content.
- Use responsive layouts for mobile and desktop screens.

## Technology

- React 19 and JavaScript
- Vite
- Tailwind CSS 4
- Lucide React icons
- Browser `localStorage` for demo state
- Optional Supabase client scaffolding for a connectivity check and product-image uploads

## Run locally

Requires Node.js LTS.

```bash
npm ci
npm run dev
```

The development server runs at [http://localhost:3000](http://localhost:3000).

To create and preview a production build:

```bash
npm run build
npm run preview
```

The production build is written to `dist`.

## Demo data and Supabase

The product listings, farmer profiles, cart, addresses, wishlist, orders, and bulk workflows are prototype data. Most user changes are stored in the current browser and are not shared with other users.

An optional Supabase configuration can be provided through a local `.env` file:

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

These settings enable only the existing read-only products-table connectivity check and authenticated product-image upload path. They do **not** enable real authentication, marketplace database operations, checkout, or order management. Never place a Supabase `service_role` key in a `VITE_*` variable or browser bundle. See [.env.example](./.env.example) and [the Supabase schema](./supabase/schema.sql).

## Project notes

- [AUDIT.md](./AUDIT.md) describes the current implementation, known limitations, and production-readiness gaps.
- [Image credits](./public/image-credits.html) lists image attributions.
- Vercel and Netlify SPA deployment configuration is included; deploy `dist` as the publish directory.

## Current limitations

- No real user authentication or multi-user backend persistence.
- No live price feed, verified farmer onboarding, or live map/GPS service.
- No payment provider, delivery fulfillment, or live order tracking.
- Tamil localization is partial; some deeper workflows remain English-only.
- Automated test and lint scripts are not currently configured.

AgriDirect is intended for demonstration and learning. Production use would require secure backend workflows, verified data, transactional inventory and orders, payment and fulfillment integrations, and broader testing.
