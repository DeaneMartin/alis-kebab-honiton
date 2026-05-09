# Ali's Kebab House — Direct Ordering Platform

**A bespoke, full-stack ordering platform that replaces Foodhub and saves you 6%+ on every order.**

---

## What you're getting

A complete, production-grade ordering website with:

- **Beautiful customer experience** — cinematic homepage, real food photography, slick product browsing, frictionless checkout. Mobile-first.
- **Direct card payments** — Stripe (1.5% + 20p vs Foodhub's ~3.4%+), Apple Pay, Google Pay, plus cash on collection.
- **Live admin dashboard** — every order in real-time, status changes one click away, customer database growing automatically.
- **Auto-print kitchen tickets** — the chef gets a paper ticket the moment a paid order lands. Allergy notes print in giant bold red.
- **Full menu control** — add, edit, hide, or delete dishes in seconds. Upload photos with drag-and-drop.
- **POS-ready** — when the till system is decided, we plug in the adapter. Until then orders sit cleanly in your admin.
- **Customer ownership** — every order grows your email list. Marketing-consent tracked properly for GDPR.

---

## What it saves

For a takeaway doing **£500/day** in online orders:
| | Foodhub | This site |
|---|---|---|
| Platform / commission | ~6% (£30/day) | £0 |
| Card processing | Optomany ~3.4% (£17/day) | Stripe 1.5%+20p (~£8/day) |
| Customer data | Foodhub owns it | **You own it** |
| Marketing | None | Email list growing daily |
| **Cost per day** | **~£47** | **~£8** |

**~£14,000/year back in your pocket** at that volume — and customers get a faster, prettier site that ranks better on Google.

---

## What I built

### Customer-facing
| Page | What it does |
|---|---|
| **Homepage** (`/`) | Cinematic hero, "how it works", category mosaic with real photos, "most ordered" carousel, why-direct trust band, hours table + map, CTA banner. |
| **Full menu** (`/menu`) | Sticky scroll-spy chip rail, every category, every dish with hover zoom, real Foodhub-scraped prices, click anywhere to customise. |
| **Category page** (`/menu/[category]`) | Same dense grid filtered to one category. |
| **Product detail** (`/product/[slug]`) | Image header, variant ladder, allergens, "More from this category", proper SEO. |
| **Product modal** | Slides up on mobile, centred on desktop. Size pills, sauce/salad multi-select, extras, special instructions, sticky £-total CTA at the bottom. |
| **Basket drawer** | Slides in from right, image thumbnails, qty stepper, collection/delivery toggle, glowing checkout pill with running total. |
| **Checkout** (`/checkout`) | Order type → details → payment in one screen. Stripe Elements (card / Apple Pay / Google Pay) plus cash. Server-priced totals (no client tampering). |
| **Order confirmation** | Animated tick, order number, live status polling for card payments. |
| **Account / order history** (`/account`) | Magic-link sign-in, past orders, easy reorder. |

### Admin dashboard (`/admin`)
| Page | What it does |
|---|---|
| **Dashboard** | Today's revenue + order count, week chart, popular items. |
| **Orders** | Live list, auto-refreshes every 15s, plays a chime on new orders, **🖨️ print-ticket button**, status flow: pending → confirmed → preparing → ready → collected. |
| **Menu** | Add/edit/delete products with **drag-and-drop image upload**, toggle visibility, badges (Top, Veggie, Spicy), allergens. |
| **Customers** | Full DB, exportable to CSV, marketing-consent flag visible. |
| **Analytics** | Sales report by day/type. |
| **Kitchen printer** | Pick PrintNode / TCP / Webhook / Email. Test-print button. Settings save instantly. |
| **Settings** | Toggle "open / closed / paused", set delivery fees, minimum order, fulfilment options, contact details. |
| **POS** | Provider picker (Square, SumUp, Zettle, Dojo, etc. — adapter pattern ready to plug in). |

### Backend
- **PostgreSQL** (Supabase) — 19 tables, RLS, audit log on every admin action.
- **28 API routes** — public + admin, all properly auth-guarded.
- **Live menu data** — 19 categories, 80 dishes, 236 priced variants — scraped directly from your current Foodhub backend so nothing is invented.
- **Server-priced totals** — every checkout recomputes prices from the DB. Customers can't tamper.
- **Discount system** — server-validated, supports percentage / fixed, min order, max uses, expiry.
- **Kitchen printer module** — generates real ESC/POS bytes. Auto-prints when a card payment clears or a cash order is placed.
- **POS adapter pattern** — manual / webhook / and slots for Square, SumUp, Zettle, Dojo, Lightspeed, Eposnow.
- **Email** (Resend) — order confirmation to customer, kitchen notification to staff.

---

## What you need to provide

This is the **only** ongoing work needed from your side:

### 1. Photos (the fun bit)
Every dish currently uses the photo we found on your Foodhub listing. Some dishes don't have one. Upload a fresh photo whenever you want a dish to look more appetising.

**How:** Sign in to `/admin/menu` → click any dish → drag a photo onto the upload box → save. **Done in 5 seconds.** That photo immediately appears on the live site.

### 2. Stripe account (~10 minutes, one-time)
Sign up at stripe.com, paste two keys into our env file, you're taking real cards. We can do this together when you're ready.

### 3. Domain
Either point `aliskebabhoniton.co.uk` at our site (if you own it), or use a new domain — your call. ~1 hour of DNS config.

### 4. Foodhub cancellation (whenever you're ready)
Cancel the Foodhub subscription. We've already extracted everything you need.

That's it. **Nothing else is required for launch.**

---

## How the day flows once we're live

```
Customer browses /menu → adds Doner Kebab £6.50 to basket → /checkout
        ↓                                                       ↓
  Picks "Collection"                              Pays with Apple Pay
        ↓                                                       ↓
  Stripe takes the £6.50 (1.5% + 20p)         Webhook → order = paid
        ↓                                                       ↓
   Auto-print kitchen ticket                     Email confirmation sent
        ↓                                                       ↓
   Chef makes the order                       /admin/orders shows it
        ↓                                                       ↓
   Staff click "Mark ready"                       Customer collects
```

No middleman. No commission. Customer is on **your** mailing list.

---

## What's running right now (local preview)

The full site is up at http://localhost:3001 with **the real menu** — every category, every dish, every price.

- **Homepage**: http://localhost:3001
- **Menu**: http://localhost:3001/menu
- **Sample dish**: http://localhost:3001/product/margherita-pizza
- **Admin dashboard** (after sign-in): http://localhost:3001/admin

Any photo you upload via `/admin/menu` lands on the live site within seconds.

---

## Roadmap after launch

Things we **can add** when you want them — none are blocking launch:

- **Loyalty programme** — every 10th order free, automatic.
- **Abandoned-basket emails** — recover ~5% of dropped checkouts.
- **Postcode-based delivery zones** — automatic delivery-fee calculation.
- **Customer reviews on the site** (separate from Google/Foodhub).
- **Pre-orders for tomorrow** — already built into the schema.
- **POS sync** — the moment you choose a till system, we plug it in (Square, SumUp, Zettle, Dojo, Lightspeed, Eposnow all supported).

---

## Bottom line

You're getting a **modern, premium, mobile-first ordering platform** that:
- Looks better than Foodhub
- Costs you ~£0 in fees compared to ~£14k/year
- Grows your customer database every day
- Prints tickets to the kitchen automatically
- Hands over the steering wheel to you for menu and photos

**All you have to do is upload nice photos when you've got them.** Everything else just runs.
