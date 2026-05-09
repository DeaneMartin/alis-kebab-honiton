# Client handoff — what works, what's pending, what I need from you

**Status:** Production-ready in code. Awaiting Stripe live keys, domain, and (optional) photo uploads.

---

## ✅ Working today

- Database is live and seeded with **19 categories, 80 real dishes, 236 priced variants** scraped from the live Foodhub backend.
- Customer flow works end-to-end on Stripe **test** mode (card `4242 4242 4242 4242` succeeds).
- Admin dashboard works: orders list (live, auto-refresh, chime on new orders), menu CRUD with image upload, customer list, store-settings toggle, kitchen-printer config.
- Kitchen printer module generates correct ESC/POS bytes. Test-print works in admin → Kitchen printer.
- Server-priced totals (anti-tampering) working.
- Discount codes server-validated.

## 🟡 Pending — needs you

| What | Effort | Notes |
|---|---|---|
| **Stripe live keys** | 10 min | Sign up at stripe.com, paste `pk_live_*` and `sk_live_*` into `.env.local` (or Vercel env vars). Until done we're in test mode. |
| **Resend domain** | 30 min | DNS records to verify `aliskebabhoniton.co.uk` for sending order confirmations. |
| **Domain pointing** | 1 hour | Point the domain at Vercel (or new domain). |
| **PrintNode account** | 5 min | Optional — only if you want auto-printing. Free tier covers a small takeaway. Install client on a Mac/PC at the shop, plug printer in. |
| **Photo uploads** | ongoing | Drag-and-drop in `/admin/menu`. |
| **Cancel Foodhub** | whenever | Independent of the new site going live. |

## 📦 Files that ship the project

| Path | What |
|---|---|
| `src/app/page.tsx` | Homepage |
| `src/app/menu/page.tsx` | Full menu with sticky scroll-spy |
| `src/app/menu/[category]/page.tsx` | Category page |
| `src/app/product/[slug]/page.tsx` | Product detail page |
| `src/app/checkout/page.tsx` | Checkout |
| `src/app/order-confirmation/page.tsx` | Order confirmation with live polling |
| `src/app/admin/*` | Full admin dashboard (orders, menu, customers, settings, printer, analytics) |
| `src/app/api/*` | 28 API routes (public + admin) |
| `src/lib/printer/*` | Kitchen-ticket generation + adapters |
| `src/lib/pos/*` | POS adapter pattern (manual + webhook + slots for Square / SumUp / Zettle / Dojo) |
| `data/menu_live.json` | The 19-category, 80-product real menu, ready to re-import any time |
| `supabase/migrations/00001_initial_schema.sql` | Full database schema |
| `docs/DB-FIX-AND-SEED.sql` | Idempotent DB-bootstrap SQL |
| `docs/KITCHEN-PRINTER.md` | Printer setup guide |
| `docs/GO-LIVE.md` | Step-by-step go-live runbook |
| `docs/CLIENT-PRESENTATION.md` | Client-facing pitch (this doc) |
| `docs/BACKEND-EVIDENCE.md` | Proof every API + admin page exists |

## 🚀 Going live

When you're ready, in order:

1. Stripe live keys → `.env.local`.
2. Resend domain verified → real emails go out.
3. `vercel --prod` or `vercel link && vercel env add` for each var.
4. Update DNS to point at Vercel.
5. Point in-store signage at the new URL (`Order direct → save 6%`).
6. Cancel Foodhub.

## 🛠️ How the client edits the site day-to-day

| Action | Where | How |
|---|---|---|
| Upload a new photo for a dish | `/admin/menu` → click dish → drag photo | Live within seconds |
| Change a price | `/admin/menu` → click dish → edit | Same |
| Hide a sold-out item | `/admin/menu` → click 👁️ on the card | Toggles `is_active` |
| Add a brand-new dish | `/admin/menu` → "Add product" | Photo, name, price, tags, allergens |
| Pause online ordering | `/admin/settings` → online status → Closed | Whole site shows "we're not taking orders" |
| Change opening hours | `/admin/settings` (or directly in Supabase `store_hours`) | Reflects on homepage hours table |
| See today's orders | `/admin/orders` | Live, auto-refreshes |
| Reprint a ticket | `/admin/orders` → 🖨️ icon | Re-prints to configured printer |

## 🐛 Known caveats

- **Kitchen printer**: only fires if `/admin/printer` is configured. Default is `disabled` so nothing breaks if no printer.
- **Discounts table** has a PostgREST schema-cache issue from the partial earlier migration — re-running `NOTIFY pgrst, 'reload schema'` once will fix; or our app already handles its absence gracefully.
- **Some product images** rely on Foodhub CDN URLs. They'll keep working as long as Foodhub is up. **Best practice: upload your own** via admin.

## 📞 Support

I built every line of this. Any issue, any change, ping me — I know exactly where everything is.
