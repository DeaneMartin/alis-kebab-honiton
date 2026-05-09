'use client';

import { useEffect, useState, useRef } from 'react';
import { formatPrice } from '@/lib/utils/formatting';
import { ChefHat, Clock, Truck, Store, AlertTriangle, CheckCircle, Volume2, VolumeX, Flame } from 'lucide-react';

interface ChefOrder {
  id: string;
  order_number: string;
  status: string;
  order_type: string;
  customer_name: string;
  total: number;
  allergy_notes?: string;
  special_instructions?: string;
  created_at: string;
  items?: ChefItem[];
}

interface ChefItem {
  id: string;
  product_name: string;
  variant_name?: string;
  quantity: number;
  total_price: number;
}

export function ChefScreenClient({ initialOrders }: { initialOrders: any[] }) {
  const [orders, setOrders] = useState<any[]>(initialOrders);
  const [ready, setReady] = useState(true); // Start ready since we have server data
  const [soundOn, setSoundOn] = useState(true);
  const lastCountRef = useRef(initialOrders.length);
  const mountedRef = useRef(false);

  const fetchOrders = async () => {
    try {
      const res = await fetch('/api/chef/orders');
      const data = await res.json();

      if (!data.orders) return;

      const orderList = data.orders;

      // Sound alert
      if (mountedRef.current && soundOn && orderList.length > lastCountRef.current) {
        try {
          const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
          const osc = ctx.createOscillator(); const gain = ctx.createGain();
          osc.connect(gain); gain.connect(ctx.destination);
          osc.frequency.value = 880; osc.type = 'sine'; gain.gain.value = 0.3;
          osc.start(); gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
          osc.stop(ctx.currentTime + 0.3);
        } catch {}
      }

      lastCountRef.current = orderList.length;
      setOrders(orderList);
    } catch (err) {
      console.error(err);
    } finally {
      setReady(true);
    }
  };

  useEffect(() => {
    mountedRef.current = true;
    fetchOrders();
    const interval = setInterval(fetchOrders, 10000);
    return () => { clearInterval(interval); mountedRef.current = false; };
  }, []);

  const updateStatus = async (orderId: string, status: string) => {
    const steps = ['pending', 'confirmed', 'preparing', 'ready'];
    const idx = steps.indexOf(status);
    if (idx === -1 || idx >= steps.length - 1) return;
    const next = steps[idx + 1];
    await fetch('/api/chef/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId, status: next }),
    });
    fetchOrders();
  };

  const getElapsed = (d: string) => {
    const m = Math.floor((Date.now() - new Date(d).getTime()) / 60000);
    if (m < 1) return 'Just now';
    return m === 1 ? '1m ago' : `${m}m ago`;
  };

  const active = orders.filter(o => o.status !== 'ready');
  const done = orders.filter(o => o.status === 'ready');

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 9999, backgroundColor: '#0F0E0C', color: 'white', overflow: 'auto' }}>
      <header className="sticky top-0 z-50 bg-warm-charcoal border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500">
              <ChefHat className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold">Kitchen Display</h1>
              <p className="text-xs text-white/40">{active.length} active · {done.length} ready</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-xs text-white/40">
              <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
              Live
            </span>
            <button onClick={() => setSoundOn(!soundOn)} className="text-xs text-white/60 hover:text-white">
              {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6">
        {orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 text-white/30">
            <CheckCircle className="h-20 w-20 mb-4" />
            <p className="text-xl font-bold">All caught up</p>
            <p className="text-sm">No orders waiting. Take a break, chef.</p>
          </div>
        ) : (
          <div className="space-y-8">
            {active.length > 0 && (
              <section>
                <h2 className="text-sm uppercase tracking-wider text-white/30 mb-4">Active ({active.length})</h2>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {active.map(o => <OrderCard key={o.id} order={o} onAdvance={() => updateStatus(o.id, o.status)} getElapsed={getElapsed} />)}
                </div>
              </section>
            )}
            {done.length > 0 && (
              <section>
                <h2 className="text-sm uppercase tracking-wider text-white/30 mb-4">Ready ({done.length})</h2>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {done.map(o => <OrderCard key={o.id} order={o} getElapsed={getElapsed} />)}
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

function OrderCard({ order, onAdvance, getElapsed }: { order: ChefOrder; onAdvance?: () => void; getElapsed: (d: string) => string }) {
  const borderColors: Record<string, string> = {
    pending: 'border-l-amber-500 bg-amber-500/5',
    confirmed: 'border-l-blue-500 bg-blue-500/5',
    preparing: 'border-l-purple-500 bg-purple-500/5',
    ready: 'border-l-green-500 bg-green-500/5',
  };
  const labels: Record<string, string> = {
    pending: 'New', confirmed: 'Confirmed', preparing: 'Cooking', ready: 'Ready',
  };
  const badgeColors: Record<string, string> = {
    pending: 'bg-amber-500/20 text-amber-400',
    confirmed: 'bg-blue-500/20 text-blue-400',
    preparing: 'bg-purple-500/20 text-purple-400',
    ready: 'bg-green-500/20 text-green-400',
  };

  return (
    <div className={`rounded-xl border-l-4 p-4 ${borderColors[order.status] || ''}`}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold">{order.order_number}</span>
            <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${badgeColors[order.status]}`}>
              {labels[order.status]}
            </span>
          </div>
          <div className="flex items-center gap-3 mt-1 text-xs text-white/50">
            <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{getElapsed(order.created_at)}</span>
            <span className="flex items-center gap-1">
              {order.order_type === 'delivery' ? <Truck className="h-3 w-3" /> : <Store className="h-3 w-3" />}
              {order.order_type}
            </span>
          </div>
        </div>
        <span className="text-xl font-bold text-brand-400">{formatPrice(order.total)}</span>
      </div>

      {order.items && order.items.length > 0 && (
        <div className="space-y-1 mb-3">
          {order.items.map(item => (
            <div key={item.id} className="flex justify-between text-sm">
              <span className="text-white/90">{item.quantity}x {item.product_name}{item.variant_name ? ` (${item.variant_name})` : ''}</span>
              <span className="text-white/50">{formatPrice(item.total_price)}</span>
            </div>
          ))}
        </div>
      )}

      {order.allergy_notes && (
        <div className="flex items-start gap-1.5 text-xs mb-1">
          <AlertTriangle className="h-3 w-3 text-red-400 shrink-0 mt-0.5" />
          <span className="text-red-400 font-semibold">ALLERGY: {order.allergy_notes}</span>
        </div>
      )}
      {order.special_instructions && (
        <div className="text-xs text-white/40 italic mb-2">&ldquo;{order.special_instructions}&rdquo;</div>
      )}

      <div className="text-xs text-white/30 mb-3">{order.customer_name}</div>

      {onAdvance ? (
        <button onClick={onAdvance} className="w-full rounded-xl bg-brand-500 py-2.5 text-sm font-bold text-white hover:bg-brand-600 active:scale-[0.98] transition-all">
          {order.status === 'pending' ? 'Accept' : order.status === 'confirmed' ? 'Start Cooking' : 'Mark Ready'}
        </button>
      ) : (
        <div className="flex items-center justify-center gap-2 rounded-xl bg-green-500/10 border border-green-500/30 py-2.5 text-sm font-bold text-green-400">
          <CheckCircle className="h-4 w-4" /> Ready
        </div>
      )}
    </div>
  );
}
