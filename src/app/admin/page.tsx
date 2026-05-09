'use client';

import { useEffect, useState } from 'react';
import { ShoppingBag, PoundSterling, TrendingUp, Users, ArrowUp, ArrowDown } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { formatPrice } from '@/lib/utils/formatting';
import type { DashboardStats } from '@/types';

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [storeId, setStoreId] = useState('');

  useEffect(() => {
    async function loadStats() {
      const { data: store } = await supabase.from('stores').select('id').limit(1).single();
      if (!store) return;
      setStoreId(store.id);

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const weekAgo = new Date(today);
      weekAgo.setDate(weekAgo.getDate() - 7);

      const { data: orders } = await supabase
        .from('orders')
        .select('*')
        .eq('store_id', store.id)
        .gte('created_at', weekAgo.toISOString())
        .not('status', 'in', '("cancelled","rejected")')
        .order('created_at', { ascending: false });

      const orderList = orders || [];
      const todayOrders = orderList.filter((o) => o.created_at >= today.toISOString());
      const todayRevenue = todayOrders.reduce((s, o) => s + Number(o.total), 0);
      const weekRevenue = orderList.reduce((s, o) => s + Number(o.total), 0);
      const avgOrder = orderList.length > 0 ? weekRevenue / orderList.length : 0;

      // Popular products
      const productNames = orderList.map((o: any) => (o as any).customer_name).filter(Boolean);
      const counts: Record<string, number> = {};
      productNames.forEach((n) => { counts[n] = (counts[n] || 0) + 1; });

      // Order type split
      const collection = orderList.filter((o) => o.order_type === 'collection').length;
      const delivery = orderList.filter((o) => o.order_type === 'delivery').length;

      // Repeat rate
      const emails = orderList.map((o) => o.customer_email).filter(Boolean);
      const emailCounts: Record<string, number> = {};
      emails.forEach((e) => { emailCounts[e] = (emailCounts[e] || 0) + 1; });
      const repeats = Object.values(emailCounts).filter((c) => c > 1).length;

      // Orders by day
      const byDay: Record<string, { count: number; revenue: number }> = {};
      orderList.forEach((o) => {
        const day = o.created_at.split('T')[0];
        if (!byDay[day]) byDay[day] = { count: 0, revenue: 0 };
        byDay[day].count++;
        byDay[day].revenue += Number(o.total);
      });

      setStats({
        todayOrders: todayOrders.length,
        todayRevenue,
        weekOrders: orderList.length,
        weekRevenue,
        avgOrderValue: avgOrder,
        popularProducts: Object.entries(counts).sort(([,a],[,b]) => b - a).slice(0, 5).map(([name, count]) => ({ name, count })),
        ordersByDay: Object.entries(byDay).map(([date, data]) => ({ date, ...data })),
        orderTypeSplit: { collection, delivery },
        repeatCustomerRate: emails.length > 0 ? Math.round((repeats / emails.length) * 1000) / 10 : 0,
      });
      setLoading(false);
    }

    loadStats();
  }, []);

  if (loading) {
    return <p className="text-warm-light">Loading dashboard...</p>;
  }

  if (!stats) {
    return <p className="text-warm-light">No data available.</p>;
  }

  const statCards = [
    {
      label: "Today's Orders",
      value: stats.todayOrders.toString(),
      icon: ShoppingBag,
      color: 'text-brand-500 bg-brand-50',
    },
    {
      label: "Today's Revenue",
      value: formatPrice(stats.todayRevenue),
      icon: PoundSterling,
      color: 'text-green-500 bg-green-50',
    },
    {
      label: 'Week Revenue',
      value: formatPrice(stats.weekRevenue),
      subtext: `${stats.weekOrders} orders`,
      icon: TrendingUp,
      color: 'text-amber-500 bg-amber-50',
    },
    {
      label: 'Avg Order Value',
      value: formatPrice(stats.avgOrderValue),
      icon: Users,
      color: 'text-blue-500 bg-blue-50',
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        {statCards.map((card) => (
          <div key={card.label} className="card p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-warm-light">{card.label}</span>
              <div className={`rounded-lg p-2 ${card.color}`}>
                <card.icon className="h-5 w-5" />
              </div>
            </div>
            <p className="text-2xl font-bold">{card.value}</p>
            {card.subtext && <p className="text-xs text-warm-light mt-1">{card.subtext}</p>}
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent orders */}
        <div className="card p-6">
          <h2 className="text-lg font-bold mb-4">Order Type Split</h2>
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className="flex justify-between text-sm mb-1">
                <span>Collection</span>
                <span className="font-semibold">{stats.orderTypeSplit.collection}</span>
              </div>
              <div className="h-2 rounded-full bg-warm-cream overflow-hidden">
                <div
                  className="h-full bg-brand-500 rounded-full"
                  style={{ width: `${(stats.orderTypeSplit.collection / stats.weekOrders) * 100 || 0}%` }}
                />
              </div>
            </div>
            <div className="flex-1">
              <div className="flex justify-between text-sm mb-1">
                <span>Delivery</span>
                <span className="font-semibold">{stats.orderTypeSplit.delivery}</span>
              </div>
              <div className="h-2 rounded-full bg-warm-cream overflow-hidden">
                <div
                  className="h-full bg-amber-500 rounded-full"
                  style={{ width: `${(stats.orderTypeSplit.delivery / stats.weekOrders) * 100 || 0}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Popular products */}
        <div className="card p-6">
          <h2 className="text-lg font-bold mb-4">Popular Items</h2>
          {stats.popularProducts.length === 0 ? (
            <p className="text-sm text-warm-light">No data yet</p>
          ) : (
            <div className="space-y-3">
              {stats.popularProducts.map((p, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span className="text-sm font-medium">{p.name}</span>
                  <span className="badge bg-warm-cream text-warm-dark">{p.count} orders</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
