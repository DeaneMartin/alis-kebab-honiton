import type { KitchenTicket } from './types';

/**
 * Format a kitchen ticket into:
 *   - plain text (preview, webhook payload, email plain part)
 *   - HTML       (email pretty part)
 *   - ESC/POS bytes (PrintNode, TCP)
 *
 * ESC/POS reference: https://reference.epson-biz.com/modules/ref_escpos/
 */

const STORE_DEFAULT = "ALI'S KEBAB HOUSE";
const STORE_ADDR = '135A High Street, Honiton';
const STORE_PHONE = '01404 43518';

// ---------------------------------------------------------------------------
// Plain text
// ---------------------------------------------------------------------------

export function formatTextTicket(t: KitchenTicket, width = 42, header = STORE_DEFAULT): string {
  const hr = '-'.repeat(width);
  const dhr = '='.repeat(width);
  const center = (s: string) => {
    if (s.length >= width) return s;
    const pad = Math.floor((width - s.length) / 2);
    return ' '.repeat(pad) + s;
  };
  const right = (s: string) => s.padStart(width);
  const lr = (l: string, r: string) => l + ' '.repeat(Math.max(1, width - l.length - r.length)) + r;
  const wrap = (s: string, indent = 4): string[] => {
    const max = width - indent;
    const out: string[] = [];
    let line = '';
    for (const word of s.split(/\s+/)) {
      if ((line + ' ' + word).trim().length > max) {
        out.push(' '.repeat(indent) + line.trim());
        line = word;
      } else {
        line = (line + ' ' + word).trim();
      }
    }
    if (line) out.push(' '.repeat(indent) + line.trim());
    return out;
  };

  const lines: string[] = [];
  lines.push(dhr);
  lines.push(center(header));
  lines.push(center(STORE_ADDR));
  lines.push(center(STORE_PHONE));
  lines.push(dhr);
  lines.push('');
  lines.push(center(`*** ${t.fulfilment.toUpperCase()} ***`));
  lines.push(center(`#${t.order_number}`));
  lines.push('');

  const placed = new Date(t.placed_at);
  lines.push(`Placed:  ${placed.toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}`);
  if (t.ready_at) {
    const ready = new Date(t.ready_at);
    lines.push(`Ready:   ${ready.toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}`);
  }
  lines.push('');

  lines.push(`Name:    ${t.customer_name}`);
  if (t.customer_phone) lines.push(`Phone:   ${t.customer_phone}`);
  if (t.delivery_address) {
    lines.push('');
    lines.push('Delivery to:');
    for (const l of wrap(t.delivery_address, 2)) lines.push(l);
  }

  if (t.allergy_note) {
    lines.push('');
    lines.push(dhr);
    lines.push(center('!! ALLERGY NOTE !!'));
    for (const l of wrap(t.allergy_note, 2)) lines.push(l);
    lines.push(dhr);
  }

  lines.push('');
  lines.push(hr);
  for (const it of t.items) {
    lines.push(`${String(it.quantity).padEnd(3)}${it.name}`);
    if (it.variant) lines.push(`   [${it.variant}]`);
    for (const opt of it.options || []) lines.push(`   ${opt}`);
    for (const a of it.addons || []) lines.push(`   + ${a}`);
    if (it.notes) {
      for (const l of wrap(`** ${it.notes}`, 3)) lines.push(l);
    }
    lines.push('');
  }
  lines.push(hr);

  const money = (n: number) => `£${n.toFixed(2)}`;
  lines.push(lr('Subtotal', money(t.subtotal)));
  if (t.delivery_fee > 0) lines.push(lr('Delivery', money(t.delivery_fee)));
  if (t.discount > 0) lines.push(lr('Discount', `-${money(t.discount)}`));
  lines.push(lr('TOTAL', money(t.total)));
  lines.push('');
  lines.push(center(t.payment_label));
  lines.push('');
  lines.push(center(`#${t.order_number}`));
  lines.push(dhr);
  lines.push('');
  lines.push('');
  lines.push('');

  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// ESC/POS bytes  (returns Uint8Array, base64-encoded for PrintNode)
// ---------------------------------------------------------------------------

const ESC = 0x1b;
const GS = 0x1d;

const concat = (parts: (number | number[] | Uint8Array | string)[]): Uint8Array => {
  const bufs: Uint8Array[] = [];
  for (const p of parts) {
    if (typeof p === 'number') bufs.push(new Uint8Array([p]));
    else if (typeof p === 'string') bufs.push(new TextEncoder().encode(p));
    else if (p instanceof Uint8Array) bufs.push(p);
    else bufs.push(new Uint8Array(p));
  }
  const total = bufs.reduce((s, b) => s + b.length, 0);
  const out = new Uint8Array(total);
  let off = 0;
  for (const b of bufs) { out.set(b, off); off += b.length; }
  return out;
};

const init = () => [ESC, 0x40];                        // ESC @
const cut = () => [GS, 0x56, 0x00];                    // GS V 0
const lf = (n = 1) => Array(n).fill(0x0a);
const alignCenter = () => [ESC, 0x61, 0x01];
const alignLeft = () => [ESC, 0x61, 0x00];
const boldOn = () => [ESC, 0x45, 0x01];
const boldOff = () => [ESC, 0x45, 0x00];
const doubleOn = () => [GS, 0x21, 0x11];               // double width + height
const doubleOff = () => [GS, 0x21, 0x00];
const underlineOn = () => [ESC, 0x2d, 0x01];
const underlineOff = () => [ESC, 0x2d, 0x00];

export function formatEscPos(t: KitchenTicket, paperWidth = 42, header = STORE_DEFAULT): Uint8Array {
  const hr = '-'.repeat(paperWidth) + '\n';
  const lr = (l: string, r: string) => l + ' '.repeat(Math.max(1, paperWidth - l.length - r.length)) + r + '\n';

  const parts: (number | number[] | Uint8Array | string)[] = [];
  parts.push(init());

  // Header (centered, bold, big)
  parts.push(alignCenter(), boldOn(), doubleOn());
  parts.push(header + '\n');
  parts.push(doubleOff(), boldOff());
  parts.push(STORE_ADDR + '\n');
  parts.push(STORE_PHONE + '\n');
  parts.push(lf());

  // Order type + number — extra big
  parts.push(boldOn(), doubleOn());
  parts.push(t.fulfilment.toUpperCase() + '\n');
  parts.push('#' + t.order_number + '\n');
  parts.push(doubleOff(), boldOff());
  parts.push(lf());

  // Times
  parts.push(alignLeft());
  const placed = new Date(t.placed_at);
  parts.push(`Placed:  ${placed.toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}\n`);
  if (t.ready_at) {
    const ready = new Date(t.ready_at);
    parts.push(`Ready:   ${ready.toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}\n`);
  }
  parts.push(lf());

  // Customer
  parts.push(boldOn(), `${t.customer_name}\n`, boldOff());
  if (t.customer_phone) parts.push(`Phone: ${t.customer_phone}\n`);
  if (t.delivery_address) parts.push(`Address: ${t.delivery_address}\n`);

  // Allergy — big and bold
  if (t.allergy_note) {
    parts.push(lf());
    parts.push(alignCenter(), boldOn(), doubleOn());
    parts.push('!! ALLERGY !!\n');
    parts.push(doubleOff());
    parts.push(t.allergy_note + '\n');
    parts.push(boldOff(), alignLeft());
  }

  // Items
  parts.push(lf(), hr);
  for (const it of t.items) {
    parts.push(boldOn());
    parts.push(`${it.quantity}x ${it.name}\n`);
    parts.push(boldOff());
    if (it.variant) parts.push(`   [${it.variant}]\n`);
    for (const opt of it.options || []) parts.push(`   ${opt}\n`);
    for (const a of it.addons || []) parts.push(`   + ${a}\n`);
    if (it.notes) {
      parts.push(underlineOn(), `   ** ${it.notes}\n`, underlineOff());
    }
    parts.push(lf());
  }
  parts.push(hr);

  // Totals
  const money = (n: number) => `£${n.toFixed(2)}`;
  parts.push(lr('Subtotal', money(t.subtotal)));
  if (t.delivery_fee > 0) parts.push(lr('Delivery', money(t.delivery_fee)));
  if (t.discount > 0) parts.push(lr('Discount', `-${money(t.discount)}`));
  parts.push(boldOn(), doubleOn());
  parts.push(lr('TOTAL', money(t.total)));
  parts.push(doubleOff(), boldOff());

  parts.push(lf());
  parts.push(alignCenter(), boldOn(), `${t.payment_label}\n`, boldOff(), alignLeft());

  parts.push(lf(2));
  parts.push(alignCenter());
  parts.push(`#${t.order_number}\n`);
  parts.push(alignLeft());

  parts.push(lf(4));
  parts.push(cut());

  return concat(parts);
}

export function escPosBase64(t: KitchenTicket, paperWidth = 42, header = STORE_DEFAULT): string {
  const bytes = formatEscPos(t, paperWidth, header);
  return Buffer.from(bytes).toString('base64');
}

// ---------------------------------------------------------------------------
// HTML (email)
// ---------------------------------------------------------------------------

export function formatHtmlTicket(t: KitchenTicket, header = STORE_DEFAULT): string {
  const money = (n: number) => `£${n.toFixed(2)}`;
  const placed = new Date(t.placed_at);
  const itemRows = t.items.map((it) => {
    const sub = [
      it.variant ? `[${it.variant}]` : null,
      ...(it.options || []),
      ...(it.addons || []).map((a) => `+ ${a}`),
    ].filter(Boolean).join(' · ');
    return `
      <tr>
        <td style="padding:8px 0;border-bottom:1px solid #eee;vertical-align:top">
          <strong>${it.quantity}× ${escapeHtml(it.name)}</strong>
          ${sub ? `<br/><span style="color:#666;font-size:13px">${escapeHtml(sub)}</span>` : ''}
          ${it.notes ? `<br/><span style="color:#b91c1c;font-size:13px"><strong>** ${escapeHtml(it.notes)}</strong></span>` : ''}
        </td>
      </tr>`;
  }).join('');

  return `
  <div style="font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;max-width:480px;margin:0 auto;background:#fff;border:2px solid #111;padding:24px">
    <h1 style="text-align:center;margin:0 0 4px;font-size:24px;letter-spacing:1px">${escapeHtml(header)}</h1>
    <p style="text-align:center;margin:0;color:#444;font-size:13px">${STORE_ADDR}</p>
    <p style="text-align:center;margin:0 0 12px;color:#444;font-size:13px">${STORE_PHONE}</p>
    <hr style="border:none;border-top:2px solid #111;margin:8px 0"/>
    <h2 style="text-align:center;margin:6px 0;font-size:22px">${t.fulfilment.toUpperCase()}</h2>
    <h2 style="text-align:center;margin:0 0 8px;font-size:20px">#${t.order_number}</h2>
    <p style="margin:8px 0 0"><strong>Placed:</strong> ${placed.toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</p>
    <p style="margin:0"><strong>Customer:</strong> ${escapeHtml(t.customer_name)}</p>
    ${t.customer_phone ? `<p style="margin:0"><strong>Phone:</strong> ${escapeHtml(t.customer_phone)}</p>` : ''}
    ${t.delivery_address ? `<p style="margin:0"><strong>Delivery:</strong> ${escapeHtml(t.delivery_address)}</p>` : ''}
    ${t.allergy_note ? `<div style="margin:12px 0;padding:8px 12px;background:#fef3c7;border-left:4px solid #b91c1c;font-weight:bold">!! ALLERGY: ${escapeHtml(t.allergy_note)}</div>` : ''}
    <hr style="border:none;border-top:1px solid #ccc;margin:12px 0"/>
    <table style="width:100%;border-collapse:collapse">${itemRows}</table>
    <hr style="border:none;border-top:1px solid #ccc;margin:12px 0"/>
    <p style="margin:0;display:flex;justify-content:space-between"><span>Subtotal</span><span>${money(t.subtotal)}</span></p>
    ${t.delivery_fee > 0 ? `<p style="margin:0;display:flex;justify-content:space-between"><span>Delivery</span><span>${money(t.delivery_fee)}</span></p>` : ''}
    ${t.discount > 0 ? `<p style="margin:0;display:flex;justify-content:space-between;color:#15803d"><span>Discount</span><span>-${money(t.discount)}</span></p>` : ''}
    <p style="margin:8px 0 0;display:flex;justify-content:space-between;font-size:18px"><strong>TOTAL</strong><strong>${money(t.total)}</strong></p>
    <p style="text-align:center;margin:16px 0 0;font-weight:bold;font-size:16px">${escapeHtml(t.payment_label)}</p>
  </div>`;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
