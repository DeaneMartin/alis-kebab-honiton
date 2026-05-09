import Link from 'next/link';
import { ArrowRight, Phone } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] bg-warm-paper flex items-center">
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="font-display text-[8rem] sm:text-[10rem] font-bold tracking-tightest leading-none gradient-text-fire">
          404
        </div>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tightest">
          Page not found
        </h1>
        <p className="mt-3 text-warm-light leading-relaxed max-w-sm mx-auto">
          The page you&apos;re after has gone walkabout. Try the menu, or give us a ring.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/menu" className="btn-primary">
            Browse the menu <ArrowRight className="h-4 w-4" />
          </Link>
          <a href="tel:0140443518" className="btn-secondary">
            <Phone className="h-4 w-4" />
            01404 43518
          </a>
        </div>
      </div>
    </div>
  );
}
