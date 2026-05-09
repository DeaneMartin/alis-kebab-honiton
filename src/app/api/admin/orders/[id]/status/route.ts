import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { requireAdmin } from '@/lib/auth/admin-guard';

const StatusInput = z.object({
  status: z.enum([
    'pending',
    'confirmed',
    'preparing',
    'ready',
    'collected',
    'out_for_delivery',
    'delivered',
    'cancelled',
    'rejected',
  ]),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;

  const parsed = StatusInput.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
  }

  const updates: Record<string, unknown> = { status: parsed.data.status };
  const now = new Date().toISOString();
  if (parsed.data.status === 'confirmed') updates.confirmed_at = now;
  if (parsed.data.status === 'ready') updates.ready_at = now;
  if (['collected', 'delivered'].includes(parsed.data.status)) updates.completed_at = now;

  const { data, error } = await supabaseAdmin
    .from('orders')
    .update(updates)
    .eq('id', id)
    .eq('store_id', admin.storeId)
    .select('*')
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await supabaseAdmin.from('audit_logs').insert({
    store_id: admin.storeId,
    admin_user_id: admin.adminUserId,
    action: 'order.status',
    entity_type: 'order',
    entity_id: id,
    new_values: { status: parsed.data.status },
  });

  return NextResponse.json({ data });
}
