import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { ProductCard } from '@/components/menu/ProductCard';

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from('categories')
    .select('name, description')
    .eq('slug', category)
    .single();

  return data
    ? {
        title: `${data.name} | Ali's Kebab House`,
        description: data.description || `Order ${data.name.toLowerCase()} from Ali's Kebab House in Honiton.`,
      }
    : { title: "Menu | Ali's Kebab House" };
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const supabase = await createClient();

  const { data: categoryData } = await supabase
    .from('categories')
    .select('*')
    .eq('slug', category)
    .eq('is_active', true)
    .single();

  if (!categoryData) notFound();

  const { data: products } = await supabase
    .from('products')
    .select(
      '*, category:categories(name, slug), variants:product_variants(*), options:product_options(*, choices:product_option_choices(*)), addons:product_addons(*)'
    )
    .eq('category_id', categoryData.id)
    .eq('is_active', true)
    .order('sort_order');

  const list = products || [];

  return (
    <>
      <section className="bg-warm-dark py-10 sm:py-12 text-white">
        <div className="mx-auto max-w-7xl px-4">
          <Link
            href="/menu"
            className="inline-flex items-center gap-1 text-sm text-white/60 hover:text-white mb-3 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Full menu
          </Link>
          <span className="section-eyebrow text-saffron-400">Category</span>
          <h1 className="mt-1 font-display text-4xl sm:text-5xl font-bold tracking-tightest">
            {categoryData.name}
          </h1>
          {categoryData.description && (
            <p className="mt-2 text-white/65 max-w-xl">{categoryData.description}</p>
          )}
          <p className="mt-2 text-sm text-white/40">
            {list.length} {list.length === 1 ? 'item' : 'items'}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:py-12">
        {list.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-warm-light text-lg">No items in this category yet.</p>
            <Link href="/menu" className="btn-primary mt-4">View full menu</Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            {list.map((product: any) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
