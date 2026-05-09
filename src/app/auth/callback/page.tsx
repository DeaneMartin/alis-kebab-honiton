'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';

export default function AuthCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN') {
        router.push('/account');
      }
    });
  }, [router]);

  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      <p className="text-warm-light">Signing you in...</p>
    </div>
  );
}
