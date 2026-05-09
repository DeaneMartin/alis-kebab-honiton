import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { requireAdmin } from '@/lib/auth/admin-guard';

export async function GET(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const days = Math.min(Number(searchParams.get('days') || 30), 365);
  const since = new Date();
  since.setDate(since.getDate() - days);

  const { data: orders } = await supabaseAdmin
    .from('orders')
    .select('id, total, order_type, status, payment_status, created_at')
    .eq('store_id', admin.storeId)
    .gte('created_at', since.toISOString())
    .not('status', 'in', '("cancelled","rejected")');

  const list = orders || [];
  const totalRevenue = list.reduce((s, o) => s + Number(o.total), 0);
  const paidRevenue = list
    .filter((o) => o.payment_status === 'paid')
    .reduce((s, o) => s + Number(o.total), 0);

  const byDay: Record<string, { count: number; revenue: number }> = {};
  for (const o of list) {
    const d = o.created_at.slice(0, 10);
    byDay[d] ||= { count: 0, revenue: 0 };
    byDay[d].count++;
    byDay[d].revenue += Number(o.total);
  }

  return NextResponse.json({
    period_days: days,
    order_count: list.length,
    total_revenue: Math.round(totalRevenue * 100) / 100,
    paid_revenue: Math.round(paidRevenue * 100) / 100,
    avg_order_value: list.length ? Math.round((totalRevenue / list.length) * 100) / 100 : 0,
    by_type: {
      collection: list.filter((o) => o.order_type === 'collection').length,
      delivery: list.filter((o) => o.order_type === 'delivery').length,
    },
    by_day: Object.entries(byDay)
      .map(([date, v]) => ({ date, ...v, revenue: Math.round(v.revenue * 100) / 100 }))
      .sort((a, b) => a.date.localeCompare(b.date)),
  });
}
