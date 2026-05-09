import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { requireAdmin } from '@/lib/auth/admin-guard';

const ProductInput = z.object({
  category_id: z.string().uuid(),
  name: z.string().min(1).max(200),
  slug: z.string().min(1).max(200).regex(/^[a-z0-9-]+$/, 'Slug must be kebab-case'),
  description: z.string().max(2000).nullable().optional(),
  base_price: z.number().nonnegative(),
  is_popular: z.boolean().optional(),
  is_vegetarian: z.boolean().optional(),
  is_vegan: z.boolean().optional(),
  is_gluten_free: z.boolean().optional(),
  is_spicy: z.boolean().optional(),
  allergens: z.array(z.string()).optional(),
  sort_order: z.number().int().optional(),
  is_active: z.boolean().optional(),
  image_url: z.string().url().nullable().optional(),
});

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { data } = await supabaseAdmin
    .from('products')
    .select('*, category:categories(id, name, slug)')
    .eq('store_id', admin.storeId)
    .order('sort_order');
  return NextResponse.json({ products: data || [] });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const parsed = ProductInput.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const { data, error } = await supabaseAdmin
    .from('products')
    .insert({ ...parsed.data, store_id: admin.storeId })
    .select('*')
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await supabaseAdmin.from('audit_logs').insert({
    store_id: admin.storeId,
    admin_user_id: admin.adminUserId,
    action: 'product.create',
    entity_type: 'product',
    entity_id: data.id,
    new_values: data,
  });

  return NextResponse.json({ data });
}
