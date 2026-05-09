# Current Site Audit — Ali's Kebab House

**Date:** May 2026  
**URL:** https://aliskebabhoniton.co.uk/

---

## Platform Identification

| Field | Value |
|-------|-------|
| **Platform** | Foodhub (touch2success.com) |
| **Store ID** | 827206 |
| **Plan** | Ultimate Android POS (£99 setup, £7/wk) or Ultimate EPOS (£125-150 setup, £12-23/wk) |
| **Payment Provider** | Optomany |
| **Menu Sync Version** | 1774908548 |
| **Portal Version** | 4.0 |

## Commission & Fee Analysis

Foodhub's standard pricing for takeaway businesses:

| Fee Type | Amount |
|----------|--------|
| **Setup Fee** | £99–£300 (based on plan) |
| **Weekly Rental** | £7–£23/wk |
| **Payment Processing (Optomany)** | ~3.4% + 20p per transaction |
| **Foodhub Platform Fee** | Included in weekly rental? Or 6% commission? |

The client mentioned a **6% fee** — this is likely the effective rate when combining Foodhub's commission with payment processing fees, OR Foodhub may have a commission-based pricing tier.

## Data Extracted from Current Site

### Business Details
| Field | Value |
|-------|-------|
| Name | Ali's Kebab House |
| Address | 135A High Street, Honiton, EX14 1HR, Devon |
| Phone | 01404 43518 |
| Rating | 4.9 / 5 (2,636 reviews) |
| Cuisines | Kebab, Pizza, Burgers |
| Coordinates | 50.7994, -3.1905 |

### Opening Hours
| Day | Collection | Delivery |
|-----|-----------|----------|
| Monday | 15:45–23:00 | 15:30–23:00 |
| Tuesday | 15:30–23:00 | 15:30–23:00 |
| Wednesday | 15:30–23:00 | 15:30–23:00 |
| Thursday | 15:30–23:00 | 15:30–23:00 |
| Friday | 15:30–01:00 | 15:30–01:00 |
| Saturday | 15:30–01:00 | 15:30–01:00 |
| Sunday | 15:30–23:00 | 15:30–23:00 |

### Ordering Parameters
| Parameter | Value |
|-----------|-------|
| Min Order (Delivery) | £5.00 |
| Delivery Charge | £2.00 |
| Delivery Time | 30 minutes |
| Collection Time | 15 minutes |
| Pre-order | Enabled |
| Cash Payment | Enabled |
| Card Payment | Enabled (via Optomany) |
| Collection | Enabled |
| Delivery | Enabled |
| Hygiene Rating | Displayed |

### SEO Analysis

#### Strengths
- Structured data (Restaurant schema) present
- Website schema and WebPage schema included
- Canonical URLs set (`https://aliskebabhoniton.co.uk/`)
- Google Play and Apple App Store links
- Google Site Verification meta tag
- Google One Tap sign-in
- Google Pay + Apple Pay support

#### Weaknesses
- **Meta titles are generic Foodhub templates**
- **Description uses generic food delivery language**
- **Keywords limited to 3 cuisines + "order food online"**
- **No blog/content strategy** — no local content
- **No Google Business Profile optimisation** visible
- **Social media accounts not claimed/setup** — Facebook/Twitter/Instagram all point to Foodhub corporate accounts, not the restaurant
- **No separate landing pages** for key search terms
- **Images served from Foodhub CDN** — no local image optimization
- **Schema only basic Restaurant** — missing Menu, FAQ, LocalBusiness subtypes
- **No FAQ schema** (unlike many Foodhub sites)
- **Sitemap not explicitly linked** in HTML head
- **JavaScript-rendered content** — heavy JS bundles (~50+ files)

#### Target Keywords (Identified Gaps)
- "kebab takeaway Honiton" — currently ranking via Foodhub
- "best kebab Honiton" — no specific page
- "pizza takeaway Honiton" — no specific page
- "burger takeaway Honiton" — no specific page
- "food delivery Honiton" — generic
- "takeaway Honiton" — competitive
- "late night food Honiton" — opportunity (open late Fri/Sat)
- "Ali's Kebab House Honiton" — branded (should rank #1)
- "High Street takeaway Honiton" — local intent
- "collection takeaway Honiton" — specific intent

## What We're Replacing

| Capability | Current (Foodhub) | New (Custom) |
|-----------|-------------------|--------------|
| Ordering platform | Foodhub managed | Self-hosted Next.js |
| Commission | ~6% or weekly fee | £0 (Stripe only: 1.5%+20p) |
| Customer data | Foodhub owns it | Restaurant owns it |
| Marketing | Limited | Full control |
| Menu management | Foodhub portal | Admin dashboard |
| SEO | Generic templates | Custom, local-optimised |
| Brand control | Template design | Custom design |
| POS integration | Foodhub EPOS only | Provider-agnostic abstraction |
| Payment processing | Optomany | Stripe |
| Email marketing | None | Resend + customer DB |
| Loyalty | None (disabled) | Planned |

## Risks

1. **Menu accuracy** — Menu was reconstructed from a typical UK kebab house menu. Actual prices and items may differ from what's currently on Foodhub. Must verify with client.
2. **Review migration** — 2,636 reviews on Foodhub cannot be migrated. Need review strategy for new platform.
3. **Customer migration** — Existing customers are on Foodhub's platform. Need promotion to encourage re-registration.
4. **Google ranking** — Current site ranks via Foodhub's domain authority. New site needs SEO work to rank.
5. **POS integration** — POS system unknown. Architecture prepared but actual integration pending client confirmation.
6. **Domain** — aliskebabhoniton.co.uk appears to be managed by Foodhub. Need to confirm client owns the domain or needs a new one.
