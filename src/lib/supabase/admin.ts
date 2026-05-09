import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database';

export const supabaseAdmin = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function isAdmin(authId: string): Promise<boolean> {
  const { data } = await supabaseAdmin
    .from('admin_users')
    .select('id, role, is_active')
    .eq('auth_id', authId)
    .eq('is_active', true)
    .single();
  return !!data;
}

export async function getAdminUser(authId: string) {
  const { data } = await supabaseAdmin
    .from('admin_users')
    .select('*')
    .eq('auth_id', authId)
    .eq('is_active', true)
    .single();
  return data;
}

export async function getDashboardStats(storeId: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const weekAgo = new Date(today);
  weekAgo.setDate(weekAgo.getDate() - 7);

  const { data: todayOrders } = await supabaseAdmin
    .from('orders')
    .select('id, total, order_type')
    .eq('store_id', storeId)
    .gte('created_at', today.toISOString())
    .not('status', 'in', '("cancelled","rejected")');

  const { data: weekOrders } = await supabaseAdmin
    .from('orders')
    .select('id, total, order_type, created_at')
    .eq('store_id', storeId)
    .gte('created_at', weekAgo.toISOString())
    .not('status', 'in', '("cancelled","rejected")');

  const todayOrderList = todayOrders || [];
  const weekOrderList = weekOrders || [];

  const todayRevenue = todayOrderList.reduce((sum, o) => sum + Number(o.total), 0);
  const weekRevenue = weekOrderList.reduce((sum, o) => sum + Number(o.total), 0);

  // Most popular products
  const { data: popularProducts } = await supabaseAdmin
    .from('order_items')
    .select('product_name')
    .gte('order_id', weekAgo.toISOString())
    .limit(1000);

  const productCounts: Record<string, number> = {};
  (popularProducts || []).forEach((item) => {
    productCounts[item.product_name] = (productCounts[item.product_name] || 0) + 1;
  });

  // Orders by day
  const ordersByDay: Record<string, { count: number; revenue: number }> = {};
  weekOrderList.forEach((o) => {
    const day = o.created_at.split('T')[0];
    if (!ordersByDay[day]) ordersByDay[day] = { count: 0, revenue: 0 };
    ordersByDay[day].count++;
    ordersByDay[day].revenue += Number(o.total);
  });

  // Order type split
  const collection = weekOrderList.filter((o) => o.order_type === 'collection').length;
  const delivery = weekOrderList.filter((o) => o.order_type === 'delivery').length;

  // Repeat customer rate
  const { data: repeatCustomers } = await supabaseAdmin
    .from('orders')
    .select('customer_email')
    .eq('store_id', storeId)
    .gte('created_at', weekAgo.toISOString())
    .not('status', 'in', '("cancelled","rejected")');

  const customerCounts: Record<string, number> = {};
  (repeatCustomers || []).forEach((o) => {
    customerCounts[o.customer_email] = (customerCounts[o.customer_email] || 0) + 1;
  });
  const repeatCount = Object.values(customerCounts).filter((c) => c > 1).length;
  const totalCustomers = Object.keys(customerCounts).length;
  const repeatRate = totalCustomers > 0 ? (repeatCount / totalCustomers) * 100 : 0;

  const topProducts = Object.entries(productCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([name, count]) => ({ name, count }));

  const days = Object.entries(ordersByDay)
    .map(([date, data]) => ({ date, ...data }))
    .sort((a, b) => a.date.localeCompare(b.date));

  return {
    todayOrders: todayOrderList.length,
    todayRevenue,
    weekOrders: weekOrderList.length,
    weekRevenue,
    avgOrderValue: weekOrderList.length > 0 ? weekRevenue / weekOrderList.length : 0,
    popularProducts: topProducts,
    ordersByDay: days,
    orderTypeSplit: { collection, delivery },
    repeatCustomerRate: Math.round(repeatRate * 10) / 10,
  };
}

export async function logAudit(
  storeId: string,
  adminUserId: string | null,
  action: string,
  entityType: string,
  entityId?: string,
  oldValues?: Record<string, unknown>,
  newValues?: Record<string, unknown>
) {
  await supabaseAdmin.from('audit_logs').insert({
    store_id: storeId,
    admin_user_id: adminUserId,
    action,
    entity_type: entityType,
    entity_id: entityId || null,
    old_values: oldValues || null,
    new_values: newValues || null,
  });
}
