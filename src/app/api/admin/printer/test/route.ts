import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/admin-guard';
import { loadPrinterConfig } from '@/lib/printer/print';
import { printnodeAdapter } from '@/lib/printer/adapters/printnode';
import { tcpAdapter } from '@/lib/printer/adapters/tcp';
import { webhookAdapter } from '@/lib/printer/adapters/webhook';
import { emailAdapter } from '@/lib/printer/adapters/email';
import type { KitchenTicket } from '@/lib/printer/types';

const SAMPLE_TICKET: KitchenTicket = {
  internal_order_id: '00000000-0000-0000-0000-000000000000',
  order_number: 'TEST-PRINT',
  fulfilment: 'collection',
  placed_at: new Date().toISOString(),
  ready_at: new Date(Date.now() + 15 * 60_000).toISOString(),
  customer_name: 'Test Order',
  customer_phone: '07000 000000',
  delivery_address: null,
  items: [
    { quantity: 2, name: 'Doner Kebab', variant: 'Large', options: ['Sauce: Garlic, Chilli'], addons: ['Extra meat'], notes: 'No onions' },
    { quantity: 1, name: 'Chicken Burger', variant: 'Single', options: [], addons: [], notes: null },
    { quantity: 1, name: 'Chips', variant: null, options: [], addons: [], notes: null },
  ],
  subtotal: 19.50,
  delivery_fee: 0,
  discount: 0,
  total: 19.50,
  payment_method: 'card',
  payment_status: 'paid',
  payment_label: 'PAID by card (TEST)',
  allergy_note: 'Test allergy note — peanuts',
  notes: null,
};

const ADAPTERS = { printnode: printnodeAdapter, tcp: tcpAdapter, webhook: webhookAdapter, email: emailAdapter };

export async function POST() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const cfg = await loadPrinterConfig(admin.storeId);
  if (!cfg) {
    return NextResponse.json({ error: 'Printer not configured' }, { status: 400 });
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const adapter = (ADAPTERS as any)[cfg.provider];
  if (!adapter) return NextResponse.json({ error: `Unknown provider ${cfg.provider}` }, { status: 400 });

  const result = await adapter.print(SAMPLE_TICKET, cfg);
  return NextResponse.json(result, { status: result.ok ? 200 : 500 });
}
