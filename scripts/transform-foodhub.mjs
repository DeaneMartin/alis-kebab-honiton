#!/usr/bin/env node
/**
 * Transform the raw Foodhub menu dump (data/foodhub-raw.json) into the
 * importer-friendly format (data/menu_live.json), preserving real names,
 * descriptions, prices, and image URLs scraped from aliskebabhoniton.co.uk.
 */
import { readFile, writeFile } from 'fs/promises';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const inFile = resolve(__dirname, '..', 'data', 'foodhub-raw.json');
const outFile = resolve(__dirname, '..', 'data', 'menu_live.json');

function slugify(s) {
  return String(s).toLowerCase().trim()
    .replace(/&/g, ' and ')
    .replace(/[''"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function pickPrice(item) {
  // Foodhub item.price is a string like "6.20" sometimes; sometimes nested in objects
  const raw = item.price ?? item.actual_price ?? item.amount ?? null;
  if (raw == null) return null;
  const n = Number(String(raw).replace(/[^\d.]/g, ''));
  return Number.isFinite(n) ? n : null;
}

function cleanImage(url) {
  if (!url) return null;
  if (typeof url !== 'string') return null;
  if (!/^https?:\/\//.test(url)) return null;
  // Drop tiny thumbnails — Foodhub provides full-size at /images/full/
  return url
    .replace(/\/images\/thumbnails\//, '/images/full/')
    .replace(/_\d+\.jpg$/, '.jpg');
}

function uniqueSlug(used, base) {
  let s = base || 'item';
  let i = 1;
  while (used.has(s)) { i++; s = `${base}-${i}`; }
  used.add(s);
  return s;
}

const raw = JSON.parse(await readFile(inFile, 'utf8'));
if (!Array.isArray(raw)) throw new Error('Expected raw to be an array of categories');

const usedCatSlugs = new Set();
const usedProdSlugs = new Set();

const categories = raw
  .filter((c) => c && Number(c.show_online) !== 0 && String(c.hidden) !== '1' && Array.isArray(c.subcat))
  .map((c, ci) => {
    const subcats = c.subcat.filter((p) => p && Number(p.show_online) !== 0);

    const catImage = cleanImage(c.image || c.default_image);
    const products = subcats.map((p, pi) => {
      // p.item[] holds variants with prices (Small/Large, 9"/12"/14", etc.)
      const items = Array.isArray(p.item) ? p.item.filter((it) => it) : [];

      // Base price = lowest variant price (or the single item price)
      let basePrice = null;
      const variants = [];
      if (items.length > 1) {
        const prices = items.map(pickPrice).filter((n) => n != null);
        basePrice = prices.length ? Math.min(...prices) : 0;
        for (const [vi, it] of items.entries()) {
          const price = pickPrice(it);
          // Prefer rich description if it's meaningfully more informative than the bare name
          // (e.g. variant name is "1" / "Cheese Lovers 1" / "Combo 4" but description has the actual contents)
          const bareName = (it.name || '').trim();
          const desc = (it.description || '').trim();
          const useDesc = desc.length > 12
            && (
              /^[\s\d.]+$/.test(bareName)                     // pure digits/whitespace
              || bareName.length < desc.length / 3            // description is much longer
              || /^(combo|deal|fair|lovers|offer)\s*\d*$/i.test(bareName)
              || new RegExp(`^${(p.name || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\d+$`, 'i').test(bareName)
            );
          variants.push({
            name: useDesc ? desc : bareName || `Variant ${vi + 1}`,
            price_adjustment: price != null ? Number((price - basePrice).toFixed(2)) : 0,
            is_default: vi === 0,
            sort_order: vi,
          });
        }
      } else if (items.length === 1) {
        basePrice = pickPrice(items[0]) ?? 0;
      } else {
        basePrice = pickPrice(p) ?? 0;
      }

      // Heuristics for boolean tags
      const text = `${p.name || ''} ${p.description || ''}`.toLowerCase();
      const isVeg = /\bveggie|vegetarian|veg(?!an)|paneer|halloumi|falafel|cheese (?!burger)|margherita|hawaiian/.test(text)
                  && !/\b(chicken|beef|lamb|doner|pepperoni|ham|bacon|kebab|kofta)\b/.test(text);
      const isVegan = /\bvegan\b/.test(text);
      const isSpicy = /\bspicy|hot|peri|piri|jalape|chilli|chili|hot wings\b/.test(text);
      const isPopular = /\bspecial|favourite|most popular|signature\b/.test(text)
                     || ['Margherita Pizza', 'Pepperoni Pizza', 'Doner Kebab', 'Chicken Doner', 'Mixed Kebab',
                         'Cheeseburger', 'Beef Burger', 'Chicken Burger', 'Chicken Wings', 'Chips',
                         'Cheesy Chips', 'Mixed Grill'].some((n) => (p.name || '').toLowerCase().includes(n.toLowerCase()));

      const slug = uniqueSlug(usedProdSlugs, slugify(p.name || `product-${ci}-${pi}`));

      return {
        name: p.name || 'Unnamed item',
        slug,
        description: (p.description || '').trim() || null,
        base_price: Number((basePrice || 0).toFixed(2)),
        is_popular: isPopular,
        is_vegetarian: isVeg,
        is_vegan: isVegan,
        is_gluten_free: false,
        is_spicy: isSpicy,
        allergens: [],
        sort_order: p.pos ?? pi + 1,
        image_url: cleanImage(p.image || p.aws_image || p.image_backup) || catImage || null,
        ...(variants.length ? { variants } : {}),
      };
    }).filter((p) => p.base_price > 0); // drop zero-price oddities

    return {
      name: c.name,
      slug: uniqueSlug(usedCatSlugs, slugify(c.name)),
      description: (c.description || '').trim() || null,
      sort_order: c.pos ?? ci + 1,
      image_url: cleanImage(c.image || c.default_image),
      products,
    };
  })
  .filter((c) => c.products.length > 0);

const out = {
  $source: 'aliskebabhoniton.co.uk via Foodhub localforage menu cache',
  $generated_at: new Date().toISOString(),
  categories,
};

await writeFile(outFile, JSON.stringify(out, null, 2));

const totalProducts = categories.reduce((s, c) => s + c.products.length, 0);
const totalVariants = categories.reduce((s, c) => s + c.products.reduce((ss, p) => ss + (p.variants?.length || 0), 0), 0);
const withImage = categories.reduce((s, c) => s + c.products.filter((p) => p.image_url).length, 0);

console.log(`✓ Wrote ${outFile}`);
console.log(`  ${categories.length} categories | ${totalProducts} products | ${totalVariants} variants | ${withImage} with image`);
console.log('');
console.log('Categories:');
for (const c of categories) {
  console.log(`  • ${c.name.padEnd(24)} ${String(c.products.length).padStart(3)} products${c.image_url ? ' 🖼' : ''}`);
}
