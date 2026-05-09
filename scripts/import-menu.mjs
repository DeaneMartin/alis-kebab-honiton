#!/usr/bin/env node
/**
 * Menu importer — JSON or CSV → Supabase.
 *
 * Usage:
 *   node scripts/import-menu.mjs                       # imports data/menu_sample.json
 *   node scripts/import-menu.mjs data/my_menu.json
 *   node scripts/import-menu.mjs data/my_menu.csv
 *   npm run seed                                       # alias for the JSON sample
 *
 * Idempotent: existing categories/products by slug are updated, not duplicated.
 */
import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import { resolve, dirname, extname } from 'path';
import { fileURLToPath } from 'url';
import { readFile } from 'fs/promises';

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(__dirname, '..', '.env.local') });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

function parseCSV(text) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  const header = splitCSVLine(lines.shift());
  const byCategory = {};
  for (const line of lines) {
    const cells = splitCSVLine(line);
    const row = Object.fromEntries(header.map((h, i) => [h, cells[i] ?? '']));
    const cat = (byCategory[row.category_slug] ||= {
      name: row.category_name,
      slug: row.category_slug,
      description: '',
      sort_order: 0,
      products: [],
    });
    cat.products.push({
      name: row.product_name,
      slug: row.product_slug,
      description: row.description,
      base_price: Number(row.base_price),
      is_popular: row.is_popular === 'true',
      is_vegetarian: row.is_vegetarian === 'true',
      is_spicy: row.is_spicy === 'true',
      allergens: row.allergens ? row.allergens.split(';').map((s) => s.trim()).filter(Boolean) : [],
      variants: row.variants
        ? row.variants.split(';').filter(Boolean).map((v, i) => {
            const [name, adj] = v.split(':');
            return { name: name.trim(), price_adjustment: Number(adj || 0), is_default: i === 0 };
          })
        : [],
    });
  }
  return { categories: Object.values(byCategory) };
}

function splitCSVLine(line) {
  const out = [];
  let cur = '';
  let inQ = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (inQ) {
      if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (c === '"') inQ = false;
      else cur += c;
    } else {
      if (c === ',') { out.push(cur); cur = ''; }
      else if (c === '"') inQ = true;
      else cur += c;
    }
  }
  out.push(cur);
  return out;
}

async function main() {
  const file = process.argv[2] || resolve(__dirname, '..', 'data', 'menu_sample.json');
  const text = await readFile(file, 'utf8');
  const data = extname(file) === '.csv' ? parseCSV(text) : JSON.parse(text);

  if (!data.categories?.length) {
    throw new Error('Menu file has no categories');
  }

  const { data: store, error: storeErr } = await supabase
    .from('stores')
    .select('id')
    .limit(1)
    .single();
  if (storeErr || !store) {
    console.error('❌ Could not find a store row. Run docs/DB-FIX-AND-SEED.sql in Supabase first.');
    process.exit(1);
  }

  let categoryCount = 0;
  let productCount = 0;
  let variantCount = 0;

  // Manual upsert helper — works whether or not the table has a UNIQUE constraint.
  async function upsertBy(table, lookup, payload) {
    const { data: existing } = await supabase.from(table).select('id').match(lookup).maybeSingle();
    if (existing?.id) {
      const { data, error } = await supabase.from(table).update(payload).eq('id', existing.id).select('id').single();
      return { data, error };
    }
    const { data, error } = await supabase.from(table).insert({ ...lookup, ...payload }).select('id').single();
    return { data, error };
  }

  for (const [idx, cat] of data.categories.entries()) {
    const { data: catRow, error: catErr } = await upsertBy(
      'categories',
      { store_id: store.id, slug: cat.slug },
      {
        name: cat.name,
        description: cat.description ?? null,
        image_url: cat.image_url ?? null,
        sort_order: cat.sort_order ?? idx + 1,
        is_active: true,
      }
    );

    if (catErr || !catRow) {
      console.error(`  ✗ category ${cat.slug}:`, catErr?.message);
      continue;
    }
    categoryCount++;
    console.log(`  ✓ category: ${cat.name}`);

    for (const [pIdx, p] of (cat.products || []).entries()) {
      const { data: prodRow, error: prodErr } = await upsertBy(
        'products',
        { store_id: store.id, slug: p.slug },
        {
          category_id: catRow.id,
          name: p.name,
          description: p.description ?? null,
          image_url: p.image_url ?? null,
          base_price: p.base_price,
          is_popular: !!p.is_popular,
          is_vegetarian: !!p.is_vegetarian,
          is_vegan: !!p.is_vegan,
          is_gluten_free: !!p.is_gluten_free,
          is_spicy: !!p.is_spicy,
          allergens: p.allergens ?? [],
          sort_order: p.sort_order ?? pIdx + 1,
          is_active: true,
        }
      );

      if (prodErr || !prodRow) {
        console.error(`    ✗ product ${p.slug}:`, prodErr?.message);
        continue;
      }
      productCount++;

      // Wipe-and-replace variants/options/addons (simplest correct semantics)
      await supabase.from('product_variants').delete().eq('product_id', prodRow.id);
      for (const [vIdx, v] of (p.variants || []).entries()) {
        await supabase.from('product_variants').insert({
          product_id: prodRow.id,
          name: v.name,
          price_adjustment: Number(v.price_adjustment) || 0,
          is_default: !!v.is_default || vIdx === 0,
          sort_order: vIdx,
          is_active: true,
        });
        variantCount++;
      }

      if (p.options?.length) {
        await supabase.from('product_options').delete().eq('product_id', prodRow.id);
        for (const opt of p.options) {
          const { data: optRow } = await supabase
            .from('product_options')
            .insert({
              product_id: prodRow.id,
              name: opt.name,
              option_type: opt.option_type ?? 'single',
              is_required: !!opt.is_required,
            })
            .select('id')
            .single();
          if (optRow) {
            for (const choice of opt.choices || []) {
              await supabase.from('product_option_choices').insert({
                option_id: optRow.id,
                name: choice.name,
                price_adjustment: Number(choice.price_adjustment) || 0,
                is_active: true,
              });
            }
          }
        }
      }

      if (p.addons?.length) {
        await supabase.from('product_addons').delete().eq('product_id', prodRow.id);
        for (const a of p.addons) {
          await supabase.from('product_addons').insert({
            product_id: prodRow.id,
            name: a.name,
            price: Number(a.price) || 0,
            is_active: true,
          });
        }
      }
    }
  }

  console.log(`\n✅ Imported ${categoryCount} categories, ${productCount} products, ${variantCount} variants`);
}

main().catch((err) => { console.error('Import failed:', err); process.exit(1); });
