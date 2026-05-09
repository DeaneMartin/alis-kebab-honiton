import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowLeft, Flame, Leaf, Star, Phone, Clock } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { formatPrice } from '@/lib/utils/formatting';
import { ProductCard } from '@/components/menu/ProductCard';

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from('products')
    .select('name, description, image_url')
    .eq('slug', slug)
    .single();

  return {
    title: data?.name || 'Product',
    description: data?.description || `Order ${data?.name} from Ali's Kebab House`,
    openGraph: data?.image_url ? { images: [{ url: data.image_url }] } : undefined,
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: product } = await supabase
    .from('products')
    .select('*, category:categories(name, slug), variants:product_variants(*), options:product_options(*, choices:product_option_choices(*)), addons:product_addons(*)')
    .eq('slug', slug)
    .eq('is_active', true)
    .single();

  if (!product) notFound();

  // Sibling products from same category
  const { data: siblings } = await supabase
    .from('products')
    .select('*, category:categories(name, slug), variants:product_variants(*), options:product_options(*, choices:product_option_choices(*)), addons:product_addons(*)')
    .eq('category_id', product.category_id)
    .eq('is_active', true)
    .neq('id', product.id)
    .limit(4);

  const variants = product.variants || [];
  const lowestPrice = variants.length
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ? Number(product.base_price) + Math.min(...variants.map((v: any) => Number(v.price_adjustment) || 0))
    : Number(product.base_price);

  return (
    <article className="bg-warm-paper">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:py-10">
        <Link
          href={`/menu/${product.category?.slug || ''}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-warm-light hover:text-brand-500 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to {product.category?.name || 'menu'}
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
          {/* Image */}
          <div className="relative aspect-[4/3] rounded-3xl overflow-hidden bg-warm-cream shadow-lift">
            {product.image_url ? (
              <Image
                src={product.image_url}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 600px"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-8xl opacity-30">🍽️</div>
            )}
            <div className="absolute top-4 left-4 flex flex-wrap gap-2 max-w-[calc(100%-2rem)]">
              {product.is_popular && (
                <span className="inline-flex items-center gap-1 rounded-full bg-brand-500 px-3 py-1 text-xs font-bold text-white tracking-wide uppercase shadow-glow-brand">
                  <Star className="h-3 w-3 fill-current" /> Top seller
                </span>
              )}
              {product.is_vegetarian && (
                <span className="inline-flex items-center gap-1 rounded-full bg-green-500 px-3 py-1 text-xs font-bold text-white tracking-wide uppercase">
                  <Leaf className="h-3 w-3" /> Veggie
                </span>
              )}
              {product.is_spicy && (
                <span className="inline-flex items-center gap-1 rounded-full bg-saffron-500 px-3 py-1 text-xs font-bold text-white tracking-wide uppercase">
                  <Flame className="h-3 w-3" /> Spicy
                </span>
              )}
            </div>
          </div>

          {/* Detail */}
          <div className="space-y-6">
            <div>
              <span className="section-eyebrow">{product.category?.name}</span>
              <h1 className="mt-2 font-display font-bold text-4xl sm:text-5xl tracking-tightest text-balance">
                {product.name}
              </h1>
              {product.description && (
                <p className="mt-3 text-lg text-warm-light leading-relaxed">{product.description}</p>
              )}
            </div>

            <div className="card p-5 bg-white">
              <div className="flex items-baseline gap-3 flex-wrap">
                {variants.length > 0 && (
                  <span className="text-sm uppercase tracking-wider text-warm-light/70">From</span>
                )}
                <p className="font-display text-4xl font-bold text-brand-500 tabular-nums">
                  {formatPrice(lowestPrice)}
                </p>
              </div>
              {variants.length > 0 && (
                <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {variants.map((v: any) => (
                    <div key={v.id} className="rounded-xl border border-warm-dark/8 bg-warm-cream px-3 py-2">
                      <p className="text-xs font-semibold text-warm-dark line-clamp-1">{v.name}</p>
                      <p className="font-display font-bold text-brand-500 tabular-nums text-sm">
                        {formatPrice(Number(product.base_price) + (Number(v.price_adjustment) || 0))}
                      </p>
                    </div>
                  ))}
                </div>
              )}
              <Link
                href={`/menu/${product.category?.slug || ''}#${product.slug}`}
                className="mt-5 btn-primary w-full text-center"
              >
                Order this dish
              </Link>
            </div>

            {product.allergens?.length > 0 && (
              <div className="rounded-2xl bg-saffron-50 border border-saffron-200 px-4 py-3 text-sm text-saffron-900">
                <p className="font-semibold">Allergens</p>
                <p>{product.allergens.join(' · ')}</p>
                <p className="mt-1 text-xs text-saffron-800/80">
                  Call <a href="tel:0140443518" className="underline">01404 43518</a> if you have any dietary requirements.
                </p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="card p-3 flex items-center gap-2">
                <Clock className="h-4 w-4 text-brand-500" />
                <div>
                  <p className="font-semibold">15 min</p>
                  <p className="text-xs text-warm-light">Collection</p>
                </div>
              </div>
              <a href="tel:0140443518" className="card p-3 flex items-center gap-2 hover:shadow-lift transition-all">
                <Phone className="h-4 w-4 text-brand-500" />
                <div>
                  <p className="font-semibold">01404 43518</p>
                  <p className="text-xs text-warm-light">Call us</p>
                </div>
              </a>
            </div>
          </div>
        </div>

        {siblings && siblings.length > 0 && (
          <section className="mt-16">
            <h2 className="font-display text-2xl font-bold tracking-tightest mb-6">More from {product.category?.name}</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {siblings.map((s: any) => <ProductCard key={s.id} product={s} />)}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
