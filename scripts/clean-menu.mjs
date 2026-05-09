#!/usr/bin/env node
/**
 * Wipe categories + products + variants + options + addons for the store.
 * Use before a clean re-seed if duplicates have accumulated.
 */
import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(__dirname, '..', '.env.local') });

const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

const { data: store } = await s.from('stores').select('id').limit(1).single();
if (!store) { console.error('No store row'); process.exit(1); }

console.log('Wiping menu data for store', store.id);

// Order matters: children first, then parents
const tables = [
  'product_option_choices',
  'product_options',
  'product_addons',
  'product_variants',
];
for (const t of tables) {
  const { error } = await s.from(t).delete().neq('id', '00000000-0000-0000-0000-000000000000');
  if (error) console.warn(`  ⚠ ${t}: ${error.message}`);
  else console.log(`  ✓ wiped ${t}`);
}

const { error: pErr } = await s.from('products').delete().eq('store_id', store.id);
if (pErr) console.warn('  ⚠ products:', pErr.message);
else console.log('  ✓ wiped products');

const { error: cErr } = await s.from('categories').delete().eq('store_id', store.id);
if (cErr) console.warn('  ⚠ categories:', cErr.message);
else console.log('  ✓ wiped categories');

console.log('\n✅ Menu wipe complete. Now run: npm run seed');
