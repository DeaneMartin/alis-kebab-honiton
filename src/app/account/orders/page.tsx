'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { formatPrice, formatDateTime } from '@/lib/utils/formatting';
import type { Order } from '@/types';

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user?.email) {
        supabase
          .from('orders')
          .select('*')
          .eq('customer_email', session.user.email)
          .order('created_at', { ascending: false })
          .then(({ data }) => {
            setOrders((data || []) as Order[]);
            setLoading(false);
          });
      } else {
        setLoading(false);
      }
    });
  }, []);

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <p className="text-warm-light">Loading orders...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <Link
        href="/account"
        className="inline-flex items-center gap-1 text-sm text-warm-light hover:text-warm-dark mb-6"
      >
        <ArrowLeft className="h-4 w-4" /> Account
      </Link>

      <h1 className="text-3xl font-bold mb-8">Order History</h1>

      {orders.length === 0 ? (
        <div className="card p-8 text-center">
          <p className="text-warm-light mb-4">No orders yet</p>
          <Link href="/menu" className="btn-primary">Start ordering</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <div key={order.id} className="card p-4 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <span className="font-semibold">{order.order_number}</span>
                  <span className="text-sm text-warm-light ml-2">
                    {formatDateTime(order.created_at)}
                  </span>
                </div>
                <span className={`badge text-xs capitalize ${
                  order.status === 'delivered' || order.status === 'collected'
                    ? 'bg-green-50 text-green-700 border border-green-200'
                    : order.status === 'cancelled'
                    ? 'bg-red-50 text-red-700 border border-red-200'
                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                }`}>
                  {order.status}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-warm-light capitalize">{order.order_type} · {order.payment_method}</span>
                <span className="font-bold text-brand-500">{formatPrice(Number(order.total))}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
