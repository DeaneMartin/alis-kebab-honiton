# Architecture — Ali's Kebab House

## System Overview

```
┌─────────────────────────────────────────────────────┐
│                   Vercel (Hosting)                   │
│  ┌───────────────────────────────────────────────┐  │
│  │           Next.js 14 (App Router)              │  │
│  │  ┌─────────┐  ┌──────────┐  ┌─────────────┐  │  │
│  │  │ Customer │  │  Admin   │  │  API Routes  │  │  │
│  │  │   Pages  │  │ Dashboard│  │  (checkout,  │  │  │
│  │  │ (SSR/CSR)│  │  (CSR)   │  │   webhooks,  │  │  │
│  │  │          │  │          │  │   orders...)  │  │  │
│  │  └─────────┘  └──────────┘  └─────────────┘  │  │
│  └───────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────┘
           │                │               │
           ▼                ▼               ▼
    ┌──────────┐    ┌──────────┐    ┌──────────┐
    │ Supabase │    │  Stripe  │    │  Resend  │
    │(Postgres)│    │(Payments)│    │ (Email)  │
    │  + Auth  │    │          │    │          │
    └──────────┘    └──────────┘    └──────────┘
           │
           ▼
    ┌──────────┐
    │POS Layer │  ◄── Future: Square/SumUp/Zettle/etc.
    │(Abstract)│
    └──────────┘
```

## Tech Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Framework | Next.js 14 (App Router) | SSR for SEO, client components for interactivity |
| Language | TypeScript | Type safety, maintainability |
| Styling | Tailwind CSS | Utility-first, fast to build, small bundle |
| Database | PostgreSQL (Supabase) | Relational, RLS, realtime, auth built-in |
| Auth | Supabase Auth (magic link) | No passwords, low friction, GDPR-friendly |
| Payments | Stripe | 1.5%+20p vs Optomany's 3.4%+20p; Apple/Google Pay |
| Email | Resend | Modern API, React email templates, reliable delivery |
| State | Zustand | Lightweight, persist middleware for basket |
| Hosting | Vercel | Optimised for Next.js, free tier, custom domain |
| Icons | Lucide React | Tree-shakeable, consistent, MIT licensed |

## Data Model

### Core Tables

```
stores ────────────────────────────────────────────
  ├── categories (1:many)
  │     └── products (1:many)
  │           ├── product_variants (1:many)
  │           ├── product_options (1:many)
  │           │     └── product_option_choices (1:many)
  │           └── product_addons (1:many)
  ├── customers (1:many)
  │     ├── addresses (1:many)
  │     └── marketing_consent (1:1)
  ├── orders (1:many)
  │     ├── order_items (1:many)
  │     │     ├── order_item_options (1:many)
  │     │     └── order_item_addons (1:many)
  │     └── payments (1:1)
  ├── store_hours (1:many)
  ├── discounts (1:many)
  ├── admin_users (1:many)
  ├── pos_integrations (1:many)
  ├── audit_logs (1:many)
  └── settings (1:many)
```

### Key Design Decisions

1. **Single store** — Designed for one store but schema supports multiple (store_id FK)
2. **Product variants** — Separate table for size/portion pricing (e.g., Small/Large, 7"/12")
3. **Product options** — Flexible option groups with choices (e.g., Spice Level → Mild/Medium/Hot)
4. **Order item snapshots** — `product_name`, `variant_name`, `unit_price` stored on order_items so historical orders survive product edits
5. **Delivery address snapshots** — Stored as JSONB on orders alongside FK to addresses table
6. **Audit logs** — All admin actions logged for compliance and debugging
7. **POS abstraction** — `pos_integrations` table with provider-agnostic schema; `pos_order_id` and `pos_status` on orders

## User Flows

### Customer Ordering Flow

```
Homepage → Browse Menu → Select Product → Configure (size/options/addons)
  → Add to Basket → Continue Shopping / Go to Basket
  → Checkout:
    1. Choose Collection or Delivery
    2. Enter name + email (guest or sign in)
    3. Enter delivery address (if delivery)
    4. Add allergy notes
    5. Choose payment method (card/cash)
    6. Review order
    7. Place order
  → Order Confirmation
  → Email confirmation sent
  → Track order status
```

