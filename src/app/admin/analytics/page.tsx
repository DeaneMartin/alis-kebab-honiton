'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { formatPrice } from '@/lib/utils/formatting';

interface DailyStats {
  date: string;
  count: number;
  revenue: number;
}

export default function AdminAnalytics() {
  const [stats, setStats] = useState<DailyStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalOrders, setTotalOrders] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);

  useEffect(() => {
    async function load() {
      const { data: store } = await supabase.from('stores').select('id').limit(1).single();
      if (!store) return;

      const { data: orders } = await supabase
        .from('orders')
        .select('created_at, total')
        .eq('store_id', store.id)
        .not('status', 'in', '("cancelled","rejected")')
        .order('created_at', { ascending: false })
        .limit(1000);

      const orderList = orders || [];

      const byDay: Record<string, { count: number; revenue: number }> = {};
      orderList.forEach((o) => {
        const day = o.created_at.split('T')[0];
        if (!byDay[day]) byDay[day] = { count: 0, revenue: 0 };
        byDay[day].count++;
        byDay[day].revenue += Number(o.total);
      });

      const dailyStats = Object.entries(byDay)
        .map(([date, data]) => ({ date, ...data }))
        .sort((a, b) => b.date.localeCompare(a.date));

      setStats(dailyStats);
      setTotalOrders(orderList.length);
      setTotalRevenue(orderList.reduce((s, o) => s + Number(o.total), 0));
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return <p className="text-warm-light">Loading analytics...</p>;

  const maxRevenue = Math.max(...stats.map((s) => s.revenue), 1);
  const maxOrders = Math.max(...stats.map((s) => s.count), 1);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Analytics</h1>

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2 mb-8">
        <div className="card p-5">
          <span className="text-sm text-warm-light">Total Orders</span>
          <p className="text-3xl font-bold mt-1">{totalOrders}</p>
        </div>
        <div className="card p-5">
          <span className="text-sm text-warm-light">Total Revenue</span>
          <p className="text-3xl font-bold mt-1">{formatPrice(totalRevenue)}</p>
        </div>
      </div>

      {/* Daily breakdown */}
      <div className="card p-6">
        <h2 className="text-lg font-bold mb-4">Daily Breakdown</h2>

        {stats.length === 0 ? (
          <p className="text-sm text-warm-light">No data yet</p>
        ) : (
          <div className="space-y-3">
            {stats.slice(0, 30).map((day) => (
              <div key={day.date} className="flex items-center gap-4">
                <span className="text-xs text-warm-light font-mono w-24 shrink-0">
                  {new Date(day.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                </span>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-5 rounded bg-warm-cream overflow-hidden">
                      <div
                        className="h-full bg-brand-500 rounded"
                        style={{ width: `${(day.revenue / maxRevenue) * 100}%` }}
                      />
                    </div>
                    <span className="text-sm font-semibold w-20 text-right">{formatPrice(day.revenue)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
