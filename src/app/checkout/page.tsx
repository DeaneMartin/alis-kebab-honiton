'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, CreditCard, Banknote, ShieldCheck, Truck, Store } from 'lucide-react';
import { useBasket } from '@/hooks/useBasket';
import { formatPrice } from '@/lib/utils/formatting';
import { StripeProvider } from '@/components/stripe/StripeProvider';
import { CardPaymentForm } from '@/components/stripe/CardPaymentForm';

export default function CheckoutPage() {
  const router = useRouter();
  const {
    items,
    subtotal,
    deliveryCharge,
    discountAmount,
    discountCode,
    total,
    itemCount,
    orderType,
    setOrderType,
    customerName,
    setCustomerName,
    customerEmail,
    setCustomerEmail,
    customerPhone,
    setCustomerPhone,
    allergyNotes,
    setAllergyNotes,
    specialInstructions,
    setSpecialInstructions,
    marketingConsent,
    setMarketingConsent,
    applyDiscount,
    removeDiscount,
  } = useBasket();

  const [discountInput, setDiscountInput] = useState('');
  // Card disabled in demo mode — flips back when Stripe is activated.
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cash'>('cash');
  const [submitting, setSubmitting] = useState(false);
  const [stripeClientSecret, setStripeClientSecret] = useState<string | null>(null);
  const [pendingOrderId, setPendingOrderId] = useState<string | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  // Delivery address fields
  const [deliveryLine1, setDeliveryLine1] = useState('');
  const [deliveryLine2, setDeliveryLine2] = useState('');
  const [deliveryTown, setDeliveryTown] = useState('');
  const [deliveryPostcode, setDeliveryPostcode] = useState('');

  const canSubmit = orderType && customerName.trim() && customerEmail.trim() && items.length > 0 &&
    (orderType === 'collection' || (deliveryLine1 && deliveryTown && deliveryPostcode));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setCheckoutError(null);

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items,
          orderType,
          customerName,
          customerEmail,
          customerPhone,
          deliveryAddress: orderType === 'delivery' ? {
            line1: deliveryLine1,
            line2: deliveryLine2,
            town: deliveryTown,
            postcode: deliveryPostcode,
          } : null,
          discountCode,
          allergyNotes,
          specialInstructions,
          paymentMethod,
          marketingConsent,
        }),
      });

      const data = await res.json();

      if (data.error) {
        setCheckoutError(data.error);
        setSubmitting(false);
        return;
      }

      if (paymentMethod === 'card' && data.clientSecret) {
        // Show Stripe Elements card form
        setStripeClientSecret(data.clientSecret);
        setPendingOrderId(data.orderId);
        setSubmitting(false);
      } else if (data.orderId) {
        // Cash order — redirect straight to confirmation
        router.push(`/order-confirmation?orderId=${data.orderId}`);
      }
    } catch (err) {
      console.error('Checkout failed:', err);
      setCheckoutError('Something went wrong. Please try again.');
      setSubmitting(false);
    }
  };

  const handleDiscountApply = async () => {
    const code = discountInput.trim().toUpperCase();
    if (!code) return;

    try {
      const res = await fetch('/api/discounts/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, subtotal }),
      });
      const data = await res.json();
      if (data.error) {
        setCheckoutError(data.error);
      } else if (data.code && typeof data.discountAmount === 'number') {
        applyDiscount(data.code, data.discountAmount);
        setCheckoutError(null);
      }
    } catch (err) {
      console.error('Discount validate failed', err);
      setCheckoutError('Could not validate discount code.');
    }
    setDiscountInput('');
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold mb-4">Your basket is empty</h1>
        <Link href="/menu" className="btn-primary">Browse Menu</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Link href="/menu" className="inline-flex items-center gap-1 text-sm text-warm-light hover:text-warm-dark mb-6">
        <ArrowLeft className="h-4 w-4" /> Continue shopping
      </Link>

      <h1 className="text-3xl font-bold mb-8">Checkout</h1>

      <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-3">
        {/* Left: Customer details */}
        <div className="lg:col-span-2 space-y-8">
          {/* Order type */}
          <div className="card p-6">
            <h2 className="text-lg font-bold mb-4">How would you like your order?</h2>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setOrderType('collection')}
                className={`flex items-center gap-3 rounded-xl border-2 px-4 py-4 text-left font-medium transition-colors ${
                  orderType === 'collection'
                    ? 'border-brand-500 bg-brand-50 text-brand-500'
                    : 'border-warm-dark/10 hover:border-warm-dark/20'
                }`}
              >
                <Store className="h-6 w-6 shrink-0" />
                <div>
                  <span className="block">Collection</span>
                  <span className="text-xs text-warm-light block">Ready in ~15 min</span>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setOrderType('delivery')}
                className={`flex items-center gap-3 rounded-xl border-2 px-4 py-4 text-left font-medium transition-colors ${
                  orderType === 'delivery'
                    ? 'border-brand-500 bg-brand-50 text-brand-500'
                    : 'border-warm-dark/10 hover:border-warm-dark/20'
                }`}
              >
                <Truck className="h-6 w-6 shrink-0" />
                <div>
                  <span className="block">Delivery</span>
                  <span className="text-xs text-warm-light block">In ~30 min · +£2.00</span>
                </div>
              </button>
            </div>
          </div>

          {/* Customer info */}
          {orderType && (
            <div className="card p-6 space-y-4">
              <h2 className="text-lg font-bold">Your details</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Name <span className="text-brand-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="input-field"
                    required
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Email <span className="text-brand-500">*</span>
                  </label>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="input-field"
                    required
                    placeholder="your@email.com"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Phone (optional)</label>
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="input-field"
                  placeholder="For order updates"
                />
              </div>
            </div>
          )}

          {/* Delivery address */}
          {orderType === 'delivery' && (
            <div className="card p-6 space-y-4">
              <h2 className="text-lg font-bold">Delivery address</h2>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Address line 1 <span className="text-brand-500">*</span>
                </label>
                <input
                  type="text"
                  value={deliveryLine1}
                  onChange={(e) => setDeliveryLine1(e.target.value)}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Address line 2</label>
                <input
                  type="text"
                  value={deliveryLine2}
                  onChange={(e) => setDeliveryLine2(e.target.value)}
                  className="input-field"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Town/City <span className="text-brand-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={deliveryTown}
                    onChange={(e) => setDeliveryTown(e.target.value)}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Postcode <span className="text-brand-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={deliveryPostcode}
                    onChange={(e) => setDeliveryPostcode(e.target.value)}
                    className="input-field"
                    required
                  />
                </div>
              </div>
            </div>
          )}

          {/* Allergy notes */}
          <div className="card p-6 space-y-4">
            <h2 className="text-lg font-bold">Allergy &amp; special instructions</h2>
            <div>
              <label className="block text-sm font-medium mb-1">
                Any food allergies? <span className="text-warm-light font-normal">(Important)</span>
              </label>
              <textarea
                value={allergyNotes}
                onChange={(e) => setAllergyNotes(e.target.value)}
                className="input-field resize-none h-20"
                placeholder="e.g., nut allergy, gluten intolerance..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Additional instructions</label>
              <textarea
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                className="input-field resize-none h-20"
                placeholder="Anything else we should know..."
              />
            </div>
          </div>

          {/* Payment method */}
          <div className="card p-6">
            <h2 className="text-lg font-bold mb-4">Payment method</h2>
            <div className="grid grid-cols-2 gap-3">
              <div
                className="relative flex items-center gap-3 rounded-xl border-2 border-warm-dark/10 bg-warm-cream/50 px-4 py-4 text-left font-medium opacity-70 cursor-not-allowed"
                title="Card payments going live soon"
              >
                <CreditCard className="h-6 w-6 shrink-0 text-warm-light" />
                <div>
                  <span className="block text-warm-light">Card</span>
                  <span className="text-xs text-warm-light/70 block">Going live soon</span>
                </div>
                <span className="absolute top-1.5 right-1.5 rounded-full bg-saffron-500 text-white text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5">
                  Soon
                </span>
              </div>
              <button
                type="button"
                onClick={() => setPaymentMethod('cash')}
                className={`flex items-center gap-3 rounded-xl border-2 px-4 py-4 text-left font-medium transition-colors ${
                  paymentMethod === 'cash'
                    ? 'border-brand-500 bg-brand-50 text-brand-500'
                    : 'border-warm-dark/10 hover:border-warm-dark/20'
                }`}
              >
                <Banknote className="h-6 w-6 shrink-0" />
                <div>
                  <span className="block">Cash on collection</span>
                  <span className="text-xs text-warm-light block">Pay when you pick up</span>
                </div>
              </button>
            </div>
            <p className="mt-3 text-xs text-warm-light/80">
              Card · Apple Pay · Google Pay all going live the moment Stripe is activated.
            </p>
          </div>

          {/* Marketing */}
          <div className="card p-6">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={marketingConsent}
                onChange={(e) => setMarketingConsent(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-warm-dark/20 text-brand-500 focus:ring-brand-500"
              />
              <span className="text-sm text-warm-light">
                Send me special offers and updates from Ali&apos;s Kebab House.
                I can opt out anytime.
              </span>
            </label>
          </div>
        </div>

        {/* Right: Order summary */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 card p-6 space-y-4">
            <h2 className="text-lg font-bold">Order Summary</h2>

            <div className="space-y-2 max-h-64 overflow-y-auto">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-warm-dark">
                    {item.quantity}x {item.product.name}
                    {item.variant && <span className="text-warm-light"> ({item.variant.name})</span>}
                  </span>
                  <span className="font-medium">{formatPrice(item.totalPrice)}</span>
                </div>
              ))}
            </div>

            <hr className="border-warm-dark/10" />

            <div className="flex justify-between text-sm text-warm-light">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            {deliveryCharge > 0 && (
              <div className="flex justify-between text-sm text-warm-light">
                <span>Delivery</span>
                <span>{formatPrice(deliveryCharge)}</span>
              </div>
            )}
            {discountAmount > 0 ? (
              <div className="flex justify-between text-sm text-green-600">
                <span>Discount ({discountCode})</span>
                <div className="flex items-center gap-1">
                  <span>-{formatPrice(discountAmount)}</span>
                  <button type="button" onClick={removeDiscount} className="text-xs underline hover:no-underline">Remove</button>
                </div>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={discountInput}
                  onChange={(e) => setDiscountInput(e.target.value.toUpperCase())}
                  placeholder="Discount code"
                  className="input-field py-2 text-sm flex-1"
                />
                <button
                  type="button"
                  onClick={handleDiscountApply}
                  className="btn-ghost text-sm"
                >
                  Apply
                </button>
              </div>
            )}

            <hr className="border-warm-dark/10" />
            <div className="flex justify-between text-lg font-bold">
              <span>Total</span>
              <span className="text-brand-500">{formatPrice(total)}</span>
            </div>

            {checkoutError && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                {checkoutError}
              </div>
            )}

            {paymentMethod === 'card' && stripeClientSecret && pendingOrderId ? (
              <StripeProvider clientSecret={stripeClientSecret}>
                <CardPaymentForm orderId={pendingOrderId} />
              </StripeProvider>
            ) : (
              <button
                type="submit"
                disabled={!canSubmit || submitting}
                className="btn-primary w-full text-center text-lg py-4"
              >
                {submitting ? 'Placing order...' : paymentMethod === 'card' ? 'Continue to payment' : 'Place order'}
              </button>
            )}

            <div className="flex items-center gap-2 text-xs text-warm-light justify-center">
              <ShieldCheck className="h-3 w-3 text-green-500" />
              <span>Secure payment · Your data is safe</span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
