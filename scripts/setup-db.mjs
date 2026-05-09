import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(__dirname, '..', '.env.local') });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function main() {
  // Step 1: Check if tables exist
  const { data, error } = await supabase.from('stores').select('id').limit(1);
  
  if (!error) {
    console.log('✅ stores table exists!');
    console.log(`   Rows: ${data.length}`);
    
    if (data.length === 0) {
      await seedStore();
    } else {
      console.log('   Store already seeded. Checking products...');
      await checkProducts();
    }
  } else if (error.code === '42P01') {
    console.log('❌ Tables do not exist yet.');
    console.log('');
    console.log('ACTION REQUIRED: Open Supabase SQL Editor and paste docs/SETUP-SQL.sql');
    console.log('https://supabase.com/dashboard/project/tqcdocawizgllwpkycfe/sql/new');
    console.log('');
    console.log('After running the SQL, run this script again:');
    console.log('  node scripts/setup-db.mjs');
    return;
  } else {
    console.error('Unexpected error:', error);
    return;
  }
}

async function seedStore() {
  console.log('\n🌱 Seeding store data...');
  
  const { data: store, error } = await supabase
    .from('stores')
    .insert({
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
    })
    .select('id')
    .single();

  if (error) {
    console.error('Store insert failed:', error.message);
    return;
  }

  console.log('✅ Store created:', store.id);

  // Seed hours
  const hours = [
    { day_of_week: 1, type: 'collection', open_time: '15:45', close_time: '23:00' },
    { day_of_week: 1, type: 'delivery', open_time: '15:30', close_time: '23:00' },
    { day_of_week: 2, type: 'collection', open_time: '15:30', close_time: '23:00' },
    { day_of_week: 2, type: 'delivery', open_time: '15:30', close_time: '23:00' },
    { day_of_week: 3, type: 'collection', open_time: '15:30', close_time: '23:00' },
    { day_of_week: 3, type: 'delivery', open_time: '15:30', close_time: '23:00' },
    { day_of_week: 4, type: 'collection', open_time: '15:30', close_time: '23:00' },
    { day_of_week: 4, type: 'delivery', open_time: '15:30', close_time: '23:00' },
    { day_of_week: 5, type: 'collection', open_time: '15:30', close_time: '01:00' },
    { day_of_week: 5, type: 'delivery', open_time: '15:30', close_time: '01:00' },
    { day_of_week: 6, type: 'collection', open_time: '15:30', close_time: '01:00' },
    { day_of_week: 6, type: 'delivery', open_time: '15:30', close_time: '01:00' },
    { day_of_week: 0, type: 'collection', open_time: '15:30', close_time: '23:00' },
    { day_of_week: 0, type: 'delivery', open_time: '15:30', close_time: '23:00' },
  ];

  const hoursWithStore = hours.map(h => ({ ...h, store_id: store.id }));
  const { error: hoursErr } = await supabase.from('store_hours').insert(hoursWithStore);
  console.log(hoursErr ? '❌ Hours insert failed' : '✅ Store hours seeded');

  // Seed admin user
  const { error: adminErr } = await supabase.from('admin_users').insert({
    store_id: store.id,
    email: 'deane.m.crabb@gmail.com',
    name: 'Deane Crabb',
    role: 'owner',
    is_active: true,
    auth_id: 'manual-setup',
  });
  console.log(adminErr ? `⚠️ Admin user note: ${adminErr.message}` : '✅ Admin user created');

  await seedMenu(store.id);
}

async function checkProducts() {
  const { data, error } = await supabase.from('products').select('id').limit(1);
  if (!error && data.length > 0) {
    console.log('✅ Products already seeded.');
    return;
  }
  
  const { data: store } = await supabase.from('stores').select('id').limit(1).single();
  if (store) await seedMenu(store.id);
}

