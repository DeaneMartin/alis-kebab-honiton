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

const tables = ['stores', 'categories', 'products', 'product_variants', 'orders', 'customers', 'admin_users', 'store_hours'];
for (const t of tables) {
  const { error } = await supabase.from(t).select('id').limit(1);
  console.log(t + ': ' + (error ? 'NOT FOUND' : 'EXISTS ✅'));
}
