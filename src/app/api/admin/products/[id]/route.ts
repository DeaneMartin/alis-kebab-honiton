import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { requireAdmin } from '@/lib/auth/admin-guard';

const ProductPatch = z.object({
  category_id: z.string().uuid().optional(),
  name: z.string().min(1).max(200).optional(),
  slug: z.string().min(1).max(200).regex(/^[a-z0-9-]+$/).optional(),
  description: z.string().max(2000).nullable().optional(),
  base_price: z.number().nonnegative().optional(),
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

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;

  const { data } = await supabaseAdmin
    .from('products')
    .select('*, variants:product_variants(*), options:product_options(*, choices:product_option_choices(*)), addons:product_addons(*)')
    .eq('id', id)
    .eq('store_id', admin.storeId)
    .single();
  if (!data) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ data });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;

  const parsed = ProductPatch.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const { data: existing } = await supabaseAdmin
    .from('products').select('*').eq('id', id).eq('store_id', admin.storeId).single();
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const { data, error } = await supabaseAdmin
    .from('products')
    .update(parsed.data)
    .eq('id', id)
    .eq('store_id', admin.storeId)
    .select('*')
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await supabaseAdmin.from('audit_logs').insert({
    store_id: admin.storeId,
    admin_user_id: admin.adminUserId,
    action: 'product.update',
    entity_type: 'product',
    entity_id: id,
    old_values: existing,
    new_values: data,
  });
  return NextResponse.json({ data });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;

  const { error } = await supabaseAdmin
    .from('products')
    .delete()
    .eq('id', id)
    .eq('store_id', admin.storeId);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await supabaseAdmin.from('audit_logs').insert({
    store_id: admin.storeId,
    admin_user_id: admin.adminUserId,
    action: 'product.delete',
    entity_type: 'product',
    entity_id: id,
  });
  return NextResponse.json({ ok: true });
}
