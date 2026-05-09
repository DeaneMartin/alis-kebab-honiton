#!/usr/bin/env tsx
/**
 * Reads the canonical menu data from `seed-menu.ts`, applies a curated
 * slug → Unsplash photo map, and writes `data/menu_full.json` for the
 * importer (`npm run seed`).
 */
import { menuData } from './seed-menu';
import { writeFileSync } from 'fs';
import { resolve } from 'path';

// ---------------------------------------------------------------------------
// Curated Unsplash food photography. Each URL is hand-picked to match the
// dish — kebabs, pizzas, burgers, etc. Free-to-use under Unsplash licence.
// Falls back to category-level images when no per-product photo is set.
// ---------------------------------------------------------------------------

const PRODUCT_IMG: Record<string, string> = {
  // Kebabs
  'doner-kebab':            'https://images.unsplash.com/photo-1599974579688-8dbdd335c77f?auto=format&fit=crop&w=1200&q=80',
  'chicken-doner-kebab':    'https://images.unsplash.com/photo-1633321702518-7feccafb94d5?auto=format&fit=crop&w=1200&q=80',
  'lamb-shish-kebab':       'https://images.unsplash.com/photo-1626082929543-5bab709c0e51?auto=format&fit=crop&w=1200&q=80',
  'chicken-shish-kebab':    'https://images.unsplash.com/photo-1604908554007-b0d5c19a5947?auto=format&fit=crop&w=1200&q=80',
  'kofta-kebab':            'https://images.unsplash.com/photo-1606755962773-d324e2dabd9b?auto=format&fit=crop&w=1200&q=80',
  'mixed-kebab':            'https://images.unsplash.com/photo-1603360946369-dc9bb6258143?auto=format&fit=crop&w=1200&q=80',
  'falafel-kebab':          'https://images.unsplash.com/photo-1593001872095-7d5b3868fb1d?auto=format&fit=crop&w=1200&q=80',

  // Combination
  'mixed-grill':            'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80',
  'mixed-grill-platter':    'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80',
  'family-platter':         'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&q=80',
  'family-kebab':           'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&q=80',
  'feast-platter':          'https://images.unsplash.com/photo-1600891964599-f61ba0e24092?auto=format&fit=crop&w=1200&q=80',

  // Wraps
  'doner-wrap':             'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=1200&q=80',
  'chicken-doner-wrap':     'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=1200&q=80',
  'lamb-shish-wrap':        'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=1200&q=80',
  'chicken-shish-wrap':     'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=1200&q=80',
  'kofta-wrap':             'https://images.unsplash.com/photo-1604467794349-0b74285de7e7?auto=format&fit=crop&w=1200&q=80',
  'mixed-wrap':             'https://images.unsplash.com/photo-1539252554453-80ab65ce3586?auto=format&fit=crop&w=1200&q=80',
  'falafel-wrap':           'https://images.unsplash.com/photo-1604467794349-0b74285de7e7?auto=format&fit=crop&w=1200&q=80',

  // Burgers
  'beef-burger':            'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1200&q=80',
  'cheese-burger':          'https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?auto=format&fit=crop&w=1200&q=80',
  'cheeseburger':           'https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?auto=format&fit=crop&w=1200&q=80',
  'chicken-burger':         'https://images.unsplash.com/photo-1606755962773-d324e2dabd9b?auto=format&fit=crop&w=1200&q=80',
  'spicy-chicken-burger':   'https://images.unsplash.com/photo-1610614819513-58e34989848b?auto=format&fit=crop&w=1200&q=80',
  'veggie-burger':          'https://images.unsplash.com/photo-1520072959219-c595dc870360?auto=format&fit=crop&w=1200&q=80',
  'ali-special-burger':     'https://images.unsplash.com/photo-1561758033-d89a9ad46330?auto=format&fit=crop&w=1200&q=80',
  'double-burger':          'https://images.unsplash.com/photo-1550317138-10000687a72b?auto=format&fit=crop&w=1200&q=80',

  // Pizzas
  'margherita':             'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=1200&q=80',
  'margherita-pizza':       'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=1200&q=80',
  'pepperoni':              'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=1200&q=80',
  'pepperoni-pizza':        'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=1200&q=80',
  'meat-feast':             'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1200&q=80',
  'meat-feast-pizza':       'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1200&q=80',
  'hawaiian':               'https://images.unsplash.com/photo-1565299715199-866c917206bb?auto=format&fit=crop&w=1200&q=80',
  'hawaiian-pizza':         'https://images.unsplash.com/photo-1565299715199-866c917206bb?auto=format&fit=crop&w=1200&q=80',
  'vegetarian-pizza':       'https://images.unsplash.com/photo-1571066811602-716837d681de?auto=format&fit=crop&w=1200&q=80',
  'bbq-chicken':            'https://images.unsplash.com/photo-1593504049359-74330189a345?auto=format&fit=crop&w=1200&q=80',
  'bbq-chicken-pizza':      'https://images.unsplash.com/photo-1593504049359-74330189a345?auto=format&fit=crop&w=1200&q=80',
  'four-seasons':           'https://images.unsplash.com/photo-1542528180-a1208c5169a5?auto=format&fit=crop&w=1200&q=80',
  'special-pizza':          'https://images.unsplash.com/photo-1564936281291-294551497d81?auto=format&fit=crop&w=1200&q=80',
  'kebab-pizza':            'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=1200&q=80',

  // Peri Peri
  'peri-peri-chicken':            'https://images.unsplash.com/photo-1598103442947-8a23b6e0e8b2?auto=format&fit=crop&w=1200&q=80',
  'peri-peri-half-chicken':       'https://images.unsplash.com/photo-1598103442947-8a23b6e0e8b2?auto=format&fit=crop&w=1200&q=80',
  'peri-peri-whole-chicken':      'https://images.unsplash.com/photo-1626645738196-c2a7c87a8f51?auto=format&fit=crop&w=1200&q=80',
  'peri-peri-wings':              'https://images.unsplash.com/photo-1608039829572-78524f79c4c7?auto=format&fit=crop&w=1200&q=80',
  'peri-peri-strips':             'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=1200&q=80',
  'peri-peri-burger':             'https://images.unsplash.com/photo-1606755962773-d324e2dabd9b?auto=format&fit=crop&w=1200&q=80',
  'peri-peri-wrap':               'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=1200&q=80',

  // Chicken
  'chicken-wings':           'https://images.unsplash.com/photo-1608039829572-78524f79c4c7?auto=format&fit=crop&w=1200&q=80',
  'bbq-wings':               'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?auto=format&fit=crop&w=1200&q=80',
  'chicken-strips':          'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=1200&q=80',
  'chicken-nuggets':         'https://images.unsplash.com/photo-1606728035253-49e8a23146de?auto=format&fit=crop&w=1200&q=80',
  'chicken-popcorn':         'https://images.unsplash.com/photo-1626082929543-5bab709c0e51?auto=format&fit=crop&w=1200&q=80',
  'whole-chicken':           'https://images.unsplash.com/photo-1626645738196-c2a7c87a8f51?auto=format&fit=crop&w=1200&q=80',
  'half-chicken':            'https://images.unsplash.com/photo-1598103442947-8a23b6e0e8b2?auto=format&fit=crop&w=1200&q=80',

  // Sides
  'chips':                  'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=1200&q=80',
  'cheesy-chips':           'https://images.unsplash.com/photo-1599921841143-819065a55cc6?auto=format&fit=crop&w=1200&q=80',
  'spicy-chips':            'https://images.unsplash.com/photo-1639024471283-03518883512d?auto=format&fit=crop&w=1200&q=80',
  'curry-chips':            'https://images.unsplash.com/photo-1606755962773-d324e2dabd9b?auto=format&fit=crop&w=1200&q=80',
  'donner-chips':           'https://images.unsplash.com/photo-1612392987415-ee6321055212?auto=format&fit=crop&w=1200&q=80',
  'doner-chips':            'https://images.unsplash.com/photo-1612392987415-ee6321055212?auto=format&fit=crop&w=1200&q=80',
  'onion-rings':            'https://images.unsplash.com/photo-1639024471283-03518883512d?auto=format&fit=crop&w=1200&q=80',
  'mozzarella-sticks':      'https://images.unsplash.com/photo-1574484184081-afea8a62f9b4?auto=format&fit=crop&w=1200&q=80',
  'garlic-bread':           'https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?auto=format&fit=crop&w=1200&q=80',
  'garlic-bread-with-cheese':'https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?auto=format&fit=crop&w=1200&q=80',
  'potato-wedges':          'https://images.unsplash.com/photo-1640719028782-8230eee15f1c?auto=format&fit=crop&w=1200&q=80',
  'coleslaw':               'https://images.unsplash.com/photo-1623653387945-2fd25214f8fc?auto=format&fit=crop&w=1200&q=80',
  'side-salad':             'https://images.unsplash.com/photo-1551248429-40975aa4de74?auto=format&fit=crop&w=1200&q=80',

  // Kids
  'kids-burger':            'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1200&q=80',
  'kids-nuggets':           'https://images.unsplash.com/photo-1606728035253-49e8a23146de?auto=format&fit=crop&w=1200&q=80',
  'kids-meal':              'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=1200&q=80',

  // Desserts
  'chocolate-fudge-cake':   'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1200&q=80',
  'cheesecake':             'https://images.unsplash.com/photo-1567171466295-4afa63d45416?auto=format&fit=crop&w=1200&q=80',
  'apple-pie':              'https://images.unsplash.com/photo-1568571780765-9276ac8b75a2?auto=format&fit=crop&w=1200&q=80',
  'ice-cream':              'https://images.unsplash.com/photo-1576506295286-5cda18df43e7?auto=format&fit=crop&w=1200&q=80',
  'doughnuts':              'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=1200&q=80',
  'baklava':                'https://images.unsplash.com/photo-1601312378427-822b2b41da35?auto=format&fit=crop&w=1200&q=80',

  // Drinks
  'coke-can':               'https://images.unsplash.com/photo-1554866585-cd94860890b7?auto=format&fit=crop&w=1200&q=80',
  'coke-330':               'https://images.unsplash.com/photo-1554866585-cd94860890b7?auto=format&fit=crop&w=1200&q=80',
  'coke':                   'https://images.unsplash.com/photo-1554866585-cd94860890b7?auto=format&fit=crop&w=1200&q=80',
  'diet-coke-can':          'https://images.unsplash.com/photo-1622543925917-763c34d1a86e?auto=format&fit=crop&w=1200&q=80',
  'diet-coke-330':          'https://images.unsplash.com/photo-1622543925917-763c34d1a86e?auto=format&fit=crop&w=1200&q=80',
  'diet-coke':              'https://images.unsplash.com/photo-1622543925917-763c34d1a86e?auto=format&fit=crop&w=1200&q=80',
  'fanta':                  'https://images.unsplash.com/photo-1624552184280-9e9631bbeee9?auto=format&fit=crop&w=1200&q=80',
  'sprite':                 'https://images.unsplash.com/photo-1625772299848-391b6a87d7b3?auto=format&fit=crop&w=1200&q=80',
  'water':                  'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=1200&q=80',
  'water-500':              'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=1200&q=80',
  'water-bottle':           'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=1200&q=80',
  'lucozade':               'https://images.unsplash.com/photo-1622543925917-763c34d1a86e?auto=format&fit=crop&w=1200&q=80',
  'red-bull':               'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=1200&q=80',
  'lipton-ice-tea':         'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=1200&q=80',
  'orange-juice':           'https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=1200&q=80',

  // Meal Deals
  'kebab-meal-deal':        'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80',
  'burger-meal-deal':       'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1200&q=80',
  'pizza-meal-deal':        'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=1200&q=80',
  'family-meal-deal':       'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&q=80',
  'kebab-deal':             'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80',
  'family-deal':            'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&q=80',

  // Sauces & Extras
  'garlic-mayo':            'https://images.unsplash.com/photo-1629533715324-93a45252b8b1?auto=format&fit=crop&w=1200&q=80',
  'chilli-sauce':           'https://images.unsplash.com/photo-1629905679018-1a1c5b89c50e?auto=format&fit=crop&w=1200&q=80',
  'bbq-sauce':              'https://images.unsplash.com/photo-1607375825089-83b91c0d1eb1?auto=format&fit=crop&w=1200&q=80',
  'mint-sauce':             'https://images.unsplash.com/photo-1622003198884-e44a06b09b07?auto=format&fit=crop&w=1200&q=80',
  'extra-cheese':           'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=1200&q=80',
  'extra-meat':             'https://images.unsplash.com/photo-1626082929543-5bab709c0e51?auto=format&fit=crop&w=1200&q=80',
};

