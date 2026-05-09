import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { requireAdmin } from '@/lib/auth/admin-guard';

const SettingsPatch = z.object({
  online_status: z.enum(['open', 'closed', 'paused']).optional(),
  paused_message: z.string().max(280).nullable().optional(),
  delivery_enabled: z.boolean().optional(),
  collection_enabled: z.boolean().optional(),
  cash_payment_enabled: z.boolean().optional(),
  card_payment_enabled: z.boolean().optional(),
  min_order_delivery: z.number().nonnegative().optional(),
  min_order_collection: z.number().nonnegative().optional(),
  delivery_charge: z.number().nonnegative().optional(),
  delivery_time_min: z.number().int().nonnegative().optional(),
  collection_time_min: z.number().int().nonnegative().optional(),
  phone: z.string().max(40).optional(),
  email: z.string().email().nullable().optional(),
});

export async function PATCH(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const parsed = SettingsPatch.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const { data, error } = await supabaseAdmin
    .from('stores')
    .update(parsed.data)
    .eq('id', admin.storeId)
    .select('*')
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await supabaseAdmin.from('audit_logs').insert({
    store_id: admin.storeId,
    admin_user_id: admin.adminUserId,
    action: 'settings.update',
    entity_type: 'store',
    entity_id: admin.storeId,
    new_values: parsed.data,
  });

  return NextResponse.json({ data });
}
