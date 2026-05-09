import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { requireAdmin } from '@/lib/auth/admin-guard';

const VariantInput = z.object({
  name: z.string(),
  price_adjustment: z.number().default(0),
  is_default: z.boolean().optional(),
});

const ProductInput = z.object({
  name: z.string(),
  slug: z.string(),
  description: z.string().nullable().optional(),
  base_price: z.number().nonnegative(),
  is_popular: z.boolean().optional(),
  is_vegetarian: z.boolean().optional(),
  is_vegan: z.boolean().optional(),
  is_gluten_free: z.boolean().optional(),
  is_spicy: z.boolean().optional(),
  allergens: z.array(z.string()).optional(),
  variants: z.array(VariantInput).optional(),
});

const CategoryInput = z.object({
  name: z.string(),
  slug: z.string(),
  description: z.string().optional(),
  sort_order: z.number().int().optional(),
  products: z.array(ProductInput).default([]),
});

const ImportPayload = z.object({
  categories: z.array(CategoryInput),
});

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const parsed = ImportPayload.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid menu payload', details: parsed.error.issues }, { status: 400 });
  }

  let categoryCount = 0;
  let productCount = 0;
  let variantCount = 0;

  for (const [idx, cat] of parsed.data.categories.entries()) {
    const { data: catRow } = await supabaseAdmin
      .from('categories')
      .upsert(
        {
          store_id: admin.storeId,
          name: cat.name,
          slug: cat.slug,
          description: cat.description ?? null,
          sort_order: cat.sort_order ?? idx + 1,
          is_active: true,
        },
        { onConflict: 'store_id,slug' }
      )
      .select('id')
      .single();
    if (!catRow) continue;
    categoryCount++;

    for (const [pIdx, p] of cat.products.entries()) {
      const { data: prodRow } = await supabaseAdmin
        .from('products')
        .upsert(
          {
            store_id: admin.storeId,
            category_id: catRow.id,
            name: p.name,
            slug: p.slug,
            description: p.description ?? null,
            base_price: p.base_price,
            is_popular: !!p.is_popular,
            is_vegetarian: !!p.is_vegetarian,
            is_vegan: !!p.is_vegan,
            is_gluten_free: !!p.is_gluten_free,
            is_spicy: !!p.is_spicy,
            allergens: p.allergens ?? [],
            sort_order: pIdx + 1,
            is_active: true,
          },
          { onConflict: 'store_id,slug' }
        )
        .select('id')
        .single();
      if (!prodRow) continue;
      productCount++;

      await supabaseAdmin.from('product_variants').delete().eq('product_id', prodRow.id);
      for (const [vIdx, v] of (p.variants || []).entries()) {
        await supabaseAdmin.from('product_variants').insert({
          product_id: prodRow.id,
          name: v.name,
          price_adjustment: v.price_adjustment,
          is_default: v.is_default ?? vIdx === 0,
          sort_order: vIdx,
          is_active: true,
        });
        variantCount++;
      }
    }
  }

  await supabaseAdmin.from('audit_logs').insert({
    store_id: admin.storeId,
    admin_user_id: admin.adminUserId,
    action: 'menu.import',
    entity_type: 'menu',
    new_values: { categoryCount, productCount, variantCount },
  });

  return NextResponse.json({ ok: true, categoryCount, productCount, variantCount });
}