const CATEGORY_IMG: Record<string, string> = {
  'kebabs':              'https://images.unsplash.com/photo-1599974579688-8dbdd335c77f?auto=format&fit=crop&w=1600&q=80',
  'combination-kebabs':  'https://images.unsplash.com/photo-1600891964599-f61ba0e24092?auto=format&fit=crop&w=1600&q=80',
  'wraps':               'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=1600&q=80',
  'burgers':             'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1600&q=80',
  'pizzas':              'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1600&q=80',
  'peri-peri':           'https://images.unsplash.com/photo-1598103442947-8a23b6e0e8b2?auto=format&fit=crop&w=1600&q=80',
  'chicken':             'https://images.unsplash.com/photo-1626645738196-c2a7c87a8f51?auto=format&fit=crop&w=1600&q=80',
  'sides':               'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=1600&q=80',
  'kids-meals':          'https://images.unsplash.com/photo-1606728035253-49e8a23146de?auto=format&fit=crop&w=1600&q=80',
  'desserts':            'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1600&q=80',
  'drinks':              'https://images.unsplash.com/photo-1592394533824-9440e5d68530?auto=format&fit=crop&w=1600&q=80',
  'meal-deals':          'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1600&q=80',
  'sauces-extras':       'https://images.unsplash.com/photo-1629533715324-93a45252b8b1?auto=format&fit=crop&w=1600&q=80',
  'sauces-and-extras':   'https://images.unsplash.com/photo-1629533715324-93a45252b8b1?auto=format&fit=crop&w=1600&q=80',
};

