import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/admin-guard';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { printOrderTicket } from '@/lib/printer/print';

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;

  const { data: order } = await supabaseAdmin
    .from('orders')
    .select('id, store_id')
    .eq('id', id)
    .eq('store_id', admin.storeId)
    .single();
  if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });

  const result = await printOrderTicket(order.store_id, order.id);
  return NextResponse.json(result, { status: result.ok ? 200 : 500 });
}
