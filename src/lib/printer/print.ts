import { supabaseAdmin } from '@/lib/supabase/admin';
import { printnodeAdapter } from './adapters/printnode';
import { tcpAdapter } from './adapters/tcp';
import { webhookAdapter } from './adapters/webhook';
import { emailAdapter } from './adapters/email';
import type { KitchenTicket, PrinterAdapter, PrinterConfig, PrintResult } from './types';

const ADAPTERS: Record<string, PrinterAdapter> = {
  printnode: printnodeAdapter,
  tcp: tcpAdapter,
  webhook: webhookAdapter,
  email: emailAdapter,
};

const PRINTER_SETTING_KEY = 'kitchen_printer_config';

/**
 * Load the printer config from the `settings` table. Returns null if the
 * provider is `disabled` or no config row exists.
 */
export async function loadPrinterConfig(storeId: string): Promise<PrinterConfig | null> {
  const { data } = await supabaseAdmin
    .from('settings')
    .select('setting_value')
    .eq('store_id', storeId)
    .eq('setting_key', PRINTER_SETTING_KEY)
    .maybeSingle();

  if (!data?.setting_value) return null;
  try {
    const cfg = JSON.parse(data.setting_value) as PrinterConfig;
    if (cfg.provider === 'disabled') return null;
    return cfg;
  } catch {
    return null;
  }
}

export async function savePrinterConfig(storeId: string, cfg: PrinterConfig): Promise<void> {
  await supabaseAdmin
    .from('settings')
    .upsert(
      {
        store_id: storeId,
        setting_key: PRINTER_SETTING_KEY,
        setting_value: JSON.stringify(cfg),
      },
      { onConflict: 'store_id,setting_key' }
    );
}

/**
 * Build a KitchenTicket from an internal order id (joins items + options + addons).
 */
export async function buildTicket(orderId: string): Promise<KitchenTicket | null> {
  const { data: order } = await supabaseAdmin
    .from('orders')
    .select('*, store:stores(name, collection_time_min, delivery_time_min), items:order_items(*, options:order_item_options(*), addons:order_item_addons(*))')
    .eq('id', orderId)
    .single();

  if (!order) return null;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const orderAny = order as any;

  const placedAt = orderAny.created_at;
  const placedDate = new Date(placedAt);
  const minsToReady = orderAny.order_type === 'delivery'
    ? orderAny.store?.delivery_time_min ?? 30
    : orderAny.store?.collection_time_min ?? 15;
  const readyAt = new Date(placedDate.getTime() + minsToReady * 60_000).toISOString();

  let deliveryAddress: string | null = null;
  if (orderAny.delivery_address_snapshot) {
    try {
      const addr = typeof orderAny.delivery_address_snapshot === 'string'
        ? JSON.parse(orderAny.delivery_address_snapshot)
        : orderAny.delivery_address_snapshot;
      deliveryAddress = [addr.line1, addr.line2, addr.town, addr.postcode]
        .filter(Boolean).join(', ');
    } catch { /* ignore */ }
  }

  const items = (orderAny.items || []).map((it: Record<string, unknown>) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const itAny = it as any;
    return {
      quantity: itAny.quantity,
      name: itAny.product_name,
      variant: itAny.variant_name,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      options: (itAny.options || []).map((o: any) => `${o.option_name}: ${o.choice_name}`),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      addons: (itAny.addons || []).map((a: any) =>
        a.quantity > 1 ? `${a.addon_name} (${a.quantity}×)` : a.addon_name
      ),
      notes: itAny.special_instructions,
    };
  });

  const paymentLabel =
    orderAny.payment_method === 'cash'
      ? `CASH on ${orderAny.order_type === 'delivery' ? 'delivery' : 'collection'}`
      : orderAny.payment_status === 'paid'
        ? 'PAID by card'
        : 'CARD pending';

  return {
    internal_order_id: orderAny.id,
    order_number: orderAny.order_number,
    fulfilment: orderAny.order_type,
    placed_at: placedAt,
    ready_at: readyAt,
    customer_name: orderAny.customer_name,
    customer_phone: orderAny.customer_phone,
    delivery_address: deliveryAddress,
    items,
    subtotal: Number(orderAny.subtotal),
    delivery_fee: Number(orderAny.delivery_charge),
    discount: Number(orderAny.discount_amount),
    total: Number(orderAny.total),
    payment_method: orderAny.payment_method,
    payment_status: orderAny.payment_status,
    payment_label: paymentLabel,
    allergy_note: orderAny.allergy_notes,
    notes: orderAny.special_instructions,
  };
}

/**
 * Main entry point: fetch config, build ticket, dispatch to adapter, log result.
 * Returns the result; failures do NOT throw — caller should treat as best-effort.
 */
export async function printOrderTicket(storeId: string, orderId: string): Promise<PrintResult> {
  const cfg = await loadPrinterConfig(storeId);
  if (!cfg) {
    return { ok: true, provider: 'disabled', message: 'Kitchen printing not configured' };
  }

  const adapter = ADAPTERS[cfg.provider];
  if (!adapter) {
    return { ok: false, provider: cfg.provider, message: `Unknown printer provider: ${cfg.provider}` };
  }

  const ticket = await buildTicket(orderId);
  if (!ticket) return { ok: false, provider: cfg.provider, message: 'Order not found' };

  let result: PrintResult;
  try {
    result = await adapter.print(ticket, cfg);
  } catch (err) {
    result = { ok: false, provider: cfg.provider, message: err instanceof Error ? err.message : 'Adapter threw' };
  }

  // Audit log (best-effort)
  try {
    await supabaseAdmin.from('audit_logs').insert({
      store_id: storeId,
      action: 'printer.print',
      entity_type: 'order',
      entity_id: orderId,
      new_values: {
        provider: cfg.provider,
        ok: result.ok,
        message: result.message,
      },
    });
  } catch { /* non-fatal */ }

  return result;
}
