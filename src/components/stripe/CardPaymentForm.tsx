'use client';

import {
  PaymentElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function CardPaymentForm({
  orderId,
  returnPath = '/order-confirmation',
}: {
  orderId: string;
  returnPath?: string;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!stripe || !elements) return;

    setSubmitting(true);
    setError(null);

    const { error: submitError } = await elements.submit();
    if (submitError) {
      setError(submitError.message || 'Payment failed');
      setSubmitting(false);
      return;
    }

    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const returnUrl = `${origin}${returnPath}?orderId=${orderId}`;

    const { error: confirmError, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: returnUrl },
      redirect: 'if_required',
    });

    if (confirmError) {
      setError(confirmError.message || 'Payment could not be processed');
      setSubmitting(false);
      return;
    }

    // No redirect was required — payment is either succeeded or processing.
    // The webhook flips the order to paid; the confirmation page reflects status.
    if (
      paymentIntent &&
      ['succeeded', 'processing', 'requires_capture'].includes(paymentIntent.status)
    ) {
      router.push(`${returnPath}?orderId=${orderId}&payment_intent=${paymentIntent.id}&redirect_status=succeeded`);
      return;
    }

    setError('Payment did not complete. Please try again.');
    setSubmitting(false);
  };

  return (
    <div className="space-y-4">
      <PaymentElement />
      {error && (
        <p className="text-sm text-red-600 bg-red-50 rounded-lg px-4 py-2">{error}</p>
      )}
      <button
        type="button"
        onClick={handleSubmit}
        disabled={!stripe || submitting}
        className="btn-primary w-full text-center text-lg py-4"
      >
        {submitting ? 'Processing...' : 'Pay securely'}
      </button>
    </div>
  );
}
