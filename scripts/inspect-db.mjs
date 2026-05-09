import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(__dirname, '..', '.env.local') });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Check categories and products
const { data: cats } = await supabase.from('categories').select('*').limit(5);
console.log('Categories:', cats?.length || 0);

const { data: prods } = await supabase.from('products').select('id, name, base_price').limit(5);
console.log('Products:', prods?.length || 0);
if (prods?.length) {
  prods.forEach(p => console.log(`  - ${p.name}: £${p.base_price}`));
}

// Check store_hours
const { data: hours } = await supabase.from('store_hours').select('*').limit(3);
console.log('Store hours:', hours?.length || 0);

// Try creating stores table via raw SQL if possible
// Check if we have any data at all
const { data: customers } = await supabase.from('customers').select('count');
console.log('Customers:', customers);
