'use client';

import { useEffect, useState, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle, AlertCircle, ArrowRight, Home } from 'lucide-react';
import { useBasket } from '@/hooks/useBasket';
import { formatPrice } from '@/lib/utils/formatting';
import type { Order } from '@/types';

function OrderConfirmationContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');
  const redirectStatus = searchParams.get('redirect_status'); // succeeded | processing | failed
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [pollAttempts, setPollAttempts] = useState(0);
  const clearBasket = useBasket((s) => s.clearBasket);
  const clearedRef = useRef(false);

  useEffect(() => {
    if (!orderId) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const fetchOrder = async (attempt: number) => {
      try {
        const res = await fetch(`/api/orders/${orderId}`);
        const json = await res.json();
        if (cancelled) return;

        if (json?.data) {
          setOrder(json.data);
          if (!clearedRef.current) {
            clearBasket();
            clearedRef.current = true;
          }
          setLoading(false);

          // If we expect a paid status (card payment) but webhook hasn't fired,
          // poll up to 6 times (≈12s) before showing pending.
          const expectingPaid = redirectStatus === 'succeeded' || json.data.payment_method === 'card';
          if (expectingPaid && json.data.payment_status !== 'paid' && attempt < 6) {
            setPollAttempts(attempt + 1);
            timer = setTimeout(() => fetchOrder(attempt + 1), 2000);
          }
        } else {
          setLoading(false);
        }
      } catch (err) {
        console.error(err);
        if (!cancelled) setLoading(false);
      }
    };

    fetchOrder(0);

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [orderId, redirectStatus, clearBasket]);

  if (loading) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="text-warm-light">Loading order details...</p>
      </div>
    );
  }

  if (redirectStatus === 'failed') {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-red-100 mb-4">
          <AlertCircle className="h-10 w-10 text-red-600" />
        </div>
        <h1 className="text-2xl font-bold mb-2">Payment failed</h1>
        <p className="text-warm-light mb-6">
          Your card was not charged. Please try again or use cash on collection.
        </p>
        <Link href="/checkout" className="btn-primary">Back to checkout</Link>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="text-2xl font-bold mb-4">Order not found</h1>
        <Link href="/menu" className="btn-primary">Browse Menu</Link>
      </div>
    );
  }

  const isPaid = order.payment_status === 'paid';
  const isCardPending = order.payment_method === 'card' && !isPaid;

  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <div className="text-center mb-8">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-green-100 mb-4">
          <CheckCircle className="h-10 w-10 text-green-500" />
        </div>
        <h1 className="text-3xl font-bold text-warm-dark">Order confirmed!</h1>
        <p className="mt-2 text-warm-light">
          Your order number is{' '}
          <strong className="text-warm-dark">{order.order_number}</strong>
        </p>
      </div>

      {isCardPending && (
        <div className="card p-4 mb-6 bg-blue-50 border-blue-200">
          <p className="text-sm text-blue-800">
            We&apos;re finalising your card payment with Stripe (this usually takes a few seconds).
            You&apos;ll get an email confirmation as soon as it clears
            {pollAttempts > 0 ? ` (checked ${pollAttempts}x)` : ''}.
          </p>
        </div>
      )}

      <div className="card p-6 space-y-4 mb-8">
        <div className="flex justify-between text-sm">
          <span className="text-warm-light">Order type</span>
          <span className="font-medium capitalize">{order.order_type}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-warm-light">Status</span>
          <span className="badge bg-amber-50 text-amber-700 border border-amber-200 capitalize">
            {order.status}
          </span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-warm-light">Payment</span>
          <span className={`badge capitalize ${
            isPaid
              ? 'bg-green-50 text-green-700 border border-green-200'
              : 'bg-amber-50 text-amber-700 border border-amber-200'
          }`}>
            {order.payment_status}
          </span>
        </div>
        <hr className="border-warm-dark/10" />
        <div className="flex justify-between text-lg font-bold">
          <span>Total {isPaid ? 'paid' : 'due'}</span>
          <span className="text-brand-500">{formatPrice(Number(order.total))}</span>
        </div>
      </div>

      <div className="card p-6 mb-8">
        <h2 className="font-semibold mb-3">
          {order.order_type === 'collection' ? 'Collection details' : 'Delivery details'}
        </h2>
        {order.order_type === 'collection' ? (
          <div className="text-sm text-warm-light space-y-1">
            <p>135A High Street, Honiton, EX14 1HR</p>
            <p>Ready in 15 minutes</p>
            <p className="text-brand-500 font-medium">
              Please wait for confirmation before collecting
            </p>
          </div>
        ) : (
          <div className="text-sm text-warm-light space-y-1">
            <p>Estimated delivery: 30 minutes</p>
            <p>Our driver will bring it to your door</p>
          </div>
        )}
      </div>

      <div className="card p-6 bg-amber-50 border-amber-200 mb-8">
        <p className="text-sm text-amber-800">
          <strong>Allergy reminder:</strong> If you have any food allergies,
          please call us on{' '}
          <a href="tel:0140443518" className="font-medium underline">01404 43518</a>{' '}
          before collecting or consuming your order.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <Link href="/menu" className="btn-primary flex-1 text-center">
          Order again <ArrowRight className="h-4 w-4" />
        </Link>
        <Link href="/" className="btn-secondary flex-1 text-center">
          <Home className="h-4 w-4" /> Back to home
        </Link>
      </div>
    </div>
  );
}

export default function OrderConfirmationPage() {
  return (
    <Suspense fallback={
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="text-warm-light">Loading order details...</p>
      </div>
    }>
      <OrderConfirmationContent />
    </Suspense>
  );
}