async function seedMenu(storeId) {
  console.log('\n🌱 Seeding menu data...');

  const categories = [
    { name: 'Kebabs', slug: 'kebabs', description: 'Freshly grilled kebabs served in warm pitta with crisp salad', sort_order: 1 },
    { name: 'Combination Kebabs', slug: 'combination-kebabs', description: 'Our biggest, most loaded kebab platters', sort_order: 2 },
    { name: 'Wraps', slug: 'wraps', description: 'All the kebab goodness, wrapped up tight', sort_order: 3 },
    { name: 'Burgers', slug: 'burgers', description: 'Proper burgers made with quality beef and chicken', sort_order: 4 },
    { name: 'Pizzas', slug: 'pizzas', description: 'Hand-stretched pizzas, loaded with toppings', sort_order: 5 },
    { name: 'Peri Peri', slug: 'peri-peri', description: 'Flame-grilled peri peri chicken, marinated 24 hours', sort_order: 6 },
    { name: 'Chicken', slug: 'chicken', description: 'Crispy fried chicken, nuggets and strips', sort_order: 7 },
    { name: 'Sides', slug: 'sides', description: 'Chips, onion rings, and all the extras', sort_order: 8 },
    { name: 'Kids Meals', slug: 'kids-meals', description: 'Smaller portions for smaller appetites', sort_order: 9 },
    { name: 'Desserts', slug: 'desserts', description: 'Sweet treats to finish your meal', sort_order: 10 },
    { name: 'Drinks', slug: 'drinks', description: 'Cold drinks to wash it all down', sort_order: 11 },
    { name: 'Meal Deals', slug: 'meal-deals', description: 'Our best value combos. Save when you bundle', sort_order: 12 },
    { name: 'Sauces & Extras', slug: 'sauces-extras', description: 'Extra sauces, dips, and everything you need', sort_order: 13 },
  ];

  const { data: catData, error: catErr } = await supabase
    .from('categories')
    .insert(categories.map(c => ({ ...c, store_id: storeId })))
    .select('id, slug');

  if (catErr) {
    console.error('Categories insert failed:', catErr.message);
    return;
  }

  console.log(`✅ ${catData.length} categories created`);

  const catMap = {};
  catData.forEach(c => { catMap[c.slug] = c.id; });

  // Seed products (same as demo data in menu page)
  const products = getProducts(catMap, storeId);
  
  // Insert in batches to avoid too-large payload
  const batchSize = 20;
  let inserted = 0;
  for (let i = 0; i < products.length; i += batchSize) {
    const batch = products.slice(i, i + batchSize);
    const { error } = await supabase.from('products').insert(batch);
    if (error) {
      console.error(`Product batch ${i} failed:`, error.message);
    } else {
      inserted += batch.length;
    }
  }

  console.log(`✅ ${inserted} products seeded`);

  // Seed variants for products that have them
  await seedVariants(catMap, storeId);
}

