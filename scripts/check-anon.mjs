import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(__dirname, '..', '.env.local') });

// Use anon key (what the browser sees)
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

console.log('=== Categories ===');
const { data: cats, error: cErr } = await supabase.from('categories').select('id, slug, name').eq('is_active', true).order('sort_order');
console.log(cErr ? `Error: ${cErr.message}` : `${cats.length} categories found`);
if (cats) cats.slice(0,3).forEach(c => console.log(`  ${c.slug}: ${c.name}`));

console.log('\n=== Products with category join ===');
const { data: prods, error: pErr } = await supabase
  .from('products')
  .select('id, name, slug, category:categories(slug, name)')
  .eq('is_active', true)
  .order('sort_order')
  .limit(5);

console.log(pErr ? `Error: ${pErr.message} (${pErr.code})` : `${prods?.length || 0} products`);
if (prods) prods.forEach(p => console.log(`  ${p.slug}: ${p.name} | category: ${JSON.stringify(p.category)}`));

console.log('\n=== Simple product query (no join) ===');
const { data: simple, error: sErr } = await supabase.from('products').select('id, name, slug, category_id').limit(5);
console.log(sErr ? `Error: ${sErr.message}` : JSON.stringify(simple?.map(p => ({ id: p.id.slice(0,8), name: p.name, cat_id: p.category_id }))));
