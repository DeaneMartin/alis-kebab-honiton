'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ShoppingBag, Menu, X, Phone, Flame, Star } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useBasketDrawer } from '@/components/basket/BasketProvider';
import { useBasket } from '@/hooks/useBasket';
import { formatPrice } from '@/lib/utils/formatting';

const NAV_LINKS = [
  { href: '/menu',     label: 'Menu' },
  { href: '/about',    label: 'About us' },
  { href: '/account',  label: 'Sign in' },
];

export function Header({ logoUrl }: { logoUrl?: string | null }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { openBasket } = useBasketDrawer();
  const itemCount = useBasket((s) => s.itemCount);
  const total     = useBasket((s) => s.total);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-50">
      {/* Marquee bar */}
      <div className="bg-gradient-to-r from-brand-600 via-brand-500 to-saffron-500 text-white text-[13px]">
        <div className="mx-auto max-w-7xl px-4 py-1.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 truncate">
            <Flame className="h-3.5 w-3.5 shrink-0 animate-pulse-glow" />
            <span className="font-medium tracking-wide truncate">
              Open daily 3:30 PM — late on Fri & Sat. Free collection.
            </span>
          </div>
          <a href="tel:0140443518" className="hidden sm:flex items-center gap-1.5 font-semibold hover:underline shrink-0">
            <Phone className="h-3.5 w-3.5" />
            01404 43518
          </a>
        </div>
      </div>

      {/* Main header */}
      <div
        className={`transition-all duration-300 ${
          scrolled
            ? 'bg-warm-dark/95 backdrop-blur-lg shadow-lift'
            : 'bg-warm-dark'
        } text-white`}
      >
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex h-16 items-center justify-between gap-4 sm:h-[72px]">

            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 shrink-0 group">
              {logoUrl ? (
                <Image
                  src={logoUrl}
                  alt="Ali's Kebab House"
                  width={40}
                  height={40}
                  className="h-10 w-auto rounded-lg object-contain ring-1 ring-white/10 transition-transform duration-300 group-hover:rotate-[-2deg]"
                  unoptimized
                />
              ) : (
                <span className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-saffron-500 text-lg shadow-glow-brand ring-1 ring-white/10 transition-transform duration-300 group-hover:rotate-[-6deg]">
                  🍖
                </span>
              )}
              <div className="leading-tight">
                <span className="block font-display font-bold text-lg tracking-tightest">
                  Ali&apos;s Kebab House
                </span>
                <span className="hidden sm:flex items-center gap-1.5 text-[11px] text-white/55">
                  <Star className="h-3 w-3 fill-saffron-400 text-saffron-400" />
                  4.9 · Honiton
                </span>
              </div>
            </Link>

            {/* Desktop nav */}
            <nav className="hidden lg:flex items-center gap-1">
              {NAV_LINKS.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="relative px-4 py-2 text-sm font-medium text-white/75 hover:text-white transition-colors group"
                >
                  {l.label}
                  <span className="absolute inset-x-3 bottom-1 h-px bg-brand-400 origin-left scale-x-0 group-hover:scale-x-100 transition-transform" />
                </Link>
              ))}
            </nav>

            {/* CTA cluster */}
            <div className="flex items-center gap-2">
              <a
                href="tel:0140443518"
                className="hidden md:inline-flex h-10 w-10 items-center justify-center rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors"
                title="Call 01404 43518"
              >
                <Phone className="h-4 w-4" />
              </a>

              {/* Basket pill */}
              <button
                onClick={openBasket}
                className="relative inline-flex items-center gap-2 rounded-full bg-brand-500 pl-3 pr-2 py-2 text-sm font-semibold text-white shadow-glow-brand hover:bg-brand-600 active:scale-[0.97] transition-all"
              >
                <ShoppingBag className="h-4 w-4" />
                <span className="hidden sm:inline">Basket</span>
                <span className="ml-1 inline-flex items-center justify-center min-w-[1.75rem] h-7 px-2 rounded-full bg-warm-dark text-[12px] font-bold text-white tabular-nums">
                  {itemCount > 0 ? formatPrice(total) : '0'}
                </span>
                {itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-saffron-500 text-[10px] font-bold text-white ring-2 ring-warm-dark animate-tick">
                    {itemCount}
                  </span>
                )}
              </button>

              {/* Mobile toggle */}
              <button
                onClick={() => setMobileOpen((v) => !v)}
                className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-full text-white/75 hover:text-white hover:bg-white/10"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <nav className="lg:hidden border-t border-white/10 bg-warm-charcoal animate-fade-in-up">
            <div className="px-4 py-4 space-y-1">
              {NAV_LINKS.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between px-4 py-3 rounded-xl text-base font-semibold text-white/85 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <span>{l.label}</span>
                  <span className="text-white/30 text-sm">→</span>
                </Link>
              ))}
              <a
                href="tel:0140443518"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl mt-2 bg-brand-500/10 text-brand-300 font-semibold border border-brand-500/30"
              >
                <Phone className="h-4 w-4" />
                Call 01404 43518
              </a>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
