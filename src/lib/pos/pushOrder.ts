import { supabaseAdmin } from '@/lib/supabase/admin';
import { manualAdapter } from './adapters/manual';
import { webhookAdapter } from './adapters/webhook';
import type { POSAdapter, POSAdapterConfig, POSOrder, POSResult } from './types';

const ADAPTERS: Record<string, POSAdapter> = {
  manual: manualAdapter,
  webhook: webhookAdapter,
  // square / sumup / zettle / dojo etc. plug in here as they're built.
};

/**
 * Look up the active POS integration for the store, hand the order to the
 * matching adapter, log the attempt, and update the order's pos_* fields.
 */
export async function pushOrderToPOS(
  storeId: string,
  internalOrderId: string,
  order: POSOrder
): Promise<POSResult> {
  const { data: integration } = await supabaseAdmin
    .from('pos_integrations')
    .select('*')
    .eq('store_id', storeId)
    .eq('is_active', true)
    .maybeSingle();

  const provider = integration?.provider ?? 'manual';
  const adapter = ADAPTERS[provider] ?? manualAdapter;

  const config: POSAdapterConfig = {
    api_key: integration?.api_key_encrypted ?? null,
    api_endpoint: integration?.api_endpoint ?? null,
    location_id: integration?.location_id ?? null,
    webhook_url: (integration?.settings as { webhook_url?: string } | null)?.webhook_url ?? null,
    settings: (integration?.settings as Record<string, unknown>) ?? {},
  };

  let result: POSResult;
  try {
    result = await adapter.push(order, config);
  } catch (err) {
    result = {
      ok: false,
      pos_status: 'failed',
      message: err instanceof Error ? err.message : 'Adapter threw',
    };
  }

  // Update the order with the result
  await supabaseAdmin
    .from('orders')
    .update({
      pos_order_id: result.pos_order_id ?? null,
      pos_status: result.pos_status,
    })
    .eq('id', internalOrderId);

  // Best-effort audit log — table may not exist on bare-bones installs
  try {
    await supabaseAdmin.from('audit_logs').insert({
      store_id: storeId,
      action: 'pos.push',
      entity_type: 'order',
      entity_id: internalOrderId,
      new_values: {
        provider,
        ok: result.ok,
        pos_status: result.pos_status,
        message: result.message,
      },
    });
  } catch { /* non-fatal */ }

  return result;
}

/**
 * Build the canonical POSOrder from the internal order rows.
 */
export async function buildPOSOrder(orderId: string): Promise<POSOrder | null> {
  const { data: order } = await supabaseAdmin
    .from('orders')
    .select('*, items:order_items(*, options:order_item_options(*), addons:order_item_addons(*))')
    .eq('id', orderId)
    .single();

  if (!order) return null;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const items = (order.items || []).map((it: any) => ({
    product_id: it.product_id,
    product_name: it.product_name,
    variant_name: it.variant_name,
    quantity: it.quantity,
    unit_price: Number(it.unit_price),
    line_total: Number(it.total_price),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    options: (it.options || []).map((o: any) => ({
      name: o.option_name,
      choice: o.choice_name,
      price_adjustment: Number(o.price_adjustment) || 0,
    })),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    addons: (it.addons || []).map((a: any) => ({
      name: a.addon_name,
      price: Number(a.price),
      quantity: a.quantity,
    })),
    notes: it.special_instructions,
  }));

  return {
    internal_order_id: order.id,
    order_number: order.order_number,
    fulfilment: order.order_type,
    customer: {
      name: order.customer_name,
      email: order.customer_email,
      phone: order.customer_phone,
    },
    delivery_address: order.delivery_address_snapshot
      ? typeof order.delivery_address_snapshot === 'string'
        ? JSON.parse(order.delivery_address_snapshot)
        : order.delivery_address_snapshot
      : null,
    items,
    subtotal: Number(order.subtotal),
    delivery_fee: Number(order.delivery_charge),
    discount_total: Number(order.discount_amount),
    total: Number(order.total),
    currency: 'GBP',
    notes: order.special_instructions,
    allergy_note: order.allergy_notes,
    payment_status: order.payment_status,
    payment_method: order.payment_method,
    created_at: order.created_at,
  };
}
