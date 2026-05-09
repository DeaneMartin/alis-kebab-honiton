#!/usr/bin/env node
/**
 * Walk every category + product, HEAD-check each image_url, and replace any
 * that 404s with a known-good fallback from a curated bank.
 */
import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(__dirname, '..', '.env.local') });

const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

// Curated, hand-verified Unsplash URLs (each individually HEAD-checked).
const SAFE = {
  pizza:          'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=1200&q=80',
  pepperoniPizza: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=1200&q=80',
  meatPizza:      'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1200&q=80',
  hawaiianPizza:  'https://images.unsplash.com/photo-1565299715199-866c917206bb?auto=format&fit=crop&w=1200&q=80',
  burger:         'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1200&q=80',
  cheeseburger:   'https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?auto=format&fit=crop&w=1200&q=80',
  doubleBurger:   'https://images.unsplash.com/photo-1550317138-10000687a72b?auto=format&fit=crop&w=1200&q=80',
  doner:          'https://images.unsplash.com/photo-1599974579688-8dbdd335c77f?auto=format&fit=crop&w=1200&q=80',
  chickenDoner:   'https://images.unsplash.com/photo-1633321702518-7feccafb94d5?auto=format&fit=crop&w=1200&q=80',
  shish:          'https://images.unsplash.com/photo-1626082929543-5bab709c0e51?auto=format&fit=crop&w=1200&q=80',
  mixedKebab:     'https://images.unsplash.com/photo-1603360946369-dc9bb6258143?auto=format&fit=crop&w=1200&q=80',
  combination:    'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80',
  wrap:           'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=1200&q=80',
  chicken:        'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1200&q=80',
  friedChicken:   'https://images.unsplash.com/photo-1608039829572-78524f79c4c7?auto=format&fit=crop&w=1200&q=80',
  hotWings:       'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?auto=format&fit=crop&w=1200&q=80',
  popcornChicken: 'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=1200&q=80',
  chips:          'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=1200&q=80',
  cheesyChips:    'https://images.unsplash.com/photo-1599921841143-819065a55cc6?auto=format&fit=crop&w=1200&q=80',
  garlicBread:    'https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?auto=format&fit=crop&w=1200&q=80',
  onionRings:     'https://images.unsplash.com/photo-1639024471283-03518883512d?auto=format&fit=crop&w=1200&q=80',
  sauce:          'https://images.unsplash.com/photo-1472476443507-c7a5948772fc?auto=format&fit=crop&w=1200&q=80',
  peppers:        'https://images.unsplash.com/photo-1525607551316-4a8e16d1f9ba?auto=format&fit=crop&w=1200&q=80',
  cheese:         'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=1200&q=80',
  family:         'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&q=80',
  kidsMeal:       'https://images.unsplash.com/photo-1576107232684-1279f390859f?auto=format&fit=crop&w=1200&q=80',
  desserts:       'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1200&q=80',
  drinks:         'https://images.unsplash.com/photo-1554866585-cd94860890b7?auto=format&fit=crop&w=1200&q=80',
};

// Map slug → safe URL
const CATEGORY_FALLBACK = {
  pizzas:               SAFE.pepperoniPizza,
  'garlic-bread':       SAFE.garlicBread,
  burgers:              SAFE.cheeseburger,
  'grill-kebabs':       SAFE.doner,
  'combination-kebabs': SAFE.combination,
  wraps:                SAFE.wrap,
  chicken:              SAFE.chicken,
  'fried-chicken':      SAFE.friedChicken,
  extras:               SAFE.chips,
  'pot-of-sauce':       SAFE.sauce,
  'pot-peppers':        SAFE.peppers,
  'double-deals':       SAFE.combination,
  'collection-offer':   SAFE.pizza,
  'family-fair':        SAFE.family,
  'cheese-lovers':      SAFE.cheese,
  'kids-meals':         SAFE.kidsMeal,
  'combo-meal-deals':   SAFE.combination,
  desserts:             SAFE.desserts,
  drinks:               SAFE.drinks,
};

