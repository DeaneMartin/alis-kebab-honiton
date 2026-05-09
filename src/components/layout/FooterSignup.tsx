'use client';

import { useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

export function FooterSignup() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    setErr(null);
    try {
      const res = await fetch('/api/customers/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, marketing_consent: true }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Could not sign you up');
      }
      setDone(true);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="rounded-2xl bg-white/5 border border-white/10 p-6 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-green-500/15 text-green-400">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display font-bold text-lg tracking-tightest">You&apos;re in.</p>
            <p className="text-sm text-white/60">Watch your inbox — first offer drops soon.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-2xl bg-white/5 border border-white/10 p-2 pl-4 pr-2 backdrop-blur-md flex items-center gap-2">
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@email.com"
        className="flex-1 bg-transparent text-white placeholder:text-white/30 text-base focus:outline-none py-3"
        autoComplete="email"
        aria-label="Email address"
      />
      <button
        type="submit"
        disabled={loading || !email}
        className="inline-flex items-center gap-1.5 rounded-full bg-brand-500 hover:bg-brand-600 px-5 py-2.5 text-sm font-bold text-white shadow-glow-brand active:scale-[0.97] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Joining…' : (
          <>
            Join <ArrowRight className="h-4 w-4" />
          </>
        )}
      </button>
      {err && (
        <span className="absolute mt-16 text-xs text-red-400">{err}</span>
      )}
    </form>
  );
}
