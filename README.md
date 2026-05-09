# Ali's Kebab House — Direct Ordering Platform

## Project Summary

A modern direct online ordering website for **Ali's Kebab House**, a popular takeaway at 135A High Street, Honiton, Devon (EX14 1HR).

### The Problem
Currently using **Foodhub** (touch2success.com) as the ordering platform, which charges approximately **6% commission** per order plus payment processing fees. The business does not own customer data, cannot market directly to customers, and has limited control over the ordering experience.

### The Solution
A bespoke direct ordering platform that:
- **Eliminates 6% third-party commissions** — saves £thousands/year
- **Owns customer data** — emails, order history, preferences
- **Enables direct marketing** — offers, loyalty, win-back campaigns
- **Provides full menu control** — pricing, availability, specials
- **Supports Stripe payments** — lower processing fees than Optomany
- **Prepares for POS integration** — abstraction layer ready for future connection
- **Is SEO-optimised** — ranks locally for Honiton takeaway searches

### Key Metrics to Track
- Commission savings: ~6% of online order revenue
- Payment processing savings: Stripe 1.5% + 20p vs Optomany
- Customer email capture rate
- Repeat order rate
- Average order value

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Database | PostgreSQL (Supabase) |
| Auth | Supabase Auth (magic link email) |
| Payments | Stripe (card, Apple Pay, Google Pay) |
| Email | Resend |
| State | Zustand (basket) |
| Hosting | Vercel |
| Icons | Lucide React |

## Getting Started

### Prerequisites
- Node.js 18+
- npm
- Supabase account
- Stripe account
- Resend account

### Setup

```bash
# 1. Clone
cd alis-kebab

# 2. Install dependencies
npm install

# 3. Copy environment variables
cp .env.example .env.local
# Fill in all required values

# 4. Run database migrations
npx supabase link --project-ref your-project-ref
npm run db:migrate

# 5. Seed the menu
npm run db:seed

# 6. Start development server
npm run dev
```

### Deployment

```bash
# Build
npm run build

# Deploy to Vercel
vercel --prod
```

## Project Structure

```
alis-kebab/
├── src/
│   ├── app/              # Next.js App Router pages
│   │   ├── page.tsx      # Homepage
│   │   ├── menu/         # Menu pages
│   │   ├── checkout/     # Checkout flow
│   │   ├── account/      # Customer account
│   │   ├── admin/        # Admin dashboard
│   │   ├── api/          # API routes
│   │   └── auth/         # Auth callback
│   ├── components/       # Reusable components
│   ├── lib/              # Business logic
│   ├── types/            # TypeScript types
│   └── hooks/            # Custom hooks
├── supabase/
│   └── migrations/       # Database migrations
├── scripts/              # Seed scripts
├── docs/                 # Documentation
└── public/               # Static assets
```

## Environment Variables

See `.env.example` for the complete list. All `NEXT_PUBLIC_` variables must be set at build time.

## Documentation

- `docs/AUDIT.md` — Current site audit
- `docs/ARCHITECTURE.md` — System architecture
- `docs/MENU-DATA.md` — Complete menu data
- `docs/SEO-PLAN.md` — Local SEO strategy
- `docs/LAUNCH-CHECKLIST.md` — Launch readiness

## License

Proprietary — built for Ali's Kebab House, Honiton.
