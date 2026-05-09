/**
 * Provider-agnostic POS types. The internal order is always converted to a
 * POSOrder before being handed to an adapter.
 */

export type POSProvider =
  | 'manual'
  | 'webhook'
  | 'square'
  | 'sumup'
  | 'zettle'
  | 'dojo'
  | 'lightspeed'
  | 'eposnow'
  | 'foodhub'
  | 'custom';

export interface POSLineItem {
  product_id: string;
  product_name: string;
  variant_name?: string | null;
  quantity: number;
  unit_price: number;
  line_total: number;
  options?: Array<{ name: string; choice: string; price_adjustment: number }>;
  addons?: Array<{ name: string; price: number; quantity: number }>;
  notes?: string | null;
}

export interface POSOrder {
  internal_order_id: string;
  order_number: string;
  fulfilment: 'collection' | 'delivery';
  customer: { name: string; email: string; phone?: string | null };
  delivery_address?: Record<string, unknown> | null;
  items: POSLineItem[];
  subtotal: number;
  delivery_fee: number;
  discount_total: number;
  total: number;
  currency: 'GBP';
  notes?: string | null;
  allergy_note?: string | null;
  payment_status: 'pending' | 'paid' | 'failed';
  payment_method: 'card' | 'cash' | 'wallet';
  created_at: string;
}

export interface POSResult {
  ok: boolean;
  pos_order_id?: string | null;
  pos_status: 'pending' | 'sent' | 'failed' | 'acknowledged';
  message?: string;
  raw?: unknown;
}

export interface POSAdapter {
  provider: POSProvider;
  push(order: POSOrder, config: POSAdapterConfig): Promise<POSResult>;
}

export interface POSAdapterConfig {
  api_key?: string | null;
  api_endpoint?: string | null;
  location_id?: string | null;
  webhook_url?: string | null;
  settings?: Record<string, unknown>;
}
