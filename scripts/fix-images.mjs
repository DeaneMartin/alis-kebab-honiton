#!/usr/bin/env node
/**
 * Replace broken Foodhub product images with curated Unsplash food photography.
 * The Foodhub CDN returns 403 from external origins, so we map dishes to
 * professional stock photos based on category + name keywords.
 *
 * Run any time after seeding to refresh images. The client can override per-
 * product via /admin/menu (drag-drop a real photo).
 */
import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(__dirname, '..', '.env.local') });

const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

// ---------- Image bank ----------
const IMG = {
  // Pizzas
  margherita:        'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=1200&q=80',
  pepperoni:         'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=1200&q=80',
  hawaiian:          'https://images.unsplash.com/photo-1565299715199-866c917206bb?auto=format&fit=crop&w=1200&q=80',
  meatfeast:         'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1200&q=80',
  vegPizza:          'https://images.unsplash.com/photo-1571066811602-716837d681de?auto=format&fit=crop&w=1200&q=80',
  bbqPizza:          'https://images.unsplash.com/photo-1593504049359-74330189a345?auto=format&fit=crop&w=1200&q=80',
  spicyPizza:        'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?auto=format&fit=crop&w=1200&q=80',
  seafoodPizza:      'https://images.unsplash.com/photo-1542528180-a1208c5169a5?auto=format&fit=crop&w=1200&q=80',
  doner:             'https://images.unsplash.com/photo-1599974579688-8dbdd335c77f?auto=format&fit=crop&w=1200&q=80',
  donerPizza:        'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=1200&q=80',

  // Burgers
  burger:            'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1200&q=80',
  cheeseburger:      'https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?auto=format&fit=crop&w=1200&q=80',
  doubleBurger:      'https://images.unsplash.com/photo-1550317138-10000687a72b?auto=format&fit=crop&w=1200&q=80',
  chickenBurger:     'https://images.unsplash.com/photo-1606755962773-d324e2dabd9b?auto=format&fit=crop&w=1200&q=80',
  veggieBurger:      'https://images.unsplash.com/photo-1520072959219-c595dc870360?auto=format&fit=crop&w=1200&q=80',
  halloumi:          'https://images.unsplash.com/photo-1542528180-a1208c5169a5?auto=format&fit=crop&w=1200&q=80',
  specialBurger:     'https://images.unsplash.com/photo-1561758033-d89a9ad46330?auto=format&fit=crop&w=1200&q=80',

  // Kebabs
  donerKebab:        'https://images.unsplash.com/photo-1599974579688-8dbdd335c77f?auto=format&fit=crop&w=1200&q=80',
  chickenDoner:      'https://images.unsplash.com/photo-1633321702518-7feccafb94d5?auto=format&fit=crop&w=1200&q=80',
  shish:             'https://images.unsplash.com/photo-1626082929543-5bab709c0e51?auto=format&fit=crop&w=1200&q=80',
  chickenShish:      'https://images.unsplash.com/photo-1604908554007-b0d5c19a5947?auto=format&fit=crop&w=1200&q=80',
  kofte:             'https://images.unsplash.com/photo-1606755962773-d324e2dabd9b?auto=format&fit=crop&w=1200&q=80',
  mixedKebab:        'https://images.unsplash.com/photo-1603360946369-dc9bb6258143?auto=format&fit=crop&w=1200&q=80',
  veggieKebab:       'https://images.unsplash.com/photo-1593001872095-7d5b3868fb1d?auto=format&fit=crop&w=1200&q=80',
  combinationKebab:  'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80',
  shashlik:          'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&q=80',
  chefsSpecial:      'https://images.unsplash.com/photo-1600891964599-f61ba0e24092?auto=format&fit=crop&w=1200&q=80',
  alisSpecial:       'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&q=80',
  donerChips:        'https://images.unsplash.com/photo-1612392987415-ee6321055212?auto=format&fit=crop&w=1200&q=80',
  kebabBap:          'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=1200&q=80',
  saladKebab:        'https://images.unsplash.com/photo-1551248429-40975aa4de74?auto=format&fit=crop&w=1200&q=80',

  // Wraps
  wrap:              'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=1200&q=80',

  // Chicken
  roastChicken:      'https://images.unsplash.com/photo-1626645738196-c2a7c87a8f51?auto=format&fit=crop&w=1200&q=80',
  nuggets:           'https://images.unsplash.com/photo-1606728035253-49e8a23146de?auto=format&fit=crop&w=1200&q=80',
  popcorn:           'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=1200&q=80',
  filletBurger:      'https://images.unsplash.com/photo-1606755962773-d324e2dabd9b?auto=format&fit=crop&w=1200&q=80',
  sausage:           'https://images.unsplash.com/photo-1601314002592-b8734bca6604?auto=format&fit=crop&w=1200&q=80',
  skyScrapper:       'https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?auto=format&fit=crop&w=1200&q=80',
  friedChicken:      'https://images.unsplash.com/photo-1608039829572-78524f79c4c7?auto=format&fit=crop&w=1200&q=80',
  hotWings:          'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?auto=format&fit=crop&w=1200&q=80',

  // Sides / Extras
  chips:             'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=1200&q=80',
  cheesyChips:       'https://images.unsplash.com/photo-1599921841143-819065a55cc6?auto=format&fit=crop&w=1200&q=80',
  curlyFries:        'https://images.unsplash.com/photo-1640719028782-8230eee15f1c?auto=format&fit=crop&w=1200&q=80',
  onionRings:        'https://images.unsplash.com/photo-1639024471283-03518883512d?auto=format&fit=crop&w=1200&q=80',
  garlicBread:       'https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?auto=format&fit=crop&w=1200&q=80',
  mozzarella:        'https://images.unsplash.com/photo-1574484184081-afea8a62f9b4?auto=format&fit=crop&w=1200&q=80',
  pittaBread:        'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=1200&q=80',
  coleslaw:          'https://images.unsplash.com/photo-1623653387945-2fd25214f8fc?auto=format&fit=crop&w=1200&q=80',
  sideSalad:         'https://images.unsplash.com/photo-1551248429-40975aa4de74?auto=format&fit=crop&w=1200&q=80',
  bakedBeans:        'https://images.unsplash.com/photo-1583946099379-f9c9cb8bc030?auto=format&fit=crop&w=1200&q=80',
  potatoWedges:      'https://images.unsplash.com/photo-1640719028782-8230eee15f1c?auto=format&fit=crop&w=1200&q=80',

  // Sauces
  sauce:             'https://images.unsplash.com/photo-1629533715324-93a45252b8b1?auto=format&fit=crop&w=1200&q=80',
  peppers:           'https://images.unsplash.com/photo-1583500178690-f7fd57b56462?auto=format&fit=crop&w=1200&q=80',

  // Deals
  deal:              'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80',
  family:            'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&q=80',
  cheese:            'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=1200&q=80',
  combo:             'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1200&q=80',

  // Kids
  kids:              'https://images.unsplash.com/photo-1606728035253-49e8a23146de?auto=format&fit=crop&w=1200&q=80',

  // Desserts
  desserts:          'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1200&q=80',
  iceCream:          'https://images.unsplash.com/photo-1576506295286-5cda18df43e7?auto=format&fit=crop&w=1200&q=80',
  baklava:           'https://images.unsplash.com/photo-1601312378427-822b2b41da35?auto=format&fit=crop&w=1200&q=80',
  fudgeCake:         'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1200&q=80',

  // Drinks
  cans:              'https://images.unsplash.com/photo-1554866585-cd94860890b7?auto=format&fit=crop&w=1200&q=80',
  bottles:           'https://images.unsplash.com/photo-1622543925917-763c34d1a86e?auto=format&fit=crop&w=1200&q=80',
  drinks:            'https://images.unsplash.com/photo-1592394533824-9440e5d68530?auto=format&fit=crop&w=1200&q=80',
};

