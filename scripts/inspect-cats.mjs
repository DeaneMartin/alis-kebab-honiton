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

const { data, error } = await supabase.from('categories').select('*').limit(1);
if (error) {
  console.log('Error:', error.message);
} else {
  console.log('Categories schema:', data && data.length > 0 ? Object.keys(data[0]) : 'empty');
}

// Try inserting without description
const { data: store } = await supabase.from('stores').select('id').limit(1).single();
const { data: inserted, error: insErr } = await supabase.from('categories').insert({
  store_id: store.id, name: 'Test', slug: 'test-cat', sort_order: 1
}).select('id, slug');

console.log('Insert result:', inserted, 'error:', insErr?.message || 'none');
