import type { POSAdapter, POSOrder, POSResult } from '../types';

/**
 * Manual adapter — no integration. Used as the safe default when no POS is
 * configured. Marks the order as awaiting manual handling so kitchen staff see
 * it in the admin dashboard but no external system is contacted.
 */
export const manualAdapter: POSAdapter = {
  provider: 'manual',
  async push(order: POSOrder): Promise<POSResult> {
    return {
      ok: true,
      pos_order_id: null,
      pos_status: 'pending',
      message: `Order ${order.order_number} queued for manual handling`,
    };
  },
};
