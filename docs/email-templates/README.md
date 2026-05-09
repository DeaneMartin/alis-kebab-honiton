# Branded auth emails for Ali's Kebab House

Replaces the default Supabase **"Confirm Your Signup — powered by Supabase ⚡"** email with an on-brand version.

## Two files

| File | Used by Supabase template | Subject line |
|---|---|---|
| `confirm-signup.html` | **Confirm signup** — fires when a brand-new email signs up | `Welcome to Ali's Kebab House — confirm your email` |
| `magic-link.html` | **Magic Link** — fires when an existing user signs in via OTP | `Your Ali's Kebab House sign-in link` |

Both render:
- Red→saffron gradient banner
- Fraunces serif headline ("One tap and you're in 🍖")
- Pill-shaped red CTA with brand glow
- Fallback URL paste box
- Member perks block (signup only)
- Dark warm-charcoal footer with phone CTA

## How to install (5 min, one-time)

1. **Open Supabase Auth → Email Templates**
   https://supabase.com/dashboard/project/tqcdocawizgllwpkycfe/auth/templates

2. **Confirm signup template**
   - Click **Confirm signup** in the left list
   - **Subject heading:** `Welcome to Ali's Kebab House — confirm your email`
   - **Message body:** open `docs/email-templates/confirm-signup.html`, copy the whole file, paste into the body, click **Save**
   - Make sure the `{{ .ConfirmationURL }}` token is present (already in our template)

3. **Magic Link template**
   - Click **Magic Link** in the left list
   - **Subject heading:** `Your Ali's Kebab House sign-in link`
   - **Message body:** paste `docs/email-templates/magic-link.html`, click **Save**

4. (Optional) **Sender email** — currently emails come from `noreply@mail.app.supabase.io`.
   For full branding, configure custom SMTP in Project Settings → Auth → SMTP using your verified Resend domain. Until that's set up, the body still says "Ali's Kebab House" but the from-address shows Supabase. Most customers don't notice, but it's nicer once Resend is wired.

## Custom SMTP via Resend (later, when Resend Pro is in)

In Project Settings → Auth → SMTP Settings:

```
Host:     smtp.resend.com
Port:     587 (or 465 for TLS)
Username: resend
Password: re_… (your Resend API key)
Sender:   orders@aliskebabhoniton.co.uk  (must be on a verified Resend domain)
Sender name: Ali's Kebab House
```

Save → click **Send test email** to confirm.

After this, emails come from `orders@aliskebabhoniton.co.uk` instead of Supabase's noreply address.
