# AgriDirect project audit and readiness report

**Review date:** 2026-12-04  
**Project status:** Demonstration application; not ready to process real orders or payments.

## Executive summary

AgriDirect is an existing React 19 + Vite + Tailwind CSS marketplace prototype with demo product/farmer data, browser-local state, Supabase client scaffolding, and Vercel/Netlify SPA configuration. The visual identity and demo catalog have been preserved.

The application can be built and deployed as a **demo**. It is not a production marketplace yet: authentication, database CRUD, transactional inventory, payments, delivery, farmer verification, and live market-price feeds are not integrated. No Supabase credentials were supplied, so backend connectivity has not been tested.

## Audit findings and changes

### Fixed in this pass

- **Unreachable existing features:** Connected bulk enquiries, price comparison, consumer account hub, and product detail modal to the existing navigation and marketplace.
- **Farmer listing runtime bug:** The dashboard called a missing `updateListingPrice` context method. It now uses the existing listing update method and includes local-demo add/edit/remove workflows, basic numeric validation, and image selection.
- **Checkout false success:** Checkout treated any returned object—including an error—as success and described a local request as paid/dispatched. It now checks `result.ok`, reports errors, and clearly saves a demo order locally without claiming a payment or delivery.
- **Live/verified claims:** Replaced the simulated “live price” ticker with sample-price labeling; removed fabricated payout, transit, distance, GPS, and fulfillment claims from UI surfaces. The map view is now a district-level sample explorer and explicitly says it has no verified locations or GPS.
- **Missing farmer fields:** The farmer profile view attempted to format absent fulfillment/rating fields. It now shows only sample profile information that exists.
- **Demo identity:** Removed the email/password form that created a local profile while implying real authentication. Demo role switching remains available and is labeled as local-only.
- **Demo data classification:** New farmer listings, enquiries, and orders remain marked as demo even if the optional Supabase health check succeeds.
- **Inventory constraints:** Cart additions now honor minimum order quantities and available stock; checkout rechecks both before saving. Address removal promotes a remaining address to default when needed.
- **Product discovery:** Added district and availability filters, harvest-date sorting, Tamil-name/description search, lazy product images, and a working product-details action.
- **Bulk demo:** Added a local-only sample quote submission flow, basic required-date/price validation, and clear messaging that no real farmer is notified.
- **Storage upload handling:** Disallowed SVG uploads, uses MIME-derived file extensions, scopes configured uploads to the authenticated user's folder, and surfaces Supabase upload failures instead of silently falling back to a local image.
- **Supabase policy baseline:** Updated [schema.sql](./supabase/schema.sql) to prevent client role/farmer-verification changes, limit public farmer/location/product reads, deny direct client order writes until transactional checkout exists, and remove broad farmer quote updates. Location coordinates are optional and only publicly readable with explicit consent and approved onboarding.
- **Accessibility/performance:** Added visible keyboard focus, reduced-motion handling, Tamil font support, lazy-loaded secondary views, and SEO description/Open Graph metadata.
- **Deployment config:** Existing Vercel and Netlify SPA rewrites and Vite build/publish settings are present.

### Remaining findings / not implemented

- **Supabase authentication and CRUD:** The client currently uses Supabase only for a read-only `products` table connectivity probe and optional storage upload. Marketplace data, carts, users, addresses, enquiries, and orders still use `localStorage`.
- **Order integrity:** No transactional server-side checkout/RPC exists to atomically reserve inventory, create orders/items, or enforce price/stock consistency. The client deliberately cannot write orders under the revised schema.
- **Payment and fulfillment:** No payment provider, escrow, carrier, cold-chain, delivery booking, or real order tracking is connected.
- **Farmer operations:** Demo product/profile editing works locally. Farmer registration, ownership verification, uploaded product persistence, incoming real orders, sales history, and earnings reporting require authenticated backend workflows.
- **Bulk operations:** Enquiry, quote, and acceptance states are browser-local demos; they are not private multi-user records or farmer notifications.
- **Map:** No real map provider or verified coordinates are configured. The UI intentionally shows district-level sample profiles rather than invented map pins.
- **Price discovery:** Every displayed price/reference is sample data. No Agmarknet, Uzhavar Sandhai, or other official source is integrated.
- **Localization:** A Tamil/English/Tamil+English switch is available, including navigation and footer labels. Several deeper form and workflow screens still contain English-only text; complete bilingual localization remains outstanding.
- **Accessibility:** Focus and reduced-motion support were improved, but modal focus trapping/restoration, complete form-label association, and a full screen-reader pass remain outstanding.
- **Images:** Local image references exist in `public/images`; the supplied large JPG assets are not resized/WebP-converted. Product images are lazy-loaded in the catalog/profile views, but further image optimization would improve mobile bandwidth.
- **Testing:** The project has no configured automated test or lint scripts. The production build is the available automated check; browser interactions and responsive layouts still require manual acceptance testing.

## Security and backend status

- **Secrets:** `.env.example` contains only public Vite Supabase variables. Do not put a Supabase `service_role` key in a `VITE_*` variable or browser bundle.
- **Authentication:** Not implemented. Demo profile selection is not identity verification or authorization.
- **Database:** Supabase is **not confirmed connected**. The project has no configured credentials in the provided environment. The updated SQL has not been applied or exercised against a Supabase project.
- **RLS:** The schema now avoids broad client updates for roles, verification, orders, and quotes. Before real use, apply and test it in a Supabase project and add trusted server-side workflows for onboarding, order placement, stock reservation, quote transitions, and role assignment.
- **Browser storage:** Local storage is suitable only for this demo. It is user-editable and must not be trusted for real identity, authorization, price, stock, or transaction data.

## Build and deployment

### Demo deployment (no backend credentials)

1. Install Node.js LTS.
2. From the project root run `npm ci`.
3. Run `npm run build`.
4. Deploy the project to Vercel or Netlify:
   - **Build command:** `npm run build`
   - **Output/publish directory:** `dist`
   - SPA rewrites are already configured in `vercel.json` and `netlify.toml`.
5. To preview locally before deployment, run `npm run preview`. Do not configure production URLs to point at localhost.

### Optional Supabase environment

Set these in the hosting provider's environment settings before building:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY` (public/anon key only; enforce RLS)

These settings only enable the existing connectivity probe and authenticated storage upload path. They do **not** enable real sign-in, marketplace CRUD, checkout, or orders. Those workflows must be implemented and tested before onboarding real users.
