import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight, Star, Clock, MapPin, Phone, Truck, ShieldCheck, Flame,
  Award, Heart, Users,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { formatPrice } from '@/lib/utils/formatting';

export const revalidate = 60;

const CATEGORY_FALLBACK_IMG: Record<string, string> = {};
// Hero — close-up of doner kebab cooking, warm tones, cinematic.
const HERO_DISH: string | null = 'https://images.unsplash.com/photo-1599974579688-8dbdd335c77f?auto=format&fit=crop&w=2000&q=85';

async function getHomeData() {
  const supabase = await createClient();
  const [storeRes, catsRes, popularRes, hoursRes] = await Promise.all([
    supabase.from('stores').select('*').limit(1).single(),
    supabase.from('categories').select('*').eq('is_active', true).order('sort_order'),
    supabase
      .from('products')
      .select('*, category:categories(name, slug)')
      .eq('is_popular', true)
      .eq('is_active', true)
      .limit(8),
    supabase.from('store_hours').select('*').eq('type', 'collection').order('day_of_week'),
  ]);
  return {
    store:     storeRes.data,
    categories: catsRes.data || [],
    popular:    popularRes.data || [],
    hours:      hoursRes.data || [],
  };
}

export default async function HomePage() {
  const { categories, popular, hours } = await getHomeData();

  const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const isLateNight = (dow: number) => dow === 5 || dow === 6; // Fri/Sat

  const formatTime = (t: string) => t ? t.slice(0, 5) : '—';

  return (
    <>
      {/* ============================================================
          1. HERO — full-bleed cinematic
          ============================================================ */}
      <section className="relative isolate overflow-hidden bg-warm-dark text-white">
        {/* Cinematic kebabs-on-grill backdrop */}
        {HERO_DISH ? (
          <div className="absolute inset-0">
            <Image src={HERO_DISH} alt="" fill priority className="object-cover animate-kenburns" sizes="100vw" />
            {/* Single left-to-right wash: dark behind text, photo visible on right */}
            <div className="absolute inset-0 bg-gradient-to-r from-warm-dark/90 via-warm-dark/55 to-warm-dark/10" />
          </div>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-warm-dark via-warm-charcoal to-warm-dark" />
        )}

        {/* Subtle warm glows — kept light so the photo dominates */}
        <div className="pointer-events-none absolute inset-0 mix-blend-screen opacity-30">
          <div className="absolute -top-1/4 -right-1/4 h-[60vh] w-[60vh] rounded-full bg-brand-500/30 blur-[120px]" />
          <div className="absolute -bottom-1/3 -left-1/4 h-[50vh] w-[50vh] rounded-full bg-saffron-500/25 blur-[100px]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:py-28 lg:py-36">
          <div className="max-w-2xl space-y-7 animate-fade-in-up">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-[0.18em] uppercase backdrop-blur-md ring-1 ring-white/15">
              <Flame className="h-3.5 w-3.5 text-saffron-400" />
              Honiton · Devon
            </div>

            <h1 className="font-display font-bold text-5xl sm:text-6xl lg:text-7xl xl:text-8xl tracking-tightest leading-[0.95] text-balance">
              Real food.<br />
              <span className="gradient-text-fire">Real Honiton.</span>
            </h1>

            <p className="text-lg sm:text-xl text-white/75 leading-relaxed max-w-lg">
              Hand-prepared kebabs, hand-stretched pizzas, proper burgers — fired
              fresh on 135A High Street. Order direct, support your local.
            </p>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/65">
              <span className="flex items-center gap-1.5">
                <Star className="h-4 w-4 fill-saffron-400 text-saffron-400" />
                <strong className="text-white tabular-nums">4.9</strong> · 2,636 reviews
              </span>
              <span className="hidden sm:inline opacity-30">•</span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                Hygiene 5
              </span>
              <span className="hidden sm:inline opacity-30">•</span>
              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                30 min delivery
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                href="/menu"
                className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full bg-brand-500 px-9 py-4 text-base font-bold text-white shadow-glow-brand transition-transform hover:scale-[1.02] active:scale-[0.98]"
              >
                <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent skew-x-12 transition-transform duration-700 group-hover:translate-x-full" />
                <span className="relative">Order now</span>
                <ArrowRight className="relative h-5 w-5 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <a
                href="tel:0140443518"
                className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-white/25 bg-white/5 px-9 py-4 text-base font-bold text-white backdrop-blur-md hover:bg-white/10 hover:border-white/40 transition-colors"
              >
                <Phone className="h-5 w-5" />
                01404 43518
              </a>
            </div>
          </div>
        </div>

        {/* Bottom strip */}
        <div className="relative border-t border-white/10 bg-warm-dark/40 backdrop-blur">
          <div className="mx-auto max-w-7xl px-4">
            <div className="grid grid-cols-3 divide-x divide-white/10">
              {[
                { icon: Users,       stat: '2.6k', label: 'happy regulars' },
                { icon: Award,       stat: 'L5',   label: 'food hygiene rated' },
                { icon: Heart,       stat: '£0',   label: 'middleman fees' },
              ].map((s) => (
                <div key={s.label} className="flex items-center justify-center gap-3 py-5 px-4 text-center">
                  <s.icon className="h-5 w-5 text-saffron-400 shrink-0" />
                  <div className="text-left">
                    <div className="font-display font-bold text-lg text-white tabular-nums leading-none">{s.stat}</div>
                    <div className="text-[11px] uppercase tracking-wider text-white/50 mt-0.5">{s.label}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          2. HOW IT WORKS — refined three-step
          ============================================================ */}
      <section className="bg-warm-paper border-b border-warm-dark/5">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:py-20">
          <div className="grid gap-x-10 gap-y-8 lg:grid-cols-3 relative">
            {[
              { n: '01', title: 'Pick what you fancy', body: 'Browse the full menu — kebabs, pizzas, burgers, deals — customise every option.' },
              { n: '02', title: 'Pay in seconds',     body: 'Apple Pay, Google Pay, card, or cash on collection. No login required.' },
              { n: '03', title: 'Hot in 15–30 min',   body: 'Collect in 15 from 135A High Street, or we deliver in 30. Fresh from the grill.' },
            ].map((s, i) => (
              <div key={s.n} className="relative">
                <div className="font-display text-7xl font-bold tracking-tightest text-warm-dark/8 leading-none">
                  {s.n}
                </div>
                <h3 className="mt-2 font-display text-2xl font-bold text-warm-dark tracking-tightest">
                  {s.title}
                </h3>
                <p className="mt-2 text-warm-light leading-relaxed max-w-sm">{s.body}</p>
                {i < 2 && (
                  <div className="hidden lg:block absolute top-9 right-0 h-px w-1/4 bg-gradient-to-r from-warm-dark/10 to-transparent translate-x-12" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          3. CATEGORIES — large image cards, staggered
          ============================================================ */}
      {categories.length > 0 && (
        <section className="relative py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4">
            <div className="mb-12 flex items-end justify-between gap-6 flex-wrap">
              <div>
                <span className="section-eyebrow">The menu</span>
                <h2 className="section-title mt-2">What are you hungry for?</h2>
                <p className="section-lede">
                  Every dish is made-to-order, customised to taste. Tap a category to dive in.
                </p>
              </div>
              <Link href="/menu" className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-brand-500 hover:text-brand-600 transition-colors">
                Full menu <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
              {categories.slice(0, 12).map((cat, i) => {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const c = cat as any;
                const img = c.image_url || CATEGORY_FALLBACK_IMG[c.slug];
                // First two cards are larger on desktop
                const isFeatured = i === 0 || i === 1;
                return (
                  <Link
                    key={c.id}
                    href={`/menu/${c.slug}`}
                    className={`group relative overflow-hidden rounded-3xl bg-warm-charcoal shadow-soft hover:shadow-lift transition-all duration-300 ${
                      isFeatured ? 'aspect-[4/3] lg:col-span-2 lg:row-span-2 lg:aspect-auto' : 'aspect-square'
                    }`}
                  >
                    {img ? (
                      <Image
                        src={img}
                        alt={c.name}
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-6xl">🍽️</div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                      <h3 className={`font-display font-bold text-white tracking-tightest leading-none drop-shadow ${isFeatured ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl'}`}>
                        {c.name}
                      </h3>
                      {isFeatured && c.description && (
                        <p className="mt-2 text-sm text-white/85 line-clamp-2 max-w-xs">{c.description}</p>
                      )}
                    </div>
                    <div className="absolute top-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-warm-dark shadow-md transition-all duration-300 group-hover:bg-brand-500 group-hover:text-white group-hover:rotate-[-45deg]">
                      <ArrowRight className="h-4 w-4" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ============================================================
          4. POPULAR — scroll carousel on dark
          ============================================================ */}
      {popular.length > 0 && (
        <section className="bg-warm-dark text-white py-20 sm:py-24 relative overflow-hidden">
          <div className="absolute inset-0 opacity-30 pointer-events-none">
            <div className="absolute -top-1/4 left-1/3 h-96 w-96 rounded-full bg-brand-500/20 blur-3xl" />
            <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-saffron-500/20 blur-3xl" />
          </div>

          <div className="relative mx-auto max-w-7xl px-4">
            <div className="mb-12 flex items-end justify-between gap-6 flex-wrap">
              <div>
                <span className="section-eyebrow text-saffron-400">Top sellers</span>
                <h2 className="section-title mt-2 text-white">Chef&apos;s most-ordered</h2>
                <p className="section-lede text-white/60">The dishes Honiton can&apos;t stop reordering.</p>
              </div>
              <Link href="/menu" className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-saffron-400 hover:text-saffron-300 transition-colors">
                See full menu <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {popular.map((product, i) => {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const p = product as any;
                return (
                  <Link
                    key={p.id}
                    href={`/menu/${p.category?.slug || 'all'}`}
                    className="group relative overflow-hidden rounded-2xl bg-warm-charcoal/80 ring-1 ring-white/5 transition-all duration-300 hover:ring-brand-500/40 hover:-translate-y-1"
                    style={{ animationDelay: `${i * 60}ms` }}
                  >
                    <div className="relative aspect-[4/3] overflow-hidden">
                      {p.image_url ? (
                        <Image
                          src={p.image_url}
                          alt={p.name}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-110"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-5xl">🍽️</div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-warm-charcoal/95 via-warm-charcoal/30 to-transparent" />
                      <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-saffron-500 px-2.5 py-1 text-[11px] font-bold text-white tracking-wide uppercase shadow-glow-saffron">
                        <Flame className="h-3 w-3" /> Top
                      </span>
                    </div>
                    <div className="p-5">
                      <h3 className="font-display text-xl font-bold tracking-tightest text-white">
                        {p.name}
                      </h3>
                      <p className="mt-1 text-sm text-white/55 line-clamp-2 leading-snug">
                        {p.description || p.category?.name}
                      </p>
                      <div className="mt-4 flex items-center justify-between">
                        <span className="text-lg font-bold text-saffron-400 tabular-nums">
                          From {formatPrice(Number(p.base_price))}
                        </span>
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white/70 group-hover:bg-brand-500 group-hover:text-white transition-colors">
                          <ArrowRight className="h-4 w-4" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ============================================================
          5. WHY ORDER DIRECT — trust band
          ============================================================ */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4">
          <div className="grid gap-10 lg:grid-cols-2 items-center">
            <div>
              <span className="section-eyebrow">Why direct</span>
              <h2 className="section-title mt-2">Skip the fees. Support your local.</h2>
              <p className="section-lede">
                Third-party apps take up to 30% per order. We&apos;ve cut them out — fairer
                for us, fairer for you, same fresh food.
              </p>

              <div className="mt-8 space-y-4">
                {[
                  { icon: Heart,       title: 'Direct = better margins',     body: 'Every order helps a Honiton family business — not a Silicon Valley one.' },
                  { icon: ShieldCheck, title: 'Real card payments',          body: 'Apple Pay, Google Pay, card. Encrypted, PCI-compliant via Stripe.' },
                  { icon: Truck,       title: 'Our drivers, our fault',      body: 'Anything goes wrong, you call us — not a chatbot in another country.' },
                ].map((b) => (
                  <div key={b.title} className="flex items-start gap-4">
                    <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 ring-1 ring-brand-100">
                      <b.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="font-display font-bold text-warm-dark text-lg tracking-tightest">{b.title}</h4>
                      <p className="text-sm text-warm-light leading-relaxed mt-0.5">{b.body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="absolute -inset-6 rounded-[3rem] bg-gradient-to-br from-brand-500/15 to-saffron-500/15 blur-2xl" />
              <div className="relative aspect-square rounded-3xl bg-warm-dark text-white p-10 flex flex-col justify-center shadow-lift">
                <span className="section-eyebrow text-saffron-400">From the chef</span>
                <p className="font-display text-3xl font-bold tracking-tightest mt-3 leading-tight">
                  &ldquo;We&apos;ve cooked for Honiton for over a decade. Same hands. Same fire. Same family recipes.&rdquo;
                </p>
                <p className="mt-4 text-sm text-white/60">— Ali, owner</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          6. HOURS + FIND US
          ============================================================ */}
      <section className="bg-warm-paper border-y border-warm-dark/5">
        <div className="mx-auto max-w-7xl px-4 py-20">
          <div className="grid gap-12 lg:grid-cols-2">
            <div>
              <span className="section-eyebrow">Visit us</span>
              <h2 className="section-title mt-2">Opening hours</h2>
              <p className="section-lede">Last orders 30 minutes before close. Walk-ins welcome.</p>

              <div className="mt-8 divide-y divide-warm-dark/8 rounded-2xl border border-warm-dark/8 bg-white overflow-hidden">
                {(() => {
                  if (hours.length > 0) {
                    return hours.map((h: any) => {
                      const dow = Number(h.day_of_week);
                      const day = DAY_NAMES[dow] || 'Unknown';
                      const hl = isLateNight(dow);
                      const label = hl ? 'Late night' : h.is_closed ? 'Closed' : null;
                      return (
                        <div key={h.id || day} className={`flex items-center justify-between px-5 py-3.5 ${hl ? 'bg-brand-50/60' : ''}`}>
                          <span className={`font-semibold ${hl ? 'text-brand-600' : 'text-warm-dark'}`}>{day}</span>
                          <div className="text-right text-sm tabular-nums">
                            {h.is_closed ? (
                              <span className="text-warm-light/60 italic">Closed</span>
                            ) : (
                              <span className="text-warm-light">{formatTime(h.open_time)} – {formatTime(h.close_time)}</span>
                            )}
                            {label && <span className="block text-[11px] uppercase tracking-wider text-brand-500/70 mt-0.5">{label}</span>}
                          </div>
                        </div>
                      );
                    });
                  }
                  // Fallback for when no store_hours exist
                  return [
                    { day: 'Monday', hours: '15:30 – 23:00' },
                    { day: 'Tuesday', hours: '15:30 – 23:00' },
                    { day: 'Wednesday', hours: '15:30 – 23:00' },
                    { day: 'Thursday', hours: '15:30 – 23:00' },
                    { day: 'Friday', hours: '15:30 – 01:00', highlight: true },
                    { day: 'Saturday', hours: '15:30 – 01:00', highlight: true },
                    { day: 'Sunday', hours: '15:30 – 23:00' },
                  ].map(({ day, hours: hrs, highlight }) => (
                    <div key={day} className={`flex items-center justify-between px-5 py-3.5 ${highlight ? 'bg-brand-50/60' : ''}`}>
                      <span className={`font-semibold ${highlight ? 'text-brand-600' : 'text-warm-dark'}`}>{day}</span>
                      <div className="text-right text-sm tabular-nums">
                        <span className="text-warm-light">{hrs}</span>
                        {highlight && <span className="block text-[11px] uppercase tracking-wider text-brand-500/70 mt-0.5">Late night</span>}
                      </div>
                    </div>
                  ));
                })()}
              </div>
            </div>

            <div>
              <span className="section-eyebrow">Find us</span>
              <h2 className="section-title mt-2">135A High Street</h2>
              <p className="section-lede">Right in the centre of Honiton, easy to find, easy to collect.</p>

              <div className="mt-8 relative aspect-[4/3] rounded-2xl overflow-hidden shadow-lift">
                <iframe
                  title="Ali's Kebab House map"
                  src="https://www.google.com/maps/embed/v1/place?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8&q=135A+High+Street,Honiton,Devon,EX14+1HR&zoom=16"
                  className="absolute inset-0 h-full w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <a href="tel:0140443518" className="card p-4 text-left hover:shadow-lift transition-all">
                  <Phone className="h-5 w-5 text-brand-500 mb-2" />
                  <p className="font-semibold text-warm-dark">01404 43518</p>
                  <p className="text-xs text-warm-light">Tap to call</p>
                </a>
                <a
                  href="https://maps.google.com/?q=135A+High+Street,+Honiton,+EX14+1HR"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="card p-4 text-left hover:shadow-lift transition-all"
                >
                  <MapPin className="h-5 w-5 text-brand-500 mb-2" />
                  <p className="font-semibold text-warm-dark">EX14 1HR</p>
                  <p className="text-xs text-warm-light">Get directions →</p>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          7. CTA BANNER
          ============================================================ */}
      <section className="relative overflow-hidden bg-warm-dark text-white">
        <div className="absolute inset-0 opacity-50">
          <div className="absolute -top-1/3 left-1/4 h-96 w-96 rounded-full bg-brand-500/40 blur-3xl" />
          <div className="absolute -bottom-1/3 right-1/4 h-96 w-96 rounded-full bg-saffron-500/30 blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-4xl px-4 py-20 text-center">
          <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tightest text-balance">
            Hungry? Let&apos;s sort it.
          </h2>
          <p className="mt-4 text-white/70 max-w-xl mx-auto leading-relaxed">
            Fresh kebabs, pizzas, burgers — fired to order, hot and fast. Order direct in 60 seconds.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/menu"
              className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full bg-white px-9 py-4 text-base font-bold text-warm-dark shadow-lift transition-transform hover:scale-[1.02] active:scale-[0.98]"
            >
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-brand-500/15 to-transparent skew-x-12 transition-transform duration-700 group-hover:translate-x-full" />
              <span className="relative">Order now</span>
              <ArrowRight className="relative h-5 w-5 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <a
              href="tel:0140443518"
              className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-white/25 bg-white/5 px-9 py-4 text-base font-bold text-white backdrop-blur-md hover:bg-white/10 hover:border-white/40 transition-colors"
            >
              <Phone className="h-5 w-5" />
              01404 43518
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
