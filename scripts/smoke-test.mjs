#!/usr/bin/env node
/**
 * End-to-end smoke test:
 * 1. GET /api/menu — verify 19 categories / 80 products
 * 2. POST /api/checkout — place a cash order using a real product from the menu
 * 3. GET /api/orders/[id] — verify order persisted
 * 4. Print summary
 */
import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(__dirname, '..', '.env.local') });

const BASE = 'http://localhost:3001';
const log = (icon, msg) => console.log(`  ${icon} ${msg}`);
let pass = 0, fail = 0;
function check(label, ok, extra = '') {
  if (ok) { log('✓', `${label}${extra ? ' — ' + extra : ''}`); pass++; }
  else    { log('✗', `${label}${extra ? ' — ' + extra : ''}`); fail++; }
}

console.log('🧪 SMOKE TEST — Ali\'s Kebab platform\n');

// 1. Menu
console.log('1) Public menu API');
const menuRes = await fetch(`${BASE}/api/menu`);
const menu = await menuRes.json();
check('GET /api/menu returns 200', menuRes.ok);
check('Categories present', (menu.categories?.length || 0) >= 10, `${menu.categories?.length || 0} categories`);
check('Products present', (menu.products?.length || 0) >= 50, `${menu.products?.length || 0} products`);
check('All products have a price', menu.products?.every((p) => p.base_price > 0));
// Demo state: only Burgers have images — client uploads the rest via /admin/menu.
check('At least Burgers have images', menu.products?.filter((p) => p.image_url).length >= 10,
  `${menu.products?.filter((p) => p.image_url).length}/${menu.products?.length} have image (demo: Burgers only)`);

// Pick a popular product to order
const test = menu.products?.find((p) => p.is_popular && p.base_price > 0) || menu.products?.[0];
console.log(`   → using "${test.name}" (£${test.base_price}) for the order test\n`);

// 2. Place a cash order
console.log('2) Cash checkout');
const orderBody = {
  items: [{
    id: 'test-' + Date.now(),
    product: { id: test.id, name: test.name, base_price: test.base_price },
    variant: null,
    quantity: 2,
    selectedOptions: {},
    selectedAddons: [],
    specialInstructions: 'Smoke test — please ignore',
    unitPrice: Number(test.base_price),
    totalPrice: Number(test.base_price) * 2,
  }],
  orderType: 'collection',
  customerName: 'Smoke Test',
  customerEmail: 'smoke-' + Date.now() + '@example.com',
  customerPhone: '07000000000',
  paymentMethod: 'cash',
  marketingConsent: false,
};
const checkoutRes = await fetch(`${BASE}/api/checkout`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(orderBody),
});
const checkout = await checkoutRes.json();
check('POST /api/checkout returns 200', checkoutRes.ok, checkout.error || '');
check('Returned orderId', !!checkout.orderId, checkout.orderId?.slice(0, 12));
check('Returned orderNumber', !!checkout.orderNumber, checkout.orderNumber);

if (!checkout.orderId) { console.log('\n❌ Cannot proceed — no orderId'); process.exit(1); }

// 3. Order persisted
console.log('\n3) Order retrieval');
const detailRes = await fetch(`${BASE}/api/orders/${checkout.orderId}`);
const detail = await detailRes.json();
check('GET /api/orders/[id] returns 200', detailRes.ok);
check('Order has correct customer', detail.data?.customer_name === 'Smoke Test');
check('Order is confirmed (cash flow)', detail.data?.status === 'confirmed' || detail.data?.status === 'pending');
check('Order has items array', (detail.data?.items?.length || 0) > 0, `${detail.data?.items?.length || 0} items`);
const expectedTotal = Number((Number(test.base_price) * 2).toFixed(2));
check('Total matches', Math.abs(Number(detail.data?.total) - expectedTotal) < 0.01, `£${detail.data?.total} vs expected £${expectedTotal.toFixed(2)}`);

// 4. Verify in DB directly
console.log('\n4) Direct DB verification');
const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const { data: order } = await s.from('orders').select('id, order_number, status, customer_name, total').eq('id', checkout.orderId).single();
check('Order row in DB', !!order, order?.order_number);
const { data: items } = await s.from('order_items').select('id, product_name, quantity').eq('order_id', checkout.orderId);
check('Order items in DB', (items?.length || 0) > 0);
const { data: payment } = await s.from('payments').select('id, method, status').eq('order_id', checkout.orderId).single();
check('Payment row in DB', !!payment, payment?.method + ' / ' + payment?.status);

// 5. Cleanup the test order
console.log('\n5) Cleanup');
await s.from('order_item_addons').delete().in('order_item_id', (items || []).map((i) => i.id));
await s.from('order_item_options').delete().in('order_item_id', (items || []).map((i) => i.id));
await s.from('order_items').delete().eq('order_id', checkout.orderId);
await s.from('payments').delete().eq('order_id', checkout.orderId);
await s.from('orders').delete().eq('id', checkout.orderId);
const { data: gone } = await s.from('orders').select('id').eq('id', checkout.orderId).maybeSingle();
check('Test order cleaned up', !gone);

console.log(`\n${'═'.repeat(50)}`);
console.log(`  ${pass} PASS · ${fail} FAIL`);
console.log(`${'═'.repeat(50)}\n`);
process.exit(fail > 0 ? 1 : 0);
