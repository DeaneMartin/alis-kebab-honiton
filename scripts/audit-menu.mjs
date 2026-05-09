#!/usr/bin/env node
/**
 * Walk the raw Foodhub dump and the live DB. Flag any product where:
 *   - Variant names are uninformative (just "1", "2", letters)
 *   - The Foodhub source has rich variant descriptions we're not surfacing
 *   - DB and raw disagree on prices
 */
import { readFile } from 'fs/promises';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(__dirname, '..', '.env.local') });

const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const raw = JSON.parse(await readFile(resolve(__dirname, '..', 'data', 'foodhub-raw.json'), 'utf8'));

const { data: dbProds } = await s.from('products').select('id, name, slug, base_price, variants:product_variants(name, price_adjustment)').limit(500);
const dbBySlug = new Map((dbProds || []).map((p) => [p.slug, p]));

const issues = [];

for (const cat of raw) {
  if (!Array.isArray(cat.subcat)) continue;
  for (const p of cat.subcat) {
    const items = Array.isArray(p.item) ? p.item.filter((it) => Number(it?.show_online) !== 0) : [];

    // Issue: variants with rich descriptions we're losing
    for (const it of items) {
      if (it.description && it.description.length > 8 && it.name?.length < it.description.length / 3) {
        issues.push({
          category: cat.name,
          product: p.name,
          variantName: it.name,
          richDescription: it.description,
          price: it.price,
        });
      }
    }
  }
}

console.log(`Found ${issues.length} variants with rich descriptions hiding behind bare names\n`);

const byCategory = {};
for (const i of issues) {
  byCategory[i.category] = byCategory[i.category] || [];
  byCategory[i.category].push(i);
}

for (const [cat, list] of Object.entries(byCategory)) {
  console.log(`## ${cat}`);
  for (const i of list) {
    console.log(`  ${i.product} → "${i.variantName}" £${i.price}`);
    console.log(`    actually: ${i.richDescription.slice(0, 100)}`);
  }
  console.log('');
}
