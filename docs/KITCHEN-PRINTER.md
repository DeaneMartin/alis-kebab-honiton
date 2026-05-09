# Kitchen printer — full reference

The chef gets a paper ticket the moment a paid order arrives. This doc covers
how it works, how to set it up, and how to switch printers later.

## How it fires

```
Customer pays                                                        ↓
                                                                     ↓
                         CASH ────────► /api/checkout ──► auto-print
                                                                     ↓
                         CARD ──► Stripe webhook (paid) ──► auto-print
                                                                     ↓
                                                              Adapter
                                                              dispatches
                                                                     ↓
                                                              Paper ticket
                                                              comes out the
                                                              kitchen printer
```

The admin orders screen also has a 🖨️ button next to every order to **re-print**
on demand (e.g. after a paper jam).

## Adapters (pick one)

The settings live in `settings.setting_value` keyed `kitchen_printer_config`,
saved + loaded by [src/lib/printer/print.ts](../src/lib/printer/print.ts).
Configure via `/admin/printer` in the dashboard.

### 1. PrintNode (recommended — the no-IT-person option)

- Sign up at [printnode.com](https://www.printnode.com/) — free tier covers a
  small takeaway easily.
- Install the PrintNode client app on a Mac/PC at the shop. Plug a USB or
  Bluetooth thermal printer in. The client app shows up in their dashboard.
- Get an **API key** from
  [app.printnode.com/account/api](https://app.printnode.com/account/api).
- Find the **printer ID** by calling
  `GET https://api.printnode.com/printers` with your API key.
- In `/admin/printer` set provider = PrintNode, paste the key + ID, click
  **Save**, then **Send test ticket** → paper comes out.
- Implementation: [src/lib/printer/adapters/printnode.ts](../src/lib/printer/adapters/printnode.ts) —
  POSTs base64-encoded ESC/POS bytes via PrintNode's HTTPS API.

### 2. Direct network printer (TCP / port 9100)

- Almost every Epson TM-* / Star TSP / generic ESC/POS thermal printer
  exposes raw printing on TCP port 9100.
- The host needs to be reachable from the website server. Local LAN only
  works if the server is on the same network — usually you'd route through a
  Cloudflare Tunnel, Tailscale Funnel, or similar.
- In `/admin/printer` set provider = TCP, host + port, save, test print.
- Implementation: [src/lib/printer/adapters/tcp.ts](../src/lib/printer/adapters/tcp.ts) —
  opens a raw socket and writes ESC/POS bytes.

### 3. Webhook (the universal escape hatch)

- POST a JSON payload to any URL the restaurant controls. The payload contains
  the ticket as **plain text**, **HTML**, and **base64 ESC/POS bytes** — the
  receiver picks whichever they want to forward.
- Use cases: Make / Zapier / n8n / a Raspberry Pi listener / a custom service.
- In `/admin/printer` set provider = Webhook, paste the URL (and optionally a
  bearer token), save, test print.
- Implementation: [src/lib/printer/adapters/webhook.ts](../src/lib/printer/adapters/webhook.ts).

### 4. Email fallback

- Sends the formatted ticket to a kitchen email address (HTML + plain text).
  The kitchen tablet / staff PC reads it and prints manually.
- Slowest option, but works without any printer hardware.
- Requires `RESEND_API_KEY` set in the environment.
- Implementation: [src/lib/printer/adapters/email.ts](../src/lib/printer/adapters/email.ts).

## Ticket format

Built by [src/lib/printer/format.ts](../src/lib/printer/format.ts). Three
representations are produced from the same `KitchenTicket` object:

- **Plain text** — used for webhook payloads + email plain-text part.
- **HTML** — used for emails (kitchen tablet preview).
- **ESC/POS bytes** — used for PrintNode + TCP. Honours bold, double-size,
  centre-align, underline, paper cut.

Layout (80mm / 42 chars):

```
==========================================
            ALI'S KEBAB HOUSE
       135A High Street, Honiton
              01404 43518
==========================================

               COLLECTION
              #AKH-260502-0001

Placed:  2 May 2026, 18:42
Ready:   2 May 2026, 18:57

John Smith
Phone: 07123 456789

==========================================
              !! ALLERGY !!
              Peanut allergy
==========================================

------------------------------------------
2x Doner Kebab
   [Large]
   Sauce: Garlic, Chilli
   + Extra meat
   ** No onions

1x Chicken Burger
   [Single]

1x Chips
------------------------------------------
Subtotal                            £19.50
Delivery                             £0.00
TOTAL                               £19.50

           PAID by card

           #AKH-260502-0001
==========================================
                                  [paper cut]
```

The allergy note prints in **double-size bold centred** — impossible to miss
in a busy kitchen.

## Manual re-print + audit trail

- Admin dashboard → Orders → 🖨️ icon. POSTs to
  `/api/admin/orders/[id]/print`. Returns `{ ok, message }`.
- Every print attempt is logged to `audit_logs` with
  `action='printer.print'` + the provider + ok/message.

## Test print

In `/admin/printer`, click **Send test ticket** — a synthetic order with two
items, an allergy note, and a special instruction is dispatched through the
configured adapter. Useful when validating a new printer / API key.

## Switching providers

Just change the provider in `/admin/printer`. The previous provider's settings
remain in the JSON blob (so you can switch back without retyping), but only the
selected provider's adapter runs.

## When auto-print is *not* triggered

- Cancelled / rejected orders (we don't reprint cancellations).
- Orders where `kitchen_printer_config.provider` is `disabled` or unset.
- The webhook + cash flows are wrapped in `try/catch` — a printer outage **never
  rolls back the order**. The customer's payment + order row are committed
  before the print attempt. Failure is logged to `audit_logs`.

## Files

- [src/lib/printer/types.ts](../src/lib/printer/types.ts) — `KitchenTicket`, `PrinterConfig`, `PrinterAdapter`
- [src/lib/printer/format.ts](../src/lib/printer/format.ts) — text / HTML / ESC-POS
- [src/lib/printer/adapters/printnode.ts](../src/lib/printer/adapters/printnode.ts)
- [src/lib/printer/adapters/tcp.ts](../src/lib/printer/adapters/tcp.ts)
- [src/lib/printer/adapters/webhook.ts](../src/lib/printer/adapters/webhook.ts)
- [src/lib/printer/adapters/email.ts](../src/lib/printer/adapters/email.ts)
- [src/lib/printer/print.ts](../src/lib/printer/print.ts) — orchestrator + `buildTicket(orderId)`
- [src/app/api/admin/printer/route.ts](../src/app/api/admin/printer/route.ts) — GET / PATCH config
- [src/app/api/admin/printer/test/route.ts](../src/app/api/admin/printer/test/route.ts) — POST: send a sample
- [src/app/api/admin/orders/[id]/print/route.ts](../src/app/api/admin/orders/[id]/print/route.ts) — POST: re-print
- [src/app/admin/printer/page.tsx](../src/app/admin/printer/page.tsx) — settings UI
