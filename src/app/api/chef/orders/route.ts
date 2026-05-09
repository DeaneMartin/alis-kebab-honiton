import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const { data: store } = await supabaseAdmin
      .from('stores')
      .select('id')
      .limit(1)
      .single();

    if (!store) return NextResponse.json({ orders: [] });

    const { data: orders } = await supabaseAdmin
      .from('orders')
      .select('id, order_number, status, order_type, customer_name, total, allergy_notes, special_instructions, created_at')
      .eq('store_id', store.id)
      .in('status', ['pending', 'confirmed', 'preparing', 'ready'])
      .order('created_at', { ascending: true })
      .limit(50);

    if (!orders?.length) return NextResponse.json({ orders: [] });

    const { data: items } = await supabaseAdmin
      .from('order_items')
      .select('id, order_id, product_name, variant_name, quantity, total_price')
      .in('order_id', orders.map(o => o.id));

    const map: Record<string, any[]> = {};
    items?.forEach(i => {
      if (!map[i.order_id]) map[i.order_id] = [];
      map[i.order_id].push(i);
    });

    return NextResponse.json({
      orders: orders.map(o => ({ ...o, items: map[o.id] || [] })),
    });
  } catch {
    return NextResponse.json({ orders: [] });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { orderId, status } = await req.json();
    if (!orderId || !status) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    }

    const validStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'collected', 'out_for_delivery', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    const { error } = await supabaseAdmin
      .from('orders')
      .update({ status })
      .eq('id', orderId);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}
