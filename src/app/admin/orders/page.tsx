'use client';

import { useEffect, useState, useRef } from 'react';
import { Printer, RefreshCw, X } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { formatPrice, formatDateTime } from '@/lib/utils/formatting';
import type { Order } from '@/types';

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  confirmed: 'bg-blue-50 text-blue-700 border-blue-200',
  preparing: 'bg-purple-50 text-purple-700 border-purple-200',
  ready: 'bg-green-50 text-green-700 border-green-200',
  collected: 'bg-green-100 text-green-800 border-green-300',
  out_for_delivery: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  delivered: 'bg-green-100 text-green-800 border-green-300',
  cancelled: 'bg-red-50 text-red-700 border-red-200',
  rejected: 'bg-red-50 text-red-700 border-red-200',
};

const NEXT_STATUS: Record<string, Order['status']> = {
  pending: 'confirmed',
  confirmed: 'preparing',
  preparing: 'ready',
  ready: 'collected',
};

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [printing, setPrinting] = useState<string | null>(null);
  const [printToast, setPrintToast] = useState<{ ok: boolean; message: string } | null>(null);
  const lastSeenIds = useRef<Set<string>>(new Set());
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const fetchOrders = async () => {
    const { data: store } = await supabase.from('stores').select('id').limit(1).single();
    if (!store) { setLoading(false); return; }

    const { data } = await supabase
      .from('orders')
      .select('*')
      .eq('store_id', store.id)
      .order('created_at', { ascending: false })
      .limit(50);
    const next = (data || []) as Order[];

    // Detect brand-new orders that arrived since last poll → ping the bell.
    const seen = lastSeenIds.current;
    const fresh = next.filter((o) => !seen.has(o.id) && o.status === 'pending');
    if (seen.size > 0 && fresh.length > 0) {
      try { audioRef.current?.play().catch(() => {}); } catch { /* ignore */ }
    }
    lastSeenIds.current = new Set(next.map((o) => o.id));

    setOrders(next);
    setLoading(false);
  };

  useEffect(() => {
    fetchOrders();
    const t = setInterval(fetchOrders, 15000); // poll every 15s
    return () => clearInterval(t);
  }, []);

  const updateStatus = async (orderId: string, status: Order['status']) => {
    await supabase.from('orders').update({ status }).eq('id', orderId);
    fetchOrders();
  };

  const printTicket = async (orderId: string) => {
    setPrinting(orderId);
    setPrintToast(null);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/print`, { method: 'POST' });
      const data = await res.json();
      setPrintToast({ ok: !!data.ok, message: data.message || (data.ok ? 'Sent to printer' : 'Print failed') });
    } catch (err) {
      setPrintToast({ ok: false, message: err instanceof Error ? err.message : 'Print failed' });
    } finally {
      setPrinting(null);
      setTimeout(() => setPrintToast(null), 5000);
    }
  };

  if (loading) return <p className="text-warm-light">Loading orders...</p>;

  return (
    <div>
      {/* Subtle "ding" for new orders — silent until enabled by browser */}
      <audio ref={audioRef} preload="auto" src="data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAAAA==" />

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Orders</h1>
          <p className="text-sm text-warm-light">
            Live — auto-refreshes every 15s. New paid orders auto-print to the kitchen.
          </p>
        </div>
        <button onClick={fetchOrders} className="btn-ghost">
          <RefreshCw className="h-4 w-4" />
          Refresh
        </button>
      </div>

      {printToast && (
        <div
          className={`mb-4 flex items-center gap-3 rounded-xl border px-4 py-3 text-sm ${
            printToast.ok ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          <Printer className="h-4 w-4 shrink-0" />
          <span className="flex-1">{printToast.message}</span>
          <button onClick={() => setPrintToast(null)}><X className="h-4 w-4" /></button>
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-warm-cream">
              <tr>
                <th className="text-left px-4 py-3 font-semibold">Order</th>
                <th className="text-left px-4 py-3 font-semibold">Customer</th>
                <th className="text-left px-4 py-3 font-semibold">Type</th>
                <th className="text-left px-4 py-3 font-semibold">Pay</th>
                <th className="text-left px-4 py-3 font-semibold">Status</th>
                <th className="text-right px-4 py-3 font-semibold">Total</th>
                <th className="text-center px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-warm-dark/5">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-warm-cream/50">
                  <td className="px-4 py-3">
                    <span className="font-semibold">{order.order_number}</span>
                    <br />
                    <span className="text-xs text-warm-light">{formatDateTime(order.created_at)}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-medium">{order.customer_name}</span>
                    {order.customer_phone && (
                      <>
                        <br />
                        <a href={`tel:${order.customer_phone}`} className="text-xs text-warm-light hover:underline">
                          {order.customer_phone}
                        </a>
                      </>
                    )}
                  </td>
                  <td className="px-4 py-3 capitalize">{order.order_type}</td>
                  <td className="px-4 py-3">
                    <span className={`badge text-xs ${
                      order.payment_status === 'paid'
                        ? 'bg-green-50 text-green-700 border border-green-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}>
                      {order.payment_method} · {order.payment_status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`badge text-xs ${STATUS_COLORS[order.status] || ''}`}>
                      {order.status.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">
                    {formatPrice(Number(order.total))}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        onClick={() => printTicket(order.id)}
                        disabled={printing === order.id}
                        title="Print kitchen ticket"
                        className="rounded-lg p-1.5 text-warm-light hover:text-brand-500 hover:bg-brand-50 transition-colors disabled:opacity-50"
                      >
                        <Printer className={`h-4 w-4 ${printing === order.id ? 'animate-pulse' : ''}`} />
                      </button>
                      {NEXT_STATUS[order.status] && (
                        <button
                          onClick={() => updateStatus(order.id, NEXT_STATUS[order.status]!)}
                          className="btn-primary text-xs px-3 py-1.5"
                        >
                          Mark {NEXT_STATUS[order.status]}
                        </button>
                      )}
                      {order.status === 'pending' && (
                        <button
                          onClick={() => updateStatus(order.id, 'rejected')}
                          className="btn-ghost text-xs text-red-500 hover:text-red-600"
                        >
                          Reject
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-warm-light">
                    No orders yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
