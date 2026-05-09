import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(__dirname, '..', '.env.local') });

const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

const { data: stores, error: sErr } = await s.from('stores').select('*');
console.log('stores:', sErr ? sErr.message : `${stores?.length} rows`);
if (stores?.length) console.log('  →', stores[0].name, '|', stores[0].address_line1, '|', stores[0].postcode);

const { data: cats } = await s.from('categories').select('id, name').limit(20);
console.log('categories:', cats?.length, '→', cats?.map(c => c.name).join(', '));

const { data: prods } = await s.from('products').select('id, name, base_price').limit(5);
console.log('products (first 5):', prods?.map(p => `${p.name} £${p.base_price}`).join(' | '));

const { data: hours } = await s.from('store_hours').select('*');
console.log('store_hours:', hours?.length);

const { data: discs } = await s.from('discounts').select('*');
console.log('discounts:', discs?.length, discs);