function getProducts(catMap, storeId) {
  const p = (cid, data) => ({ ...data, category_id: catMap[cid], store_id: storeId });
  
  return [
    // Kebabs
    p('kebabs', { name: 'Doner Kebab', slug: 'doner-kebab', base_price: 6.50, description: 'Classic doner with fresh salad and pitta', is_popular: true, allergens: ['Gluten', 'Dairy'], sort_order: 1 }),
    p('kebabs', { name: 'Chicken Doner', slug: 'chicken-doner', base_price: 6.50, description: 'Tender chicken doner with fresh salad', is_popular: true, allergens: ['Gluten', 'Dairy'], sort_order: 2 }),
    p('kebabs', { name: 'Lamb Shish', slug: 'lamb-shish', base_price: 8.50, description: 'Marinated lamb cubes, chargrilled', allergens: ['Gluten'], sort_order: 3 }),
    p('kebabs', { name: 'Chicken Shish', slug: 'chicken-shish', base_price: 7.50, description: 'Marinated chicken breast, chargrilled', is_popular: true, allergens: ['Gluten'], sort_order: 4 }),
    p('kebabs', { name: 'Kofta Kebab', slug: 'kofta', base_price: 7.50, description: 'Spiced minced lamb kofta', is_spicy: true, allergens: ['Gluten'], sort_order: 5 }),
    p('kebabs', { name: 'Mixed Kebab', slug: 'mixed-kebab', base_price: 9.50, description: 'Doner, chicken shish & lamb shish combo', is_popular: true, allergens: ['Gluten', 'Dairy'], sort_order: 6 }),
    p('kebabs', { name: 'Falafel Kebab', slug: 'falafel-kebab', base_price: 6.00, description: 'Homemade falafel with hummus & salad', is_vegetarian: true, allergens: ['Gluten', 'Sesame'], sort_order: 7 }),
    // Combo kebabs
    p('combination-kebabs', { name: 'Doner & Shish Combo', slug: 'doner-shish-combo', base_price: 10.50, description: 'Doner + your choice of lamb or chicken shish', is_popular: true, allergens: ['Gluten', 'Dairy'], sort_order: 1 }),
    p('combination-kebabs', { name: 'Mixed Grill Platter', slug: 'mixed-grill', base_price: 14.50, description: 'Doner, lamb shish, chicken shish & kofta with chips and double pitta', is_popular: true, allergens: ['Gluten', 'Dairy'], sort_order: 2 }),
    p('combination-kebabs', { name: 'Family Kebab Platter', slug: 'family-platter', base_price: 26.00, description: 'Feeds 3-4. Massive platter with 4 pittas, large salad & chips', allergens: ['Gluten', 'Dairy'], sort_order: 3 }),
    // Wraps
    p('wraps', { name: 'Doner Wrap', slug: 'doner-wrap', base_price: 7.00, description: 'Doner meat with salad and sauce in a toasted tortilla', is_popular: true, allergens: ['Gluten', 'Dairy'], sort_order: 1 }),
    p('wraps', { name: 'Chicken Wrap', slug: 'chicken-wrap', base_price: 7.00, description: 'Chicken with fresh salad and sauce in a toasted tortilla', is_popular: true, allergens: ['Gluten', 'Dairy'], sort_order: 2 }),
    p('wraps', { name: 'Kofta Wrap', slug: 'kofta-wrap', base_price: 7.50, description: 'Spiced lamb kofta with salad and sauce', is_spicy: true, allergens: ['Gluten', 'Dairy'], sort_order: 3 }),
    p('wraps', { name: 'Falafel Wrap', slug: 'falafel-wrap', base_price: 6.50, description: 'Homemade falafel with hummus, salad & pickles', is_vegetarian: true, allergens: ['Gluten', 'Sesame'], sort_order: 4 }),
    // Burgers
    p('burgers', { name: 'Beef Burger', slug: 'beef-burger', base_price: 4.00, description: 'Quarter-pounder with lettuce, tomato & burger sauce', is_popular: true, allergens: ['Gluten', 'Dairy', 'Egg'], sort_order: 1 }),
    p('burgers', { name: 'Cheeseburger', slug: 'cheeseburger', base_price: 4.80, description: 'Quarter-pounder with melted cheese', is_popular: true, allergens: ['Gluten', 'Dairy', 'Egg'], sort_order: 2 }),
    p('burgers', { name: 'Chicken Burger', slug: 'chicken-burger', base_price: 4.50, description: 'Crispy breaded chicken fillet with mayo', is_popular: true, allergens: ['Gluten', 'Dairy', 'Egg'], sort_order: 3 }),
    p('burgers', { name: 'Spicy Chicken Burger', slug: 'spicy-chicken-burger', base_price: 4.80, description: 'Spicy chicken fillet with chilli mayo & jalapeños', is_spicy: true, allergens: ['Gluten', 'Dairy', 'Egg'], sort_order: 4 }),
    p('burgers', { name: 'Veggie Burger', slug: 'veggie-burger', base_price: 4.00, description: 'Vegetable patty with fresh toppings', is_vegetarian: true, allergens: ['Gluten', 'Dairy', 'Egg'], sort_order: 5 }),
    // Pizzas
    p('pizzas', { name: 'Margherita Pizza', slug: 'margherita', base_price: 5.50, description: 'Classic tomato base with mozzarella and fresh basil', is_vegetarian: true, allergens: ['Gluten', 'Dairy'], sort_order: 1 }),
    p('pizzas', { name: 'Pepperoni Pizza', slug: 'pepperoni', base_price: 6.50, description: 'Loaded with pepperoni on mozzarella base', is_popular: true, allergens: ['Gluten', 'Dairy'], sort_order: 2 }),
    p('pizzas', { name: 'Hawaiian Pizza', slug: 'hawaiian', base_price: 6.50, description: 'Ham and pineapple — sweet meets savoury', allergens: ['Gluten', 'Dairy'], sort_order: 3 }),
    p('pizzas', { name: 'Meat Feast Pizza', slug: 'meat-feast', base_price: 8.00, description: 'Pepperoni, ham, spicy beef & chicken', is_popular: true, allergens: ['Gluten', 'Dairy'], sort_order: 4 }),
    p('pizzas', { name: 'Vegetarian Pizza', slug: 'veggie-pizza', base_price: 6.50, description: 'Mushrooms, peppers, onions & sweetcorn', is_vegetarian: true, allergens: ['Gluten', 'Dairy'], sort_order: 5 }),
    p('pizzas', { name: 'Doner Kebab Pizza', slug: 'doner-pizza', base_price: 7.50, description: 'Doner meat on a tomato & mozzarella base', allergens: ['Gluten', 'Dairy'], sort_order: 6 }),
    // Peri Peri
    p('peri-peri', { name: '1/4 Peri Peri Chicken', slug: 'quarter-chicken', base_price: 5.50, description: 'Quarter chicken marinated and flame-grilled', is_popular: true, is_spicy: true, is_gluten_free: true, sort_order: 1 }),
    p('peri-peri', { name: '1/2 Peri Peri Chicken', slug: 'half-chicken', base_price: 8.50, description: 'Half chicken marinated 24 hours', is_popular: true, is_spicy: true, is_gluten_free: true, sort_order: 2 }),
    p('peri-peri', { name: 'Whole Peri Peri Chicken', slug: 'whole-chicken', base_price: 16.00, description: 'Whole chicken, serves 2-3. Comes with 2 large sides', is_spicy: true, is_gluten_free: true, sort_order: 3 }),
    p('peri-peri', { name: 'Peri Peri Wings (8 pcs)', slug: 'peri-wings', base_price: 6.00, description: '8 flame-grilled wings in peri peri marinade', is_spicy: true, is_gluten_free: true, sort_order: 4 }),
    // Chicken
    p('chicken', { name: 'Chicken Nuggets (6 pcs)', slug: 'nuggets-6', base_price: 3.50, description: 'Crispy breaded chicken nuggets with dip', allergens: ['Gluten', 'Egg'], sort_order: 1 }),
    p('chicken', { name: 'Chicken Nuggets (9 pcs)', slug: 'nuggets-9', base_price: 4.50, description: '9 crispy breaded chicken nuggets with dip', allergens: ['Gluten', 'Egg'], sort_order: 2 }),
    p('chicken', { name: 'Chicken Strips (3 pcs)', slug: 'strips', base_price: 4.50, description: 'Crispy breaded chicken strips', allergens: ['Gluten', 'Egg'], sort_order: 3 }),
    p('chicken', { name: 'Popcorn Chicken', slug: 'popcorn-chicken', base_price: 4.00, description: 'Bite-sized crispy chicken pieces', allergens: ['Gluten', 'Egg'], sort_order: 4 }),
    // Sides
    p('sides', { name: 'Chips', slug: 'chips', base_price: 2.50, description: 'Golden, crispy chips', is_popular: true, is_vegetarian: true, is_gluten_free: true, sort_order: 1 }),
    p('sides', { name: 'Cheesy Chips', slug: 'cheesy-chips', base_price: 3.50, description: 'Chips loaded with melted cheese', is_popular: true, is_vegetarian: true, is_gluten_free: true, allergens: ['Dairy'], sort_order: 2 }),
    p('sides', { name: 'Onion Rings (8 pcs)', slug: 'onion-rings', base_price: 3.00, description: 'Crispy battered onion rings', is_vegetarian: true, allergens: ['Gluten'], sort_order: 3 }),
    p('sides', { name: 'Coleslaw', slug: 'coleslaw', base_price: 1.50, description: 'Fresh creamy coleslaw', is_vegetarian: true, is_gluten_free: true, allergens: ['Egg'], sort_order: 4 }),
    p('sides', { name: 'Garlic Bread', slug: 'garlic-bread', base_price: 2.50, description: 'Toasted with garlic butter', is_vegetarian: true, allergens: ['Gluten', 'Dairy'], sort_order: 5 }),
    p('sides', { name: 'Garlic Bread with Cheese', slug: 'garlic-bread-cheese', base_price: 3.50, description: 'Topped with melted mozzarella', is_vegetarian: true, allergens: ['Gluten', 'Dairy'], sort_order: 6 }),
    p('sides', { name: 'Mozzarella Sticks (6 pcs)', slug: 'mozzarella-sticks', base_price: 4.00, description: 'Breaded mozzarella sticks with marinara dip', is_vegetarian: true, allergens: ['Gluten', 'Dairy'], sort_order: 7 }),
    p('sides', { name: 'Side Salad', slug: 'side-salad', base_price: 2.00, description: 'Fresh mixed salad', is_vegetarian: true, is_vegan: true, is_gluten_free: true, sort_order: 8 }),
    // Kids Meals
    p('kids-meals', { name: 'Kids Burger Meal', slug: 'kids-burger', base_price: 4.50, description: 'Junior beef burger + small chips + Capri-Sun', allergens: ['Gluten', 'Dairy', 'Egg'], sort_order: 1 }),
    p('kids-meals', { name: 'Kids Nugget Meal (4 pcs)', slug: 'kids-nuggets', base_price: 4.50, description: '4 chicken nuggets + chips + Capri-Sun', is_popular: true, allergens: ['Gluten', 'Egg'], sort_order: 2 }),
    p('kids-meals', { name: 'Kids Fish Fingers (4 pcs)', slug: 'kids-fish', base_price: 4.50, description: '4 crispy fish fingers + chips + Capri-Sun', allergens: ['Gluten', 'Fish', 'Egg'], sort_order: 3 }),
    // Desserts
    p('desserts', { name: 'Baklava (2 pcs)', slug: 'baklava', base_price: 3.00, description: 'Traditional filo pastry with nuts & honey', is_vegetarian: true, allergens: ['Gluten', 'Nuts', 'Dairy'], sort_order: 1 }),
    p('desserts', { name: 'Chocolate Fudge Cake', slug: 'fudge-cake', base_price: 3.50, description: 'Rich, warm, gooey chocolate fudge cake', is_popular: true, is_vegetarian: true, allergens: ['Gluten', 'Dairy', 'Egg'], sort_order: 2 }),
    p('desserts', { name: 'New York Cheesecake', slug: 'cheesecake', base_price: 3.50, description: 'Creamy baked cheesecake on biscuit base', is_vegetarian: true, allergens: ['Gluten', 'Dairy', 'Egg'], sort_order: 3 }),
    p('desserts', { name: 'Ice Cream (2 scoops)', slug: 'ice-cream', base_price: 2.50, description: 'Creamy vanilla ice cream', is_vegetarian: true, is_gluten_free: true, allergens: ['Dairy'], sort_order: 4 }),
    // Drinks
    p('drinks', { name: 'Coca-Cola (330ml)', slug: 'coke', base_price: 1.20, description: 'Ice-cold classic', is_popular: true, is_vegetarian: true, is_gluten_free: true, sort_order: 1 }),
    p('drinks', { name: 'Diet Coke (330ml)', slug: 'diet-coke', base_price: 1.20, description: 'Sugar-free, same great taste', is_vegetarian: true, is_gluten_free: true, sort_order: 2 }),
    p('drinks', { name: 'Fanta (330ml)', slug: 'fanta', base_price: 1.20, description: 'Fruity orange, bright and refreshing', is_vegetarian: true, is_gluten_free: true, sort_order: 3 }),
    p('drinks', { name: 'Sprite (330ml)', slug: 'sprite', base_price: 1.20, description: 'Lemon-lime, crisp and clean', is_vegetarian: true, is_gluten_free: true, sort_order: 4 }),
    p('drinks', { name: 'Water (500ml)', slug: 'water', base_price: 0.80, description: 'Still mineral water', is_vegetarian: true, is_gluten_free: true, sort_order: 5 }),
    // Meal Deals
    p('meal-deals', { name: 'Kebab Meal Deal', slug: 'kebab-deal', base_price: 8.50, description: 'Any small kebab + chips + drink. Save £1.50!', is_popular: true, allergens: ['Gluten', 'Dairy'], sort_order: 1 }),
    p('meal-deals', { name: 'Burger Meal Deal', slug: 'burger-deal', base_price: 7.50, description: 'Any burger + chips + drink', is_popular: true, allergens: ['Gluten', 'Dairy'], sort_order: 2 }),
    p('meal-deals', { name: 'Pizza Deal', slug: 'pizza-deal', base_price: 10.00, description: 'Any 10" pizza + chips + drink', allergens: ['Gluten', 'Dairy'], sort_order: 3 }),
    p('meal-deals', { name: 'Family Feast', slug: 'family-feast', base_price: 22.00, description: '2 large kebabs + 2 chips + garlic bread + 1.5L Coke', allergens: ['Gluten', 'Dairy'], sort_order: 4 }),
    // Sauces & Extras
    p('sauces-extras', { name: 'Garlic Mayo Dip', slug: 'garlic-mayo', base_price: 0.80, description: 'Signature garlic mayo — creamy, garlicky', is_vegetarian: true, is_gluten_free: true, allergens: ['Egg', 'Dairy'], sort_order: 1 }),
    p('sauces-extras', { name: 'Chilli Sauce Dip', slug: 'chilli-sauce', base_price: 0.80, description: 'Spicy chilli sauce — adds proper heat', is_vegetarian: true, is_vegan: true, is_gluten_free: true, is_spicy: true, sort_order: 2 }),
    p('sauces-extras', { name: 'BBQ Sauce Dip', slug: 'bbq-sauce', base_price: 0.80, description: 'Smoky BBQ sauce', is_vegetarian: true, is_vegan: true, is_gluten_free: true, sort_order: 3 }),
    p('sauces-extras', { name: 'Peri Peri Dip', slug: 'peri-dip', base_price: 0.80, description: 'Special peri peri sauce in a dip pot', is_vegetarian: true, is_vegan: true, is_gluten_free: true, is_spicy: true, sort_order: 4 }),
  ];
}

