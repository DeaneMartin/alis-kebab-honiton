import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { requireAdmin } from '@/lib/auth/admin-guard';
import { buildPOSOrder, pushOrderToPOS } from '@/lib/pos/pushOrder';

const Input = z.object({ order_id: z.string().uuid() });

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const parsed = Input.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: 'order_id required' }, { status: 400 });
  }

  const { data: order } = await supabaseAdmin
    .from('orders')
    .select('id, store_id')
    .eq('id', parsed.data.order_id)
    .eq('store_id', admin.storeId)
    .single();
  if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });

  const posOrder = await buildPOSOrder(order.id);
  if (!posOrder) return NextResponse.json({ error: 'Could not build POS order' }, { status: 500 });

  const result = await pushOrderToPOS(order.store_id, order.id, posOrder);
  return NextResponse.json(result);
}
