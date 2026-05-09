// Direct approach: create stores table and seed data via SQL
import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(__dirname, '.env.local') });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Check if stores table exists
const { data: existing, error: checkErr } = await supabase.from('stores').select('id').limit(1);

if (checkErr && checkErr.code === 'PGRST205') {
  console.log('❌ stores table missing. Need to run docs/FIX-STORES.sql in Supabase SQL Editor.');
  console.log('   https://supabase.com/dashboard/project/tqcdocawizgllwpkycfe/sql/new');
  process.exit(1);
}

if (checkErr) {
  console.error('Unexpected error:', checkErr);
  process.exit(1);
}

// Store exists — seed it
if (existing.length === 0) {
  console.log('🌱 No store found. Creating...');
  const { data: store, error } = await supabase.from('stores').insert({
    name: "Ali's Kebab House",
    slug: 'alis-kebab-house',
    address_line1: '135A High Street',
    town: 'Honiton',
    county: 'Devon',
    postcode: 'EX14 1HR',
    phone: '0140443518',
    email: 'orders@aliskebabhoniton.co.uk',
    latitude: 50.7994494,
    longitude: -3.1905310,
    cuisines: ['Kebab', 'Pizza', 'Burgers'],
    food_hygiene_rating: 5,
    delivery_charge: 2.00,
    min_order_delivery: 5.00,
    online_status: 'open',
  }).select('id').single();

  if (error) {
    console.error('❌ Store insert failed:', error.message);
    process.exit(1);
  }
  console.log('✅ Store created:', store.id);

  // Seed store hours
  const hours = [
    { store_id: store.id, day_of_week: 1, type: 'collection', open_time: '15:45', close_time: '23:00' },
    { store_id: store.id, day_of_week: 1, type: 'delivery', open_time: '15:30', close_time: '23:00' },
    { store_id: store.id, day_of_week: 2, type: 'collection', open_time: '15:30', close_time: '23:00' },
    { store_id: store.id, day_of_week: 2, type: 'delivery', open_time: '15:30', close_time: '23:00' },
    { store_id: store.id, day_of_week: 3, type: 'collection', open_time: '15:30', close_time: '23:00' },
    { store_id: store.id, day_of_week: 3, type: 'delivery', open_time: '15:30', close_time: '23:00' },
    { store_id: store.id, day_of_week: 4, type: 'collection', open_time: '15:30', close_time: '23:00' },
    { store_id: store.id, day_of_week: 4, type: 'delivery', open_time: '15:30', close_time: '23:00' },
    { store_id: store.id, day_of_week: 5, type: 'collection', open_time: '15:30', close_time: '01:00' },
    { store_id: store.id, day_of_week: 5, type: 'delivery', open_time: '15:30', close_time: '01:00' },
    { store_id: store.id, day_of_week: 6, type: 'collection', open_time: '15:30', close_time: '01:00' },
    { store_id: store.id, day_of_week: 6, type: 'delivery', open_time: '15:30', close_time: '01:00' },
    { store_id: store.id, day_of_week: 0, type: 'collection', open_time: '15:30', close_time: '23:00' },
    { store_id: store.id, day_of_week: 0, type: 'delivery', open_time: '15:30', close_time: '23:00' },
  ];
  const { error: hErr } = await supabase.from('store_hours').insert(hours);
  console.log(hErr ? '❌ Hours failed' : '✅ 14 store hours seeded');
} else {
  console.log('✅ Store exists:', existing[0].id);
}

// Seed categories
const { data: catData } = await supabase.from('categories').select('id').limit(1);
if (!catData || catData.length === 0) {
  const storeRes = await supabase.from('stores').select('id').limit(1).single();
  const storeId = storeRes.data.id;
  
  const cats = [
    { store_id: storeId, name: 'Kebabs', slug: 'kebabs', description: 'Freshly grilled kebabs served in warm pitta with crisp salad', sort_order: 1 },
    { store_id: storeId, name: 'Combination Kebabs', slug: 'combination-kebabs', description: 'Our biggest, most loaded kebab platters', sort_order: 2 },
    { store_id: storeId, name: 'Wraps', slug: 'wraps', description: 'All the kebab goodness, wrapped up tight', sort_order: 3 },
    { store_id: storeId, name: 'Burgers', slug: 'burgers', description: 'Proper burgers made with quality beef and chicken', sort_order: 4 },
    { store_id: storeId, name: 'Pizzas', slug: 'pizzas', description: 'Hand-stretched pizzas, loaded with toppings', sort_order: 5 },
    { store_id: storeId, name: 'Peri Peri', slug: 'peri-peri', description: 'Flame-grilled peri peri chicken, marinated 24 hours', sort_order: 6 },
    { store_id: storeId, name: 'Chicken', slug: 'chicken', description: 'Crispy fried chicken, nuggets and strips', sort_order: 7 },
    { store_id: storeId, name: 'Sides', slug: 'sides', description: 'Chips, onion rings, and all the extras', sort_order: 8 },
    { store_id: storeId, name: 'Kids Meals', slug: 'kids-meals', description: 'Smaller portions for smaller appetites', sort_order: 9 },
    { store_id: storeId, name: 'Desserts', slug: 'desserts', description: 'Sweet treats to finish your meal', sort_order: 10 },
    { store_id: storeId, name: 'Drinks', slug: 'drinks', description: 'Cold drinks to wash it all down', sort_order: 11 },
    { store_id: storeId, name: 'Meal Deals', slug: 'meal-deals', description: 'Our best value combos. Save when you bundle', sort_order: 12 },
    { store_id: storeId, name: 'Sauces & Extras', slug: 'sauces-extras', description: 'Extra sauces, dips, and everything you need', sort_order: 13 },
  ];
  
  const { error: catErr } = await supabase.from('categories').insert(cats);
  console.log(catErr ? '❌ Categories failed: ' + catErr.message : '✅ 13 categories seeded');
} else {
  console.log('✅ Categories exist');
}

console.log('\n🎉 Done — store and categories ready. Now seed products with: node scripts/seed-menu.mjs');
