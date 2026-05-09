import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM = process.env.EMAIL_FROM || 'Ali\'s Kebab House <orders@aliskebabhoniton.co.uk>';
const ADMIN_EMAIL = process.env.EMAIL_ADMIN || 'owner@aliskebabhoniton.co.uk';

interface OrderConfirmationData {
  orderNumber: string;
  customerName: string;
  orderType: string;
  items: Array<{
    name: string;
    variant?: string | null;
    quantity: number;
    price: number;
    options?: string[];
  }>;
  subtotal: number;
  deliveryCharge: number;
  discountAmount: number;
  total: number;
  collectionTime?: string;
  deliveryAddress?: string;
  allergyNotes?: string;
}

export async function sendOrderConfirmation(to: string, data: OrderConfirmationData) {
  const itemsHtml = data.items.map((item) => `
    <tr>
      <td style="padding:8px 0;border-bottom:1px solid #eee">
        <strong>${item.quantity}x ${item.name}</strong>
        ${item.variant ? `<br/><span style="color:#666">${item.variant}</span>` : ''}
        ${item.options?.length ? `<br/><span style="color:#666">${item.options.join(', ')}</span>` : ''}
      </td>
      <td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right">
        £${(item.price * item.quantity).toFixed(2)}
      </td>
    </tr>
  `).join('');

  const { data: resendData, error } = await resend.emails.send({
    from: FROM,
    to,
    subject: `Order Confirmed — ${data.orderNumber}`,
    html: `
      <div style="max-width:600px;margin:0 auto;font-family:sans-serif">
        <div style="background:#DC2626;padding:24px;text-align:center">
          <h1 style="color:#fff;margin:0">Ali's Kebab House</h1>
          <p style="color:#fca5a5;margin:8px 0 0">135A High Street, Honiton, EX14 1HR</p>
        </div>
        <div style="padding:24px;background:#fff">
          <h2 style="color:#1C1917;margin:0 0 4px">Order ${data.orderNumber}</h2>
          <p style="color:#78716C;margin:0 0 24px">Thank you, ${data.customerName}!</p>

          <div style="background:#FAFAF5;border-radius:8px;padding:16px;margin-bottom:24px">
            <p style="margin:0 0 8px"><strong>Order Type:</strong> ${data.orderType === 'collection' ? 'Collection' : 'Delivery'}</p>
            ${data.collectionTime ? `<p style="margin:0 0 8px"><strong>Collection Time:</strong> ${data.collectionTime}</p>` : ''}
            ${data.deliveryAddress ? `<p style="margin:0"><strong>Delivery Address:</strong> ${data.deliveryAddress}</p>` : ''}
            ${data.allergyNotes ? `<p style="margin:8px 0 0;color:#DC2626"><strong>Allergy Note:</strong> ${data.allergyNotes}</p>` : ''}
          </div>

          <table style="width:100%;border-collapse:collapse">
            <thead>
              <tr style="border-bottom:2px solid #1C1917">
                <th style="text-align:left;padding:8px 0">Item</th>
                <th style="text-align:right;padding:8px 0">Price</th>
              </tr>
            </thead>
            <tbody>${itemsHtml}</tbody>
            <tfoot>
              <tr><td colspan="2" style="height:16px"></td></tr>
              <tr>
                <td style="color:#78716C">Subtotal</td>
                <td style="text-align:right">£${data.subtotal.toFixed(2)}</td>
              </tr>
              ${data.deliveryCharge > 0 ? `
              <tr>
                <td style="color:#78716C">Delivery Charge</td>
                <td style="text-align:right">£${data.deliveryCharge.toFixed(2)}</td>
              </tr>` : ''}
              ${data.discountAmount > 0 ? `
              <tr>
                <td style="color:#16A34A">Discount</td>
                <td style="text-align:right;color:#16A34A">-£${data.discountAmount.toFixed(2)}</td>
              </tr>` : ''}
              <tr style="border-top:2px solid #1C1917">
                <td style="padding:8px 0;font-size:18px;font-weight:bold">Total</td>
                <td style="padding:8px 0;text-align:right;font-size:18px;font-weight:bold">£${data.total.toFixed(2)}</td>
              </tr>
            </tfoot>
          </table>

          <div style="margin-top:24px;padding:16px;background:#FEF2F2;border-radius:8px;border-left:4px solid #DC2626">
            <p style="margin:0;color:#991B1B"><strong>Allergy Information:</strong> If you have any food allergies, please call us on 01404 43518 before collecting or receiving your order.</p>
          </div>
        </div>
        <div style="padding:16px;background:#1C1917;text-align:center">
          <p style="color:#78716C;margin:0;font-size:12px">Ali's Kebab House · 135A High Street, Honiton, EX14 1HR · 01404 43518</p>
        </div>
      </div>
    `,
  });

  if (error) console.error('Failed to send order confirmation:', error);
  return { data: resendData, error };
}

export async function sendAdminNotification(data: OrderConfirmationData) {
  const itemsSummary = data.items
    .map((i) => `${i.quantity}x ${i.name}${i.variant ? ` (${i.variant})` : ''}`)
    .join(', ');

  await resend.emails.send({
    from: FROM,
    to: ADMIN_EMAIL,
    subject: `🔔 New Order: ${data.orderNumber} — £${data.total.toFixed(2)}`,
    html: `
      <div style="font-family:sans-serif;max-width:500px">
        <h2 style="color:#DC2626">New Order: ${data.orderNumber}</h2>
        <p><strong>Customer:</strong> ${data.customerName}</p>
        <p><strong>Type:</strong> ${data.orderType}</p>
        <p><strong>Items:</strong> ${itemsSummary}</p>
        <p><strong>Total:</strong> £${data.total.toFixed(2)}</p>
        <p><a href="${process.env.NEXT_PUBLIC_SITE_URL}/admin/orders" style="color:#DC2626">View in Admin →</a></p>
      </div>
    `,
  });
}

export async function sendMagicLink(to: string, link: string) {
  await resend.emails.send({
    from: FROM,
    to,
    subject: 'Sign in to Ali\'s Kebab House',
    html: `
      <div style="font-family:sans-serif;max-width:500px;margin:0 auto">
        <div style="background:#DC2626;padding:20px;text-align:center">
          <h1 style="color:#fff;margin:0">Ali's Kebab House</h1>
        </div>
        <div style="padding:24px;text-align:center">
          <h2>Sign in to your account</h2>
          <p style="color:#666">Click below to sign in. This link expires in 1 hour.</p>
          <a href="${link}" style="display:inline-block;background:#DC2626;color:#fff;padding:12px 32px;border-radius:8px;text-decoration:none;margin:16px 0;font-weight:bold">
            Sign In
          </a>
          <p style="color:#999;font-size:12px">If you didn't request this, you can ignore this email.</p>
        </div>
      </div>
    `,
  });
}
