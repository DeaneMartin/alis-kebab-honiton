import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';

export const revalidate = 60;

export async function GET() {
  const [catsRes, prodsRes] = await Promise.all([
    supabaseAdmin
      .from('categories')
      .select('*')
      .eq('is_active', true)
      .order('sort_order'),
    supabaseAdmin
      .from('products')
      .select(
        '*, category:categories(name, slug), variants:product_variants(*), options:product_options(*, choices:product_option_choices(*)), addons:product_addons(*)'
      )
      .eq('is_active', true)
      .order('sort_order'),
  ]);

  return NextResponse.json({
    categories: catsRes.data || [],
    products: prodsRes.data || [],
  });
}
