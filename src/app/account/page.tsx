'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Heart, Gift, Mail, ArrowRight } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { formatPrice, formatDateTime } from '@/lib/utils/formatting';
import type { Order } from '@/types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Session = any;

export default function AccountPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [marketing, setMarketing] = useState(true);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user?.email) fetchOrders(session.user.email);
    });
  }, []);

  const fetchOrders = async (userEmail: string) => {
    const { data } = await supabase
      .from('orders')
      .select('*')
      .eq('customer_email', userEmail)
      .order('created_at', { ascending: false })
      .limit(10);
    setRecentOrders((data || []) as Order[]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      // 1. Save customer record (so we have them for marketing immediately)
      await fetch('/api/customers/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name: name || undefined, phone: phone || undefined, marketing_consent: marketing }),
      });
      // 2. Send magic-link sign-in
      const { error: authError } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      });
      if (authError) throw authError;
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setRecentOrders([]);
  };

  if (session) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <h1 className="font-display text-3xl font-bold tracking-tightest mb-2">My Account</h1>
        <p className="text-warm-light mb-8">{session.user.email}</p>

        <div className="card p-6 mb-8">
          <h2 className="font-display text-xl font-bold tracking-tightest mb-4">Recent Orders</h2>
          {recentOrders.length === 0 ? (
            <p className="text-sm text-warm-light">No orders yet.{' '}
              <Link href="/menu" className="text-brand-500 font-medium">Place your first order →</Link>
            </p>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between rounded-xl bg-warm-cream p-3">
                  <div>
                    <p className="font-semibold text-sm">{order.order_number}</p>
                    <p className="text-xs text-warm-light">
                      {formatDateTime(order.created_at)} · {order.order_type}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-brand-500">{formatPrice(Number(order.total))}</p>
                    <span className={`badge text-xs capitalize ${
                      order.status === 'delivered'
                        ? 'bg-green-50 text-green-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}>
                      {order.status}
                    </span>
                  </div>
                </div>
              ))}
              <Link href="/account/orders" className="block text-center text-sm font-medium text-brand-500 hover:text-brand-600 pt-2">
                View all orders →
              </Link>
            </div>
          )}
        </div>

        <button onClick={handleSignOut} className="btn-ghost text-sm">Sign out</button>
      </div>
    );
  }

  if (sent) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="card p-8 text-center space-y-3">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-500 mx-auto mb-2">
            <Mail className="h-6 w-6" />
          </div>
          <h2 className="font-display text-2xl font-bold tracking-tightest">Check your email</h2>
          <p className="text-warm-light text-sm">
            We sent a sign-in link to <strong className="text-warm-dark">{email}</strong>.
            Click it and you&apos;re in.
          </p>
          <button onClick={() => setSent(false)} className="btn-ghost text-sm mt-2">
            Use a different email
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-warm-paper">
      <section className="bg-warm-dark text-white py-12">
        <div className="mx-auto max-w-md px-4 text-center">
          <span className="section-eyebrow text-saffron-400">Join us</span>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tightest">
            Get the good stuff
          </h1>
          <p className="mt-3 text-white/70">
            Sign up in 10 seconds. No password — we email you a sign-in link.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-md px-4 py-10">
        <div className="flex items-center justify-around text-center mb-8">
          <div className="flex flex-col items-center gap-1">
            <Gift className="h-5 w-5 text-brand-500" />
            <span className="text-xs text-warm-light">Member offers</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <Heart className="h-5 w-5 text-brand-500" />
            <span className="text-xs text-warm-light">Order history</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <Mail className="h-5 w-5 text-brand-500" />
            <span className="text-xs text-warm-light">No password</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="card p-6 space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-1">
              Your name <span className="text-warm-light/70 font-normal text-xs">(optional)</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
              placeholder="What should we call you?"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">
              Email <span className="text-brand-500">*</span>
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field"
              required
              placeholder="your@email.com"
              autoComplete="email"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">
              Phone <span className="text-warm-light/70 font-normal text-xs">(optional, for order updates)</span>
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="input-field"
              placeholder="07…"
              autoComplete="tel"
            />
          </div>

          <label className="flex items-start gap-2.5 rounded-xl bg-brand-50/50 border border-brand-100 px-3 py-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={marketing}
              onChange={(e) => setMarketing(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-warm-dark/20 text-brand-500 focus:ring-brand-500"
            />
            <span className="text-sm text-warm-dark leading-snug">
              Send me member-only offers and new menu announcements.
              <span className="block text-[11px] text-warm-light mt-0.5">
                Opt out any time. No spam, just food.
              </span>
            </span>
          </label>

          {error && (
            <p className="text-xs text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading || !email}
            className="btn-primary w-full"
          >
            {loading ? 'Sending…' : (
              <>
                Send my sign-in link <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>

          <p className="text-[11px] text-warm-light/70 text-center pt-1">
            By signing up you agree to our{' '}
            <Link href="/privacy" className="underline hover:text-warm-dark">privacy policy</Link>.
          </p>
        </form>
      </div>
    </div>
  );
}
