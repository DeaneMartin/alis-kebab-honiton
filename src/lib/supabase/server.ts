import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import type { Database } from '@/types/database';

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options: Record<string, unknown> }[]) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Can be ignored in Server Components
          }
        },
      },
    }
  );
}

export async function getStore() {
  const supabase = await createClient();
  const { data } = await supabase
    .from('stores')
    .select('*')
    .limit(1)
    .single();
  return data;
}

export async function getCategories() {
  const supabase = await createClient();
  const { data } = await supabase
    .from('categories')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');
  return data || [];
}

export async function getProducts() {
  const supabase = await createClient();
  const { data } = await supabase
    .from('products')
    .select('*, category:categories(*), variants:product_variants(*), options:product_options(*, choices:product_option_choices(*)), addons:product_addons(*)')
    .eq('is_active', true)
    .order('sort_order');
  return data || [];
}

export async function getProductsByCategory(slug: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from('products')
    .select('*, category:categories!inner(*), variants:product_variants(*), options:product_options(*, choices:product_option_choices(*)), addons:product_addons(*)')
    .eq('category.slug', slug)
    .eq('is_active', true)
    .order('sort_order');
  return data || [];
}

export async function getStoreHours() {
  const supabase = await createClient();
  const { data } = await supabase
    .from('store_hours')
    .select('*')
    .order('day_of_week');
  return data || [];
}

export async function getOrder(orderId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from('orders')
    .select('*, items:order_items(*, options:order_item_options(*), addons:order_item_addons(*))')
    .eq('id', orderId)
    .single();
  return data;
}

export async function getCustomerOrders(customerId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from('orders')
    .select('*, items:order_items(*)')
    .eq('customer_id', customerId)
    .order('created_at', { ascending: false });
  return data || [];
}
