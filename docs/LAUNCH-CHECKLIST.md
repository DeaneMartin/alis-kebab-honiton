# Launch Checklist — Ali's Kebab House

## Pre-Launch

### Domain & Hosting
- [ ] **Confirm domain ownership** — Does client own aliskebabhoniton.co.uk or does Foodhub?
- [ ] If Foodhub-owned: register new domain (e.g., aliskebab.co.uk, alishoniton.co.uk)
- [ ] If client-owned: coordinate DNS transfer
- [ ] Set up Vercel project
- [ ] Configure custom domain with SSL

### Database
- [ ] Create Supabase project
- [ ] Run migration: `npm run db:migrate`
- [ ] Verify all tables created
- [ ] Verify RLS policies working
- [ ] Run seed: `npm run db:seed`
- [ ] **Verify menu prices with client**
- [ ] Add admin user(s) to `admin_users` table

### Payments
- [ ] Create Stripe account (if client doesn't have one)
- [ ] Configure Stripe webhook endpoint: `https://aliskebabhoniton.co.uk/api/webhooks`
- [ ] Set Stripe to live mode
- [ ] Test payment flow (card, Apple Pay, Google Pay)

### Email
- [ ] Set up Resend account
- [ ] Verify sending domain
- [ ] Configure transactional email templates
- [ ] Test order confirmation emails
- [ ] Test admin notification emails

### Authentication
- [ ] Configure Supabase Auth
- [ ] Set site URL for magic link redirects
- [ ] Test magic link sign-in flow
- [ ] Create initial admin user

### Environment Variables
- [ ] Copy `.env.example` to Vercel environment variables
- [ ] Set all `NEXT_PUBLIC_` variables
- [ ] Set all secret variables (API keys, webhook secrets)
- [ ] Verify no test keys in production

### Content
- [ ] **Verify all menu items, prices, descriptions with client**
- [ ] Verify opening hours
- [ ] Verify delivery radius / postcodes
- [ ] Upload store logo and banner images
- [ ] Verify food hygiene rating display

### Design
- [ ] Desktop responsive check
- [ ] Mobile responsive check
- [ ] Check all interactive elements (buttons, modals, forms)
- [ ] Verify basket functionality (add, remove, quantity)
- [ ] Verify checkout flow end-to-end
- [ ] Check colour contrast and accessibility

### SEO
- [ ] Verify all meta titles and descriptions
- [ ] Test schema markup (Google Rich Results Test)
- [ ] Verify canonical URLs
- [ ] Check Open Graph tags
- [ ] Verify sitemap
- [ ] Set up Google Search Console
- [ ] Set up analytics (Plausible/GA)

### Legal
- [ ] Privacy policy page
- [ ] Terms of use page
- [ ] Cookie consent (if using analytics)
- [ ] GDPR compliance check
- [ ] Allergy disclaimer visible on checkout
- [ ] Contact information visible

---

## Launch Day

### Go Live
- [ ] Set `online_status = 'open'` in store settings
- [ ] Deploy to Vercel production
- [ ] Verify site loads on custom domain
- [ ] Test order from real device
- [ ] Verify payment processes correctly
- [ ] Verify confirmation emails arrive
- [ ] Verify admin dashboard shows order

### Marketing
- [ ] Announce on social media (if accounts exist)
- [ ] Update Google Business Profile with new website
- [ ] Put up in-store signage: "Order direct at [URL] — save money, support local"
- [ ] Consider launch promotion: "FIRSTORDER" 10% discount code

### Monitoring
- [ ] Monitor error logs (Vercel + Supabase)
- [ ] Monitor first orders
- [ ] Be available for support calls
- [ ] Check Stripe dashboard for successful payments

---

## Post-Launch (Week 1)

- [ ] Claim and optimise Google Business Profile
- [ ] Submit to local directories (Yell, Yelp, TripAdvisor)
- [ ] Set up review collection strategy
- [ ] Monitor Google Search Console for indexing
- [ ] Check page speed (Core Web Vitals)
- [ ] Gather client feedback
- [ ] Fix any bugs or UX issues

## Post-Launch (Month 1)

- [ ] Analyse order data (popular items, peak times)
- [ ] Set up email marketing (Resend + customer DB)
- [ ] Plan loyalty programme
- [ ] Begin POS integration if provider identified
- [ ] First blog post (SEO content)
- [ ] Review conversion rate and optimise

## Post-Launch (Month 2-3)

- [ ] Implement abandoned basket emails
- [ ] Launch loyalty programme
- [ ] Add delivery zone management
- [ ] Seasonal promotions
- [ ] Customer segmentation
- [ ] Advanced analytics and reporting

---

## Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| Domain owned by Foodhub | Medium | High | Register new domain; set up redirect from old |
| Menu prices incorrect | Medium | Medium | Verify with client before launch |
| Stripe account not set up | Low | High | Assist client with setup or use cash-only MVP |
| No admin user | Low | High | Create during deployment |
| Customer confusion (new site) | Medium | Low | In-store signage, social media announcement |
| POS integration delay | High | Low | Admin dashboard is sufficient for MVP |
| SEO ranking drop | High | Medium | Strong on-page SEO; GBP optimisation; content strategy |
| Foodhub cancellation issues | Medium | Medium | Client manages cancellation with Foodhub directly |
