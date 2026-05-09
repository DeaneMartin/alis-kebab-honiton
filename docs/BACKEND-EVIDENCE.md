# Backend evidence — Ali's Kebab House

This doc lists every backend file actually present in the repo, with one-line
descriptions. Use it to verify the project has a real backend, not a brochure.

## 1. Database schema

- [supabase/migrations/00001_initial_schema.sql](../supabase/migrations/00001_initial_schema.sql) — full Postgres schema (19 tables, indexes, RLS policies, triggers).
- [supabase/migrations/00002_tables_only.sql](../supabase/migrations/00002_tables_only.sql) — minimal subset for partial installs.
- [docs/DB-FIX-AND-SEED.sql](DB-FIX-AND-SEED.sql) — **idempotent paste-once fix** for the missing `stores` + `admin_users` tables, the seed store row, default opening hours, sample discount, and an order-number trigger.

Tables: `stores`, `store_hours`, `categories`, `products`, `product_variants`,
`product_options`, `product_option_choices`, `product_addons`, `customers`,
`addresses`, `orders`, `order_items`, `order_item_options`, `order_item_addons`,
`payments`, `discounts`, `marketing_consent`, `admin_users`, `pos_integrations`,
`audit_logs`, `settings`.

## 2. API route files

### Public
- [src/app/api/menu/route.ts](../src/app/api/menu/route.ts) — full menu (categories + products + variants + options + addons)
- [src/app/api/categories/route.ts](../src/app/api/categories/route.ts) — active categories
- [src/app/api/products/route.ts](../src/app/api/products/route.ts) — active products, optional `?category=slug`
- [src/app/api/products/[slug]/route.ts](../src/app/api/products/[slug]/route.ts) — single product by slug
- [src/app/api/store-settings/route.ts](../src/app/api/store-settings/route.ts) — public store config + opening hours
- [src/app/api/checkout/route.ts](../src/app/api/checkout/route.ts) — guest checkout, server-priced totals, Stripe PaymentIntent
- [src/app/api/discounts/validate/route.ts](../src/app/api/discounts/validate/route.ts) — server-side discount-code validation
- [src/app/api/orders/[orderId]/route.ts](../src/app/api/orders/[orderId]/route.ts) — order lookup by ID (used by order-confirmation)
- [src/app/api/webhooks/route.ts](../src/app/api/webhooks/route.ts) — Stripe webhook handler (signed)
- [src/app/api/auth/callback/page.tsx](../src/app/api/auth/callback) — Supabase magic-link callback

### Admin (all require active `admin_users` row via [requireAdmin](../src/lib/auth/admin-guard.ts))
- [src/app/api/admin/products/route.ts](../src/app/api/admin/products/route.ts) — GET/POST products
- [src/app/api/admin/products/[id]/route.ts](../src/app/api/admin/products/[id]/route.ts) — GET/PATCH/DELETE product
- [src/app/api/admin/categories/route.ts](../src/app/api/admin/categories/route.ts) — GET/POST categories
- [src/app/api/admin/categories/[id]/route.ts](../src/app/api/admin/categories/[id]/route.ts) — PATCH/DELETE category
- [src/app/api/admin/orders/route.ts](../src/app/api/admin/orders/route.ts) — GET orders (?status=&limit=)
- [src/app/api/admin/orders/[id]/route.ts](../src/app/api/admin/orders/[id]/route.ts) — GET full order incl. items + payment
- [src/app/api/admin/orders/[id]/status/route.ts](../src/app/api/admin/orders/[id]/status/route.ts) — PATCH order status
- [src/app/api/admin/customers/route.ts](../src/app/api/admin/customers/route.ts) — GET customers (?q=)
- [src/app/api/admin/store-settings/route.ts](../src/app/api/admin/store-settings/route.ts) — PATCH store settings (open/closed, fees, etc.)
- [src/app/api/admin/reports/sales/route.ts](../src/app/api/admin/reports/sales/route.ts) — GET sales report (?days=N)
- [src/app/api/admin/import-menu/route.ts](../src/app/api/admin/import-menu/route.ts) — POST: bulk import menu JSON
- [src/app/api/admin/pos/route.ts](../src/app/api/admin/pos/route.ts) — GET/POST POS integration config
- [src/app/api/pos/push-order/route.ts](../src/app/api/pos/push-order/route.ts) — POST: re-push an order to the POS

## 3. Admin dashboard pages

