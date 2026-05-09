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

const { data: store } = await supabase.from('stores').select('id').limit(1).single();

const { error } = await supabase.from('stores').update({
  logo_url: 'https://assets.foodhub.com/static/f28247c0e05e711ad5b89bebb8c01885/img/1750974193php5jqc6Y.jpg',
  banner_url: 'https://assets.foodhub.com/static/f28247c0e05e711ad5b89bebb8c01885/img/1750963459phpEwnI8q.jpg',
}).eq('id', store.id);

console.log(error ? `❌ ${error.message}` : '✅ Logo and banner updated');
console.log('Logo: https://assets.foodhub.com/static/.../1750974193php5jqc6Y.jpg');
console.log('Banner: https://assets.foodhub.com/static/.../1750963459phpEwnI8q.jpg');