// Category-level fallback
const CATEGORY_IMG = {
  pizzas:              IMG.pepperoni,
  'garlic-bread':      IMG.garlicBread,
  burgers:             IMG.cheeseburger,
  'grill-kebabs':      IMG.donerKebab,
  'combination-kebabs':IMG.combinationKebab,
  wraps:               IMG.wrap,
  chicken:             IMG.roastChicken,
  'fried-chicken':     IMG.friedChicken,
  extras:              IMG.chips,
  'pot-of-sauce':      IMG.sauce,
  'pot-peppers':       IMG.peppers,
  'double-deals':      IMG.deal,
  'collection-offer':  IMG.pepperoni,
  'family-fair':       IMG.family,
  'cheese-lovers':     IMG.cheese,
  'kids-meals':        IMG.kids,
  'combo-meal-deals':  IMG.combo,
  desserts:            IMG.desserts,
  drinks:              IMG.drinks,
};

// Match by keywords in product name
function pickProductImage(name, categorySlug) {
  const n = name.toLowerCase();

  // Pizzas (very category-dependent)
  if (categorySlug === 'pizzas') {
    if (/margherita/.test(n)) return IMG.margherita;
    if (/pepperoni/.test(n)) return IMG.pepperoni;
    if (/hawaiian|florida/.test(n)) return IMG.hawaiian;
    if (/meat|smokey|might/.test(n)) return IMG.meatfeast;
    if (/veg(etarian)?|farmhouse/.test(n)) return IMG.vegPizza;
    if (/bbq/.test(n)) return IMG.bbqPizza;
    if (/spicy|country|supreme|istanbul|bodrum|marmaris|alis special|breakfast/.test(n)) return IMG.spicyPizza;
    if (/seafood|atalantis|tuna/.test(n)) return IMG.seafoodPizza;
    if (/doner/.test(n)) return IMG.donerPizza;
    if (/chicken/.test(n)) return IMG.bbqPizza;
    return IMG.pepperoni;
  }

  // Burgers
  if (categorySlug === 'burgers') {
    if (/half pounder/.test(n) && /cheese/.test(n)) return IMG.doubleBurger;
    if (/half pounder/.test(n)) return IMG.doubleBurger;
    if (/cheese/.test(n)) return IMG.cheeseburger;
    if (/chicken/.test(n)) return IMG.chickenBurger;
    if (/veggie/.test(n)) return IMG.veggieBurger;
    if (/halloumi/.test(n)) return IMG.halloumi;
    if (/special|mighty/.test(n)) return IMG.specialBurger;
    if (/gourmet/.test(n)) return IMG.specialBurger;
    return IMG.burger;
  }

  // Kebabs (grill)
  if (categorySlug === 'grill-kebabs') {
    if (/chicken doner/.test(n)) return IMG.chickenDoner;
    if (/doner.*chips|chips.*doner/.test(n)) return IMG.donerChips;
    if (/doner/.test(n)) return IMG.donerKebab;
    if (/chicken shish|chicken kebab/.test(n)) return IMG.chickenShish;
    if (/shish/.test(n)) return IMG.shish;
    if (/kofte/.test(n)) return IMG.kofte;
    if (/shashlik/.test(n)) return IMG.shashlik;
    if (/mixed/.test(n)) return IMG.mixedKebab;
    if (/chef|special/.test(n)) return IMG.chefsSpecial;
    if (/alis|ali's/.test(n)) return IMG.alisSpecial;
    if (/veggie|veg/.test(n)) return IMG.veggieKebab;
    if (/bap/.test(n)) return IMG.kebabBap;
    if (/salad/.test(n)) return IMG.saladKebab;
    return IMG.donerKebab;
  }

  if (categorySlug === 'combination-kebabs') return IMG.combinationKebab;
  if (categorySlug === 'wraps') return IMG.wrap;

  // Chicken & fried chicken
  if (categorySlug === 'chicken' || categorySlug === 'fried-chicken') {
    if (/wing/.test(n)) return IMG.hotWings;
    if (/nugget/.test(n)) return IMG.nuggets;
    if (/popcorn/.test(n)) return IMG.popcorn;
    if (/fillet|burger/.test(n)) return IMG.filletBurger;
    if (/sausage/.test(n)) return IMG.sausage;
    if (/sky/.test(n)) return IMG.skyScrapper;
    if (/roast|quarter/.test(n)) return IMG.roastChicken;
    return IMG.friedChicken;
  }

  // Garlic bread
  if (/garlic/.test(n)) return IMG.garlicBread;

  // Sides / extras
  if (categorySlug === 'extras') {
    if (/curly/.test(n)) return IMG.curlyFries;
    if (/cheesy|cheese/.test(n) && /chip/.test(n)) return IMG.cheesyChips;
    if (/chip/.test(n)) return IMG.chips;
    if (/onion ring/.test(n)) return IMG.onionRings;
    if (/mozzarella/.test(n)) return IMG.mozzarella;
    if (/pitta/.test(n)) return IMG.pittaBread;
    if (/coleslaw/.test(n)) return IMG.coleslaw;
    if (/salad/.test(n)) return IMG.sideSalad;
    if (/bean/.test(n)) return IMG.bakedBeans;
    if (/wedge/.test(n)) return IMG.potatoWedges;
    if (/sausage/.test(n)) return IMG.sausage;
    if (/dipper|nugget/.test(n)) return IMG.nuggets;
    if (/halloumi/.test(n)) return IMG.halloumi;
    return IMG.chips;
  }

  if (/sauce/.test(n)) return IMG.sauce;
  if (/pepper/.test(n)) return IMG.peppers;

  // Deals
  if (categorySlug === 'double-deals' || categorySlug === 'combo-meal-deals') return IMG.deal;
  if (categorySlug === 'collection-offer') return IMG.pepperoni;
  if (categorySlug === 'family-fair') return IMG.family;
  if (categorySlug === 'cheese-lovers') return IMG.cheese;
  if (categorySlug === 'kids-meals') return IMG.kids;

  // Desserts
  if (categorySlug === 'desserts') {
    if (/baklava/.test(n)) return IMG.baklava;
    if (/ice cream/.test(n)) return IMG.iceCream;
    if (/fudge|cake|chocolate/.test(n)) return IMG.fudgeCake;
    return IMG.desserts;
  }

  // Drinks
  if (categorySlug === 'drinks') {
    if (/can/.test(n)) return IMG.cans;
    if (/bottle/.test(n)) return IMG.bottles;
    return IMG.cans;
  }

  return CATEGORY_IMG[categorySlug] || null;
}

// ---------- Run ----------
console.log('Fetching menu …');
const { data: cats } = await s.from('categories').select('id, slug').limit(50);
const { data: prods } = await s.from('products').select('id, name, image_url, category_id').limit(500);
console.log(`  ${cats?.length || 0} categories, ${prods?.length || 0} products`);

const catBySlug = Object.fromEntries((cats || []).map((c) => [c.id, c.slug]));

let updatedCats = 0;
for (const c of cats || []) {
  const url = CATEGORY_IMG[c.slug];
  if (!url) continue;
  const { error } = await s.from('categories').update({ image_url: url }).eq('id', c.id);
  if (!error) updatedCats++;
}

let updatedProds = 0, missing = 0;
for (const p of prods || []) {
  const slug = catBySlug[p.category_id];
  const url = pickProductImage(p.name, slug);
  if (!url) { missing++; continue; }
  // Only replace if the current url is null OR a Foodhub URL (that 403s)
  const shouldReplace = !p.image_url || /assets\.foodhub\.com/.test(p.image_url);
  if (!shouldReplace) continue;
  const { error } = await s.from('products').update({ image_url: url }).eq('id', p.id);
  if (!error) updatedProds++;
}

console.log(`\n✅ Updated ${updatedCats} categories, ${updatedProds} products`);
if (missing) console.log(`   ⚠ ${missing} products had no keyword match (kept existing URL)`);