### Admin Flow

```
Admin Login (Supabase Auth) → Dashboard
  ├── Orders: View list → Change status (pending→confirmed→preparing→ready)
  ├── Menu: View products → Toggle active/inactive
  ├── Customers: View list → Export CSV
  ├── Analytics: Revenue, orders by day, popular items
  └── Settings: Toggle delivery/collection, update pricing, pause ordering
```

### Payment Flow

```
Customer places order
  ├── Cash: Order created with payment_status=pending
  │         Payment marked as paid manually or on collection
  └── Card: Stripe PaymentIntent created
            Client confirms payment with Stripe Elements
            Stripe webhook → order.payment_status=paid, status=confirmed
            Confirmation email sent
```

## API Routes

| Route | Method | Purpose | Auth |
|-------|--------|---------|------|
| `/api/checkout` | POST | Create order + payment intent | Public |
| `/api/orders/[orderId]` | GET | Get order details | Public (by ID) |
| `/api/webhooks` | POST | Stripe webhook handler | Stripe signature |
| `/api/admin/orders` | GET | List all orders | Admin |
| `/api/admin/orders/[id]` | PATCH | Update order status | Admin |
| `/api/admin/menu` | GET/POST | Manage menu items | Admin |
| `/api/admin/customers` | GET | List customers | Admin |
| `/api/admin/stats` | GET | Dashboard statistics | Admin |
| `/api/menu` | GET | Public menu data | Public |

## POS Integration Layer

### Architecture

The POS integration layer uses a **provider pattern**:

```
Order Created → payment_status=paid
  ↓
POS Integration Service
  ├── Check active POS provider from pos_integrations table
  ├── Transform order to provider-specific format
  ├── Send to provider API
  ├── Update order.pos_status = 'sent' | 'failed'
  └── Log result to audit_logs
```

### Supported Providers (Prepared)

| Provider | API Type | Integration Method |
|----------|----------|-------------------|
| Square | REST API | Direct API call |
| SumUp | REST API | Direct API call |
| Zettle | REST API | Direct API call |
| Dojo | REST API | Direct API call |
| Lightspeed | REST API | Direct API call |
| Epos Now | REST API | Direct API call |
| Foodhub | Internal API | Migration path if staying |
| Custom | Webhook/Print | Email, HTTP webhook, or print |

### Fallback Methods

If no API integration exists:
1. **Email** — Order details emailed to restaurant
2. **Print** — Thermal printer via webhook or local print server
3. **Webhook** — POST order data to restaurant's endpoint
4. **Manual** — Admin dashboard as primary order management

## Component Tree

```
RootLayout
├── Header
│   ├── Logo
│   ├── Navigation
│   ├── Phone
│   └── BasketButton
├── [Page Content]
└── Footer

Homepage
├── HeroSection (CTA, trust signals)
├── HowItWorks (3 steps)
├── CategoryGrid
├── PopularProducts
├── TrustSection (reviews, hygiene, location, delivery)
├── HoursAndLocation
└── CTABanner

MenuPage
├── MenuHeader
├── CategoryNav (sticky, horizontal scroll)
├── SearchBar
└── CategorySections
    └── ProductGrid
        └── ProductCard
            └── ProductModal (variant/option/addon selection)

CheckoutPage
├── OrderTypeSelector (collection/delivery)
├── CustomerDetailsForm
├── DeliveryAddressForm (conditional)
├── AllergyAndInstructions
├── PaymentMethodSelector (card/cash)
└── OrderSummary (sticky sidebar)

AdminLayout
├── Sidebar (fixed, collapsible on mobile)
└── [Page Content]
    ├── DashboardPage (stat cards, charts)
    ├── OrdersPage (table with status management)
    ├── MenuPage (product table with toggle)
    ├── CustomersPage (table with CSV export)
    ├── AnalyticsPage (daily breakdown)
    └── SettingsPage (store configuration)
```
