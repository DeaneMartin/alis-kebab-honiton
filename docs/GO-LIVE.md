# Go-live runbook — Ali's Kebab House

The shortest path from current state to taking real orders.

## 1. Database (one paste, ~5 sec)

Open the Supabase SQL editor:
https://supabase.com/dashboard/project/tqcdocawizgllwpkycfe/sql/new

Paste the entire contents of [docs/DB-FIX-AND-SEED.sql](DB-FIX-AND-SEED.sql) and run.

You should see at the bottom:
```
✅ Ali's Kebab — DB fix complete | store_id=<uuid> | hours_rows=14 | discount_rows=1
```

## 2. Seed the menu (~3 sec)

```bash
cd /Users/deanecrabbmac/.openclaw/workspace/alis-kebab
npm run seed
```

This imports `data/menu_sample.json` into Supabase. Edit that file (or the
`.csv`) to match the real menu prices, then re-run — it's idempotent.

Verify in the browser: http://localhost:3001/menu — categories should load
from the DB instead of the empty state.

## 3. Stripe keys (5 minutes)

The current `.env.local` has placeholders (`pk_test_placeholder`). Replace
them with real test-mode keys to take a real test payment:

1. Go to https://dashboard.stripe.com/test/apikeys → copy publishable + secret
2. Edit `.env.local`:
   ```
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
   STRIPE_SECRET_KEY=sk_test_...
   ```
3. For local webhook testing, install Stripe CLI:
   ```bash
   brew install stripe/stripe-cli/stripe
   stripe login
   stripe listen --forward-to localhost:3001/api/webhooks
   ```
   Stripe CLI prints a `whsec_...` secret — paste into `STRIPE_WEBHOOK_SECRET`.
4. Restart the dev server.

Test card for live test: `4242 4242 4242 4242`, any future expiry, any CVC.

For production, swap `pk_test_*` → `pk_live_*` and create a live webhook
endpoint at https://aliskebabhoniton.co.uk/api/webhooks in the Stripe dashboard.

## 4. Email (optional for first orders, required for go-live)

The Resend key is also a placeholder. Without it, order emails fail silently
(non-fatal — orders still go through). To enable:

1. Sign up at https://resend.com
2. Verify the sending domain (`aliskebabhoniton.co.uk`)
3. Set `RESEND_API_KEY=re_...` in `.env.local`
4. Set `EMAIL_FROM` to the verified address

## 5. Bootstrap an admin user

The first user listed in `ADMIN_EMAILS` (already `deane.m.crabb@gmail.com` in
`.env.local`) is auto-promoted to owner on first sign-in via `requireAdminOrBootstrap`.

1. Go to http://localhost:3001/account
2. Sign in with the admin email (Supabase magic link)
3. Visit http://localhost:3001/admin — you should be admitted

## 6. Smoke test the full path

1. http://localhost:3001/menu → add a product to basket
2. /checkout → enter name + email + collection → choose Card → Pay with `4242 4242 4242 4242`
3. /order-confirmation → status should flip to `paid` within ~5 seconds (webhook)
4. /admin/orders → order should show `confirmed` + `paid`
5. /admin/orders → click status button to advance: `preparing` → `ready` → `collected`

## 7. POS integration (when ready)

Currently the manual adapter is the default — orders sit in `/admin/orders` with
`pos_status=pending`. To wire a webhook target (Make, Zapier, kitchen printer):

```bash
curl -X POST http://localhost:3001/api/admin/pos \
  -H 'Content-Type: application/json' \
  -H 'Cookie: ...' \
  -d '{
    "provider": "webhook",
    "is_active": true,
    "settings": { "webhook_url": "https://hooks.your-target.com/aliskebab" },
    "api_key_encrypted": "optional-bearer-token"
  }'
```

Or paste the row directly into Supabase — `pos_integrations` table.

## 8. Production deploy (Vercel)

```bash
# install vercel CLI if not present
npm i -g vercel

cd /Users/deanecrabbmac/.openclaw/workspace/alis-kebab
vercel link
vercel env pull .env.production.local   # or copy each var via the dashboard
vercel --prod
```

Then in the Vercel dashboard, add all `.env.local` vars to **Production**
environment with the live (not test) keys. Set `NEXT_PUBLIC_SITE_URL` to the
final domain.

## What's left as placeholders

These are intentional — they need real-world signups, not code:
- Stripe live keys (need restaurant's bank details)
- Resend domain verification (need DNS access)
- POS webhook URL (need to know which POS the restaurant uses)
- Foodhub cancellation (handled by the restaurant directly)
