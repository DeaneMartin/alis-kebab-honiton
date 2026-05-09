// Create a test order so the chef screen shows actual order cards
import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

config({ path: resolve(dirname(fileURLToPath(import.meta.url)), '../.env.local') });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const { data: store } = await supabase.from('stores').select('id').limit(1).single();
if (!store) { console.error('No store'); process.exit(1); }

const dateStr = new Date().toISOString().slice(2, 10).replace(/-/g, '');
const orderNumber = `AKH-${dateStr}-DEMO1`;

// Create order
const { data: order, error } = await supabase.from('orders').insert({
  store_id: store.id,
  order_number: orderNumber,
  order_type: 'collection',
  status: 'pending',
  payment_status: 'pending',
  payment_method: 'cash',
  subtotal: 18.00,
  delivery_charge: 0,
  discount_amount: 0,
  total: 18.00,
  customer_name: 'Demo Customer',
  customer_email: 'demo@example.com',
  customer_phone: '07900 123456',
  special_instructions: 'Extra garlic sauce please!',
}).select('id').single();

if (error) { console.error('Order fail:', error); process.exit(1); }

console.log('Order:', orderNumber, order.id);

// Create order items
const items = [
  { order_id: order.id, product_name: 'Doner Kebab', variant_name: 'Large', quantity: 1, unit_price: 8.50, total_price: 8.50 },
  { order_id: order.id, product_name: 'Chicken Shish Kebab', variant_name: 'Regular', quantity: 1, unit_price: 7.50, total_price: 7.50 },
  { order_id: order.id, product_name: 'Chips', variant_name: null, quantity: 1, unit_price: 2.00, total_price: 2.00 },
];

const { data: orderItems, error: itemsErr } = await supabase.from('order_items').insert(items).select('id');
if (itemsErr) { console.error('Items fail:', itemsErr); process.exit(1); }

console.log(`${orderItems.length} items created`);

// Add allergy note to first item's special_instructions via an update
await supabase.from('orders').update({
  allergy_notes: 'Nut allergy — please keep separate'
}).eq('id', order.id);

console.log('✅ Test order ready. Refresh http://localhost:3001/chef');
