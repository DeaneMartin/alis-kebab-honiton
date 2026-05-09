import Link from 'next/link';
import { FooterSignup } from './FooterSignup';

export function Footer() {
  return (
    <footer className="bg-warm-dark text-white">
      {/* Newsletter strip */}
      <div className="border-b border-white/10 bg-gradient-to-br from-warm-charcoal via-warm-dark to-warm-charcoal">
        <div className="mx-auto max-w-7xl px-4 py-12">
          <div className="grid gap-8 lg:grid-cols-2 lg:gap-12 items-center">
            <div>
              <span className="section-eyebrow text-saffron-400">Member offers</span>
              <h3 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tightest">
                Get the good stuff first.
              </h3>
              <p className="mt-2 text-white/60 max-w-md leading-relaxed">
                Pop your email in for member-only deals, new menu launches, and
                a wee 10% off your first online order. No spam — just food.
              </p>
            </div>
            <FooterSignup />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* About */}
          <div>
            <h3 className="font-display text-lg font-bold tracking-tightest mb-3">
              Ali&apos;s Kebab House
            </h3>
            <p className="text-sm text-white/60 leading-relaxed">
              Honiton&apos;s go-to kebab house — fresh grilled kebabs, hand-stretched
              pizzas, proper burgers and takeaway favourites from 135A High Street.
            </p>
          </div>

          {/* Order */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-white/40 mb-3">
              Order
            </h3>
            <ul className="space-y-2">
              <li><Link href="/menu" className="text-sm text-white/70 hover:text-white transition-colors">Full menu</Link></li>
              <li><Link href="/menu/burgers" className="text-sm text-white/70 hover:text-white transition-colors">Burgers</Link></li>
              <li><Link href="/menu/grill-kebabs" className="text-sm text-white/70 hover:text-white transition-colors">Kebabs</Link></li>
              <li><Link href="/menu/pizzas" className="text-sm text-white/70 hover:text-white transition-colors">Pizzas</Link></li>
              <li><Link href="/menu/combo-meal-deals" className="text-sm text-white/70 hover:text-white transition-colors">Meal deals</Link></li>
            </ul>
          </div>

          {/* Info */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-white/40 mb-3">
              Info
            </h3>
            <ul className="space-y-2">
              <li><Link href="/about" className="text-sm text-white/70 hover:text-white transition-colors">About us</Link></li>
              <li><Link href="/account" className="text-sm text-white/70 hover:text-white transition-colors">Sign in</Link></li>
              <li><Link href="/account/orders" className="text-sm text-white/70 hover:text-white transition-colors">Order history</Link></li>
              <li><Link href="/privacy" className="text-sm text-white/70 hover:text-white transition-colors">Privacy</Link></li>
              <li><Link href="/terms" className="text-sm text-white/70 hover:text-white transition-colors">Terms</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-white/40 mb-3">
              Contact
            </h3>
            <ul className="space-y-2 text-sm text-white/70">
              <li>135A High Street</li>
              <li>Honiton, Devon</li>
              <li>EX14 1HR</li>
              <li className="pt-2">
                <a href="tel:0140443518" className="text-white hover:underline">01404 43518</a>
              </li>
              <li className="text-[11px] text-white/40 pt-2">
                Open daily 3:30 PM — late on Fri &amp; Sat
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/40">
          <p>© {new Date().getFullYear()} Ali&apos;s Kebab House. All rights reserved.</p>
          <p>135A High Street, Honiton, Devon, EX14 1HR</p>
        </div>
      </div>
    </footer>
  );
}
