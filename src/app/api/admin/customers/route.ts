import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { requireAdmin } from '@/lib/auth/admin-guard';

export async function GET(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const search = searchParams.get('q');

  let q = supabaseAdmin
    .from('customers')
    .select('id, first_name, last_name, email, phone, marketing_consent, total_orders, total_spent, last_order_at, created_at')
    .eq('store_id', admin.storeId)
    .order('last_order_at', { ascending: false, nullsFirst: false })
    .limit(500);

  if (search) q = q.or(`email.ilike.%${search}%,first_name.ilike.%${search}%,last_name.ilike.%${search}%`);

  const { data } = await q;
  return NextResponse.json({ customers: data || [] });
}
