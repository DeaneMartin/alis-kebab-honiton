import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { validateDiscount, computeDiscountAmount } from '@/lib/discounts';

export async function POST(req: NextRequest) {
  try {
    const { code, subtotal } = await req.json();
    if (!code || typeof subtotal !== 'number') {
      return NextResponse.json({ error: 'Missing code or subtotal' }, { status: 400 });
    }

    const { data: store } = await supabaseAdmin.from('stores').select('id').limit(1).single();
    if (!store) return NextResponse.json({ error: 'Store not found' }, { status: 500 });

    const { discount, error } = await validateDiscount(store.id, code, subtotal);
    if (error || !discount) {
      return NextResponse.json({ error: error || 'Invalid code' }, { status: 400 });
    }

    return NextResponse.json({
      code: discount.code,
      description: discount.description,
      discountAmount: computeDiscountAmount(discount, subtotal),
    });
  } catch (err) {
    console.error('Discount validation error:', err);
    return NextResponse.json({ error: 'Validation failed' }, { status: 500 });
  }
}
