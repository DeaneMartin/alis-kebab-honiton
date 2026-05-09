import { ChefScreenClient } from './client';
import { supabaseAdmin } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata = {
  title: "Kitchen Display | Ali's Kebab House",
  robots: { index: false, follow: false },
};

async function getOrders() {
  try {
    const { data: store } = await supabaseAdmin.from('stores').select('id').limit(1).single();
    if (!store) return [];

    const { data: orders } = await supabaseAdmin
      .from('orders')
      .select('*')
      .eq('store_id', store.id)
      .in('status', ['pending', 'confirmed', 'preparing', 'ready'])
      .order('created_at', { ascending: true })
      .limit(50);

    if (!orders?.length) return [];

    const { data: items } = await supabaseAdmin
      .from('order_items')
      .select('*')
      .in('order_id', orders.map(o => o.id));

    const itemsByOrder: Record<string, any[]> = {};
    items?.forEach(i => {
      if (!itemsByOrder[i.order_id]) itemsByOrder[i.order_id] = [];
      itemsByOrder[i.order_id].push(i);
    });

    return orders.map(o => ({ ...o, items: itemsByOrder[o.id] || [] }));
  } catch {
    return [];
  }
}

export default async function ChefPage() {
  const initialOrders = await getOrders();
  return <ChefScreenClient initialOrders={initialOrders} />;
}
