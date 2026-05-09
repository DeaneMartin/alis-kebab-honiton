'use client';

import { Elements } from '@stripe/react-stripe-js';
import { loadStripe, StripeElementsOptions } from '@stripe/stripe-js';
import { ReactNode, useMemo } from 'react';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

export function StripeProvider({
  clientSecret,
  children,
}: {
  clientSecret: string | null;
  children: ReactNode;
}) {
  const options = useMemo<StripeElementsOptions>(
    () => ({
      clientSecret: clientSecret || undefined,
      appearance: {
        theme: 'stripe' as const,
        variables: {
          colorPrimary: '#DC2626',
          colorBackground: '#ffffff',
          colorText: '#1C1917',
          colorDanger: '#DC2626',
          borderRadius: '12px',
          fontFamily: 'Inter, system-ui, sans-serif',
        },
      },
    }),
    [clientSecret]
  );

  return (
    <Elements stripe={stripePromise} options={options}>
      {children}
    </Elements>
  );
}