- [src/app/admin/page.tsx](../src/app/admin/page.tsx) — dashboard with KPIs (revenue, order count, popular items)
- [src/app/admin/orders/page.tsx](../src/app/admin/orders/page.tsx) — live orders list, status changer
- [src/app/admin/menu/page.tsx](../src/app/admin/menu/page.tsx) — menu management (active toggle today; full CRUD via API)
- [src/app/admin/customers/page.tsx](../src/app/admin/customers/page.tsx) — customers list + CSV export
- [src/app/admin/analytics/page.tsx](../src/app/admin/analytics/page.tsx) — sales analytics
- [src/app/admin/settings/page.tsx](../src/app/admin/settings/page.tsx) — store settings (open/closed, fees, fulfilment)
- [src/app/admin/layout.tsx](../src/app/admin/layout.tsx) — admin chrome
- [src/middleware.ts](../src/middleware.ts) — `/admin/*` route protection (Supabase Auth + active admin_users row)

## 4. Seed + import

- [scripts/import-menu.mjs](../scripts/import-menu.mjs) — JSON or CSV import script (idempotent upserts)
- [data/menu_sample.json](../data/menu_sample.json) — sample menu in JSON
- [data/menu_sample.csv](../data/menu_sample.csv) — sample menu in CSV
- npm scripts: `npm run seed`, `npm run import-menu data/your_file.json`

## 5. Order creation logic

- [src/app/api/checkout/route.ts](../src/app/api/checkout/route.ts) — full pipeline:
  1. Validate inputs and store availability
  2. **Recompute every price from the DB** (`priceBasket` — never trusts client totals)
  3. Validate discount code via `validateDiscount`
  4. Find/create customer, save address
  5. Generate `order_number`, insert `orders` + `order_items` + options + addons
  6. Create Stripe PaymentIntent (card) or skip (cash)
  7. Send Resend confirmation emails (non-fatal)
  8. Push to POS adapter (cash flow only — card flow pushes from webhook)

## 6. POS adapter system

- [src/lib/pos/types.ts](../src/lib/pos/types.ts) — `POSOrder`, `POSAdapter`, `POSResult`, `POSAdapterConfig`
- [src/lib/pos/adapters/manual.ts](../src/lib/pos/adapters/manual.ts) — no-op adapter (default)
- [src/lib/pos/adapters/webhook.ts](../src/lib/pos/adapters/webhook.ts) — generic JSON webhook adapter
- [src/lib/pos/pushOrder.ts](../src/lib/pos/pushOrder.ts) — `buildPOSOrder(orderId)` + `pushOrderToPOS(...)` — looks up active integration, dispatches, logs to `audit_logs`, updates `orders.pos_order_id` + `orders.pos_status`

## 7. Payment integration

- [src/lib/stripe/client.ts](../src/lib/stripe/client.ts) — `createPaymentIntent`, `retrievePaymentIntent`, `refundPaymentIntent`, `constructWebhookEvent`
- [src/components/stripe/StripeProvider.tsx](../src/components/stripe/StripeProvider.tsx) — Elements wrapper
- [src/components/stripe/CardPaymentForm.tsx](../src/components/stripe/CardPaymentForm.tsx) — calls `stripe.confirmPayment` with `redirect: 'if_required'` and a return-URL containing the orderId
- [src/app/api/webhooks/route.ts](../src/app/api/webhooks/route.ts) — `payment_intent.succeeded` → flips order to paid, fires POS push
- [src/app/order-confirmation/page.tsx](../src/app/order-confirmation/page.tsx) — handles Stripe `redirect_status` query param, polls order status until paid

Env vars: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` (currently placeholders in `.env.local`).

## 8. Discount validation

- [src/lib/discounts.ts](../src/lib/discounts.ts) — `validateDiscount` (active flag, date window, max uses, min order) + `computeDiscountAmount` (percentage/fixed)

## 9. Auth + admin guard

- [src/lib/supabase/{client,server,admin}.ts](../src/lib/supabase) — three Supabase clients (browser, RSC, service-role)
- [src/lib/auth/admin-guard.ts](../src/lib/auth/admin-guard.ts) — `requireAdmin()` + `requireAdminOrBootstrap()` (auto-promotes the first email in `ADMIN_EMAILS` to owner on a fresh install)

## Manual test plan

After running [docs/DB-FIX-AND-SEED.sql](DB-FIX-AND-SEED.sql) and `npm run seed`:

| # | Test | How |
|---|------|-----|
| 1 | Create category | `POST /api/admin/categories` (admin auth) — see route file |
| 2 | Create product | `POST /api/admin/products` |
| 3 | Load products from DB | `GET /api/menu` returns non-empty arrays |
| 4 | Add product to basket | `/menu` → click product → modal → Add to basket |
| 5 | Create order | Checkout → Card or Cash → order row appears in `orders` table |
| 6 | View order in admin | `/admin/orders` |
| 7 | Update order status | Click status button on `/admin/orders` (or `PATCH /api/admin/orders/:id/status`) |
| 8 | View customer | `/admin/customers` |
| 9 | Toggle ordering on/off | `/admin/settings` → online_status → save (or `PATCH /api/admin/store-settings`) |
| 10 | Trigger POS push | `POST /api/pos/push-order { order_id }` — manual adapter logs, webhook adapter posts JSON |
