#!/usr/bin/env node
/**
 * Best-effort DB bootstrap — tries to insert the missing rows via PostgREST
 * (service role). If the `stores` table genuinely doesn't exist in Postgres,
 * it'll print a clear error and tell you to paste docs/DB-FIX-AND-SEED.sql
 * into the Supabase SQL editor.
 */
import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(__dirname, '..', '.env.local') });

const s = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

console.log('Bootstrap start →', process.env.NEXT_PUBLIC_SUPABASE_URL);

// 1. Check if the stores table is reachable. Refresh the PostgREST schema
// cache by calling .select('id') (which forces a real query, not just a head).
const probe = await s.from('stores').select('id').limit(1);
if (probe.error) {
  console.error('\n❌ `stores` table missing in Postgres:', probe.error.message);
  console.error('\nPaste the entire contents of docs/DB-FIX-AND-SEED.sql into:');
  console.error('  https://supabase.com/dashboard/project/tqcdocawizgllwpkycfe/sql/new');
  console.error('Then re-run this script.');
  process.exit(2);
}

let storeId;
if (probe.data?.[0]?.id) {
  storeId = probe.data[0].id;
  console.log('✓ stores row already present — id', storeId);
} else {
  const { data, error } = await s
    .from('stores')
    .insert({
      name: "Ali's Kebab House",
      slug: 'alis-kebab-house',
      address_line1: '135A High Street',
      town: 'Honiton',
      county: 'Devon',
      postcode: 'EX14 1HR',
      phone: '0140443518',
      latitude: 50.7994494,
      longitude: -3.1905310,
      cuisines: ['Kebab', 'Pizza', 'Burgers'],
      food_hygiene_rating: 5,
    })
    .select('id')
    .single();
  if (error) {
    console.error('❌ Could not insert store row:', error.message);
    process.exit(3);
  }
  storeId = data.id;
  console.log('✓ inserted store →', storeId);
}

// 2. Default opening hours (idempotent — UNIQUE on store/day/type catches dupes)
const HOURS = [
  [1, 'collection', '15:45', '23:00'], [1, 'delivery', '15:30', '23:00'],
  [2, 'collection', '15:30', '23:00'], [2, 'delivery', '15:30', '23:00'],
  [3, 'collection', '15:30', '23:00'], [3, 'delivery', '15:30', '23:00'],
  [4, 'collection', '15:30', '23:00'], [4, 'delivery', '15:30', '23:00'],
  [5, 'collection', '15:30', '01:00'], [5, 'delivery', '15:30', '01:00'],
  [6, 'collection', '15:30', '01:00'], [6, 'delivery', '15:30', '01:00'],
  [0, 'collection', '15:30', '23:00'], [0, 'delivery', '15:30', '23:00'],
];

for (const [day, type, open, close] of HOURS) {
  const { error } = await s.from('store_hours').upsert(
    { store_id: storeId, day_of_week: day, type, open_time: open, close_time: close, is_closed: false },
    { onConflict: 'store_id,day_of_week,type' }
  );
  if (error && !error.message.includes('duplicate')) {
    console.error(`  ✗ hours ${day}/${type}:`, error.message);
  }
}
console.log('✓ store_hours seeded');

// 3. Sample discount
const { error: discErr } = await s.from('discounts').upsert(
  {
    store_id: storeId,
    code: 'FIRSTORDER',
    description: '10% off your first order',
    discount_type: 'percentage',
    value: 10.00,
    min_order_value: 5.00,
    is_active: true,
  },
  { onConflict: 'code' }
);
if (discErr && !discErr.message.includes('duplicate')) {
  console.warn('  ⚠ discount upsert:', discErr.message);
} else {
  console.log('✓ FIRSTORDER discount in place');
}

// 4. Make sure admin_users table exists (do not fail if it doesn't — bootstrap helper handles that)
const { error: auErr } = await s.from('admin_users').select('id').limit(1);
if (auErr) {
  console.warn('  ⚠ admin_users table missing:', auErr.message);
  console.warn('    → Sign-in bootstrap will not work until you paste DB-FIX-AND-SEED.sql.');
} else {
  console.log('✓ admin_users table reachable');
}

console.log('\n✅ DB bootstrap complete. Now run: npm run seed');
