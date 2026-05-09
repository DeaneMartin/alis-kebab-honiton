import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(__dirname, '..', '.env.local') });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

// The exact query the menu page uses
const { data, error } = await supabase
  .from('products')
  .select('*, category:categories(name, slug), variants:product_variants(*), options:product_options(*, choices:product_option_choices(*)), addons:product_addons(*)')
  .eq('is_active', true)
  .order('sort_order')
  .limit(5);

console.log('Error:', error?.message || 'none');
console.log('Products:', data?.length || 0);
if (data) {
  data.forEach(p => console.log(`  ${p.slug}: category=${JSON.stringify(p.category)}, variants=${p.variants?.length}, options=${p.options?.length}, addons=${p.addons?.length}`));
}
