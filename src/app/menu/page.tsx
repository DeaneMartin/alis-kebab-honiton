import Link from 'next/link';
import Image from 'next/image';
import { Search, Phone, Clock } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { CategoryNav } from '@/components/menu/CategoryNav';
import { ProductCard } from '@/components/menu/ProductCard';

export const revalidate = 60;

async function getMenuData() {
  const supabase = await createClient();
  const [catsRes, prodsRes] = await Promise.all([
    supabase.from('categories').select('*').eq('is_active', true).order('sort_order'),
    supabase
      .from('products')
      .select(
        '*, category:categories(name, slug), variants:product_variants(*), options:product_options(*, choices:product_option_choices(*)), addons:product_addons(*)'
      )
      .eq('is_active', true)
      .order('sort_order'),
  ]);
  return {
    categories: catsRes.data || [],
    products:    prodsRes.data || [],
  };
}

const HERO: string | null = null;

export default async function MenuPage() {
  const { categories, products } = await getMenuData();

  if (categories.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-display text-4xl font-bold tracking-tightest mb-3">Menu coming soon</h1>
        <p className="text-warm-light mb-6">
          Our online menu is being set up. Please call{' '}
          <a href="tel:0140443518" className="text-brand-500 font-medium underline">01404 43518</a>{' '}
          to place an order.
        </p>
        <Link href="/" className="btn-secondary">Back to home</Link>
      </div>
    );
  }

  return (
    <>
      {/* Hero strip — typographic, no photo until client uploads */}
      <section className="relative h-[36vh] min-h-[300px] overflow-hidden bg-warm-dark text-white">
        {HERO ? (
          <>
            <Image src={HERO} alt="" fill priority className="object-cover" sizes="100vw" />
            <div className="absolute inset-0 bg-gradient-to-r from-warm-dark via-warm-dark/80 to-warm-dark/40" />
          </>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-warm-dark via-warm-charcoal to-warm-dark" />
        )}
        <div className="pointer-events-none absolute inset-0 mix-blend-screen opacity-40">
          <div className="absolute -top-1/4 -right-1/4 h-[40vh] w-[40vh] rounded-full bg-brand-500/30 blur-[100px]" />
          <div className="absolute -bottom-1/3 -left-1/4 h-[40vh] w-[40vh] rounded-full bg-saffron-500/25 blur-[100px]" />
        </div>
        <div className="relative h-full mx-auto max-w-7xl px-4 flex flex-col justify-end pb-10">
          <span className="section-eyebrow text-saffron-400">The full menu</span>
          <h1 className="mt-2 font-display text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tightest leading-[0.95]">
            Order what you fancy
          </h1>
          <p className="mt-3 max-w-xl text-white/75 leading-relaxed">
            Every dish is fired fresh on 135A High Street. Tap an item to customise size, sauces, and extras.
          </p>
          <div className="mt-5 flex flex-wrap gap-3 text-sm text-white/70">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 ring-1 ring-white/15">
              <Clock className="h-4 w-4" /> 15–30 min
            </span>
            <a href="tel:0140443518" className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 ring-1 ring-white/15 hover:bg-white/15 transition">
              <Phone className="h-4 w-4" /> 01404 43518
            </a>
          </div>
        </div>
      </section>

      {/* Sticky category rail */}
      <CategoryNav categories={categories} />

      {/* Sections */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:py-14">
        {/* Search (UI-only for now) */}
        <div className="relative mb-10 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-warm-light/60" />
          <input
            type="text"
            placeholder="Search the menu…"
            className="input-field pl-11 pr-4"
          />
        </div>

        {categories.map((cat) => {
          const catProducts = products.filter(
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (p) => (p as any).category?.slug === cat.slug
          );
          if (catProducts.length === 0) return null;
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const c = cat as any;

          return (
            <div key={cat.id} id={cat.slug} className="scroll-mt-44 mb-16 sm:mb-20">
              <div className="mb-6 flex items-end justify-between gap-4 flex-wrap">
                <div>
                  <h2 className="section-title">{c.name}</h2>
                  {c.description && (
                    <p className="mt-1.5 text-warm-light max-w-xl">{c.description}</p>
                  )}
                </div>
                <Link
                  href={`/menu/${c.slug}`}
                  className="text-sm font-semibold text-brand-500 hover:text-brand-600 transition-colors"
                >
                  View all {catProducts.length} →
                </Link>
              </div>

              <div className="grid gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {catProducts.slice(0, 8).map((product) => (
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  <ProductCard key={product.id} product={product as any} />
                ))}
              </div>
            </div>
          );
        })}
      </section>
    </>
  );
}
