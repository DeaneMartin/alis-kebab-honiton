import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(__dirname, '..', '.env.local') });

const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

const tables = ['stores', 'discounts', 'payments', 'order_items', 'order_item_options', 'order_item_addons', 'marketing_consent', 'addresses', 'admin_users'];
for (const t of tables) {
  const { error, count } = await s.from(t).select('*', { count: 'exact', head: true });
  console.log(t.padEnd(22) + ': ' + (error ? 'MISSING (' + error.message + ')' : `EXISTS (rows=${count})`));
}
