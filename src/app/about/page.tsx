import Link from 'next/link';
import { Phone, MapPin } from 'lucide-react';

export const metadata = {
  title: 'About us',
  description: "About Ali's Kebab House, Honiton.",
};

export default function AboutPage() {
  return (
    <div className="bg-warm-paper">
      <section className="bg-warm-dark text-white py-20 sm:py-24">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <span className="section-eyebrow text-saffron-400">About us</span>
          <h1 className="mt-3 font-display font-bold text-5xl sm:text-6xl tracking-tightest">
            Our story
          </h1>
          <p className="mt-4 text-white/65 text-lg max-w-2xl mx-auto">
            Coming soon.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-20">
        <div className="card p-8 sm:p-12 text-center space-y-6">
          <p className="text-warm-light leading-relaxed">
            We&apos;re putting together our story. Check back soon — or come and see us
            in person at 135A High Street, Honiton.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <a href="tel:0140443518" className="btn-primary">
              <Phone className="h-4 w-4" />
              01404 43518
            </a>
            <a
              href="https://maps.google.com/?q=135A+High+Street,+Honiton,+EX14+1HR"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary"
            >
              <MapPin className="h-4 w-4" />
              Get directions
            </a>
            <Link href="/menu" className="btn-secondary">
              View menu
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
