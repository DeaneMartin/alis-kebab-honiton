import { supabaseAdmin } from '@/lib/supabase/admin';

export interface Discount {
  id: string;
  code: string;
  description: string | null;
  discount_type: 'percentage' | 'fixed';
  value: number;
  min_order_value: number | null;
  max_uses: number | null;
  used_count: number;
  starts_at: string | null;
  expires_at: string | null;
  is_active: boolean;
}

export function computeDiscountAmount(d: Discount, subtotal: number): number {
  const raw = d.discount_type === 'percentage' ? (subtotal * Number(d.value)) / 100 : Number(d.value);
  return Math.min(subtotal, Math.round(raw * 100) / 100);
}

export async function validateDiscount(
  storeId: string,
  code: string,
  subtotal: number
): Promise<{ discount?: Discount; error?: string }> {
  if (!code) return { error: 'No discount code provided' };

  const { data, error } = await supabaseAdmin
    .from('discounts')
    .select('*')
    .eq('store_id', storeId)
    .ilike('code', code.trim())
    .single();

  if (error || !data) return { error: 'Invalid discount code' };

  const d = data as Discount;
  if (!d.is_active) return { error: 'This discount is no longer active' };

  const now = Date.now();
  if (d.starts_at && new Date(d.starts_at).getTime() > now) {
    return { error: 'This discount is not active yet' };
  }
  if (d.expires_at && new Date(d.expires_at).getTime() < now) {
    return { error: 'This discount has expired' };
  }
  if (d.max_uses != null && d.used_count >= d.max_uses) {
    return { error: 'This discount has reached its usage limit' };
  }
  if (d.min_order_value != null && subtotal < Number(d.min_order_value)) {
    return {
      error: `Minimum order of £${Number(d.min_order_value).toFixed(2)} required for this code`,
    };
  }

  return { discount: d };
}