async function seedVariants(catMap, storeId) {
  // Get product slugs for products that have variants
  const productsWithVariants = [
    { slug: 'doner-kebab', variants: [{ name: 'Small', price_adjustment: 0, is_default: true, sort_order: 1 }, { name: 'Large', price_adjustment: 2.00, is_default: false, sort_order: 2 }] },
    { slug: 'chicken-doner', variants: [{ name: 'Small', price_adjustment: 0, is_default: true, sort_order: 1 }, { name: 'Large', price_adjustment: 2.00, is_default: false, sort_order: 2 }] },
    { slug: 'lamb-shish', variants: [{ name: 'Small', price_adjustment: 0, is_default: true, sort_order: 1 }, { name: 'Large', price_adjustment: 2.50, is_default: false, sort_order: 2 }] },
    { slug: 'chicken-shish', variants: [{ name: 'Small', price_adjustment: 0, is_default: true, sort_order: 1 }, { name: 'Large', price_adjustment: 2.50, is_default: false, sort_order: 2 }] },
    { slug: 'kofta', variants: [{ name: 'Small', price_adjustment: 0, is_default: true, sort_order: 1 }, { name: 'Large', price_adjustment: 2.50, is_default: false, sort_order: 2 }] },
    { slug: 'mixed-kebab', variants: [{ name: 'Small', price_adjustment: 0, is_default: true, sort_order: 1 }, { name: 'Large', price_adjustment: 3.00, is_default: false, sort_order: 2 }] },
    { slug: 'beef-burger', variants: [{ name: 'Single', price_adjustment: 0, is_default: true, sort_order: 1 }, { name: 'Double', price_adjustment: 2.50, is_default: false, sort_order: 2 }] },
    { slug: 'cheeseburger', variants: [{ name: 'Single', price_adjustment: 0, is_default: true, sort_order: 1 }, { name: 'Double', price_adjustment: 2.50, is_default: false, sort_order: 2 }] },
    { slug: 'chicken-burger', variants: [{ name: 'Single', price_adjustment: 0, is_default: true, sort_order: 1 }, { name: 'Double', price_adjustment: 3.00, is_default: false, sort_order: 2 }] },
    { slug: 'margherita', variants: [{ name: '7 inch', price_adjustment: 0, is_default: true, sort_order: 1 }, { name: '10 inch', price_adjustment: 3.00, is_default: false, sort_order: 2 }, { name: '12 inch', price_adjustment: 5.00, is_default: false, sort_order: 3 }] },
    { slug: 'pepperoni', variants: [{ name: '7 inch', price_adjustment: 0, is_default: true, sort_order: 1 }, { name: '10 inch', price_adjustment: 3.00, is_default: false, sort_order: 2 }, { name: '12 inch', price_adjustment: 5.00, is_default: false, sort_order: 3 }] },
    { slug: 'hawaiian', variants: [{ name: '7 inch', price_adjustment: 0, is_default: true, sort_order: 1 }, { name: '10 inch', price_adjustment: 3.00, is_default: false, sort_order: 2 }, { name: '12 inch', price_adjustment: 5.00, is_default: false, sort_order: 3 }] },
    { slug: 'meat-feast', variants: [{ name: '7 inch', price_adjustment: 0, is_default: true, sort_order: 1 }, { name: '10 inch', price_adjustment: 3.50, is_default: false, sort_order: 2 }, { name: '12 inch', price_adjustment: 6.00, is_default: false, sort_order: 3 }] },
    { slug: 'veggie-pizza', variants: [{ name: '7 inch', price_adjustment: 0, is_default: true, sort_order: 1 }, { name: '10 inch', price_adjustment: 3.00, is_default: false, sort_order: 2 }, { name: '12 inch', price_adjustment: 5.00, is_default: false, sort_order: 3 }] },
    { slug: 'doner-pizza', variants: [{ name: '7 inch', price_adjustment: 0, is_default: true, sort_order: 1 }, { name: '10 inch', price_adjustment: 3.50, is_default: false, sort_order: 2 }, { name: '12 inch', price_adjustment: 6.00, is_default: false, sort_order: 3 }] },
    { slug: 'chips', variants: [{ name: 'Regular', price_adjustment: 0, is_default: true, sort_order: 1 }, { name: 'Large', price_adjustment: 1.50, is_default: false, sort_order: 2 }] },
    { slug: 'cheesy-chips', variants: [{ name: 'Regular', price_adjustment: 0, is_default: true, sort_order: 1 }, { name: 'Large', price_adjustment: 1.50, is_default: false, sort_order: 2 }] },
  ];

  let variantCount = 0;
  for (const pv of productsWithVariants) {
    const { data: product } = await supabase
      .from('products')
      .select('id')
      .eq('slug', pv.slug)
      .single();

    if (!product) continue;

    const variants = pv.variants.map(v => ({ ...v, product_id: product.id }));
    const { error } = await supabase.from('product_variants').insert(variants);
    if (!error) variantCount += variants.length;
  }

  console.log(`✅ ${variantCount} product variants seeded`);
}

main().catch(console.error);