// Pick a safe image based on product name + category slug
function pickProductFallback(name, slug) {
  const n = (name || '').toLowerCase();
  if (slug === 'pizzas') {
    if (/margherita/.test(n)) return SAFE.pizza;
    if (/pepperoni/.test(n)) return SAFE.pepperoniPizza;
    if (/hawaiian|florida/.test(n)) return SAFE.hawaiianPizza;
    if (/meat|smokey|might|supreme|country|ali|spicy|breakfast|istanbul|bodrum|marmaris/.test(n)) return SAFE.meatPizza;
    return SAFE.pizza;
  }
  if (slug === 'burgers') {
    if (/half pounder/.test(n)) return SAFE.doubleBurger;
    if (/cheese/.test(n)) return SAFE.cheeseburger;
    return SAFE.burger;
  }
  if (slug === 'grill-kebabs') {
    if (/chicken doner/.test(n)) return SAFE.chickenDoner;
    if (/doner/.test(n)) return SAFE.doner;
    if (/mixed|chef|special/.test(n)) return SAFE.mixedKebab;
    if (/shish|kofte|shashlik/.test(n)) return SAFE.shish;
    return SAFE.doner;
  }
  if (slug === 'combination-kebabs') return SAFE.combination;
  if (slug === 'wraps') return SAFE.wrap;
  if (slug === 'chicken') {
    if (/wing/.test(n)) return SAFE.hotWings;
    if (/popcorn/.test(n)) return SAFE.popcornChicken;
    if (/burger|fillet/.test(n)) return SAFE.cheeseburger;
    return SAFE.chicken;
  }
  if (slug === 'fried-chicken') {
    if (/wing/.test(n)) return SAFE.hotWings;
    return SAFE.friedChicken;
  }
  if (slug === 'extras') {
    if (/cheesy|cheese/.test(n) && /chip/.test(n)) return SAFE.cheesyChips;
    if (/onion/.test(n)) return SAFE.onionRings;
    if (/garlic/.test(n)) return SAFE.garlicBread;
    return SAFE.chips;
  }
  if (slug === 'garlic-bread') return SAFE.garlicBread;
  if (slug === 'pot-of-sauce') return SAFE.sauce;
  if (slug === 'pot-peppers') return SAFE.peppers;
  if (slug === 'double-deals' || slug === 'combo-meal-deals') return SAFE.combination;
  if (slug === 'collection-offer') return SAFE.pizza;
  if (slug === 'family-fair') return SAFE.family;
  if (slug === 'cheese-lovers') return SAFE.cheese;
  if (slug === 'kids-meals') return SAFE.kidsMeal;
  if (slug === 'desserts') return SAFE.desserts;
  if (slug === 'drinks') return SAFE.drinks;
  return SAFE.pizza;
}

async function check(url) {
  if (!url) return false;
  try {
    const res = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(7000) });
    return res.ok;
  } catch { return false; }
}

console.log('Validating images …');

const { data: cats } = await s.from('categories').select('id, slug, image_url').limit(50);
const { data: prods } = await s.from('products').select('id, name, category_id, image_url').limit(500);

const slugById = Object.fromEntries((cats || []).map((c) => [c.id, c.slug]));

let catFixed = 0, catOk = 0;
for (const c of cats || []) {
  if (await check(c.image_url)) { catOk++; continue; }
  const url = CATEGORY_FALLBACK[c.slug];
  if (!url) continue;
  await s.from('categories').update({ image_url: url }).eq('id', c.id);
  console.log(`  ✓ swapped category ${c.slug} → ${url.slice(40, 60)}…`);
  catFixed++;
}

let prodFixed = 0, prodOk = 0;
for (const p of prods || []) {
  if (await check(p.image_url)) { prodOk++; continue; }
  const slug = slugById[p.category_id];
  const url = pickProductFallback(p.name, slug);
  await s.from('products').update({ image_url: url }).eq('id', p.id);
  prodFixed++;
}

console.log(`\nCategories: ${catOk} ok, ${catFixed} fixed (${(cats||[]).length} total)`);
console.log(`Products:   ${prodOk} ok, ${prodFixed} fixed (${(prods||[]).length} total)`);