function pickImage(slug: string, categorySlug: string): string {
  return PRODUCT_IMG[slug] || CATEGORY_IMG[categorySlug] || '';
}

const out = {
  $schema: 'Generated from scripts/seed-menu.ts via build-menu-json.ts',
  categories: menuData.map((d) => ({
    name: d.category.name,
    slug: d.category.slug,
    description: d.category.description ?? null,
    sort_order: d.category.sort_order,
    image_url: CATEGORY_IMG[d.category.slug] ?? null,
    products: d.products.map((p) => ({
      name: p.name,
      slug: p.slug,
      description: p.description,
      base_price: p.base_price,
      is_popular: p.is_popular,
      is_vegetarian: p.is_vegetarian,
      is_vegan: p.is_vegan,
      is_gluten_free: p.is_gluten_free,
      is_spicy: p.is_spicy,
      allergens: p.allergens,
      sort_order: p.sort_order,
      image_url: pickImage(p.slug, d.category.slug),
      variants: p.variants,
      options: p.options,
      addons: p.addons,
    })),
  })),
};

const file = resolve(__dirname, '..', 'data', 'menu_full.json');
writeFileSync(file, JSON.stringify(out, null, 2));
const productCount = out.categories.reduce((s, c) => s + c.products.length, 0);
const withImg = out.categories.reduce((s, c) => s + c.products.filter((p) => p.image_url).length, 0);
console.log(`✓ Wrote ${file}`);
console.log(`  ${out.categories.length} categories | ${productCount} products | ${withImg} with image`);
