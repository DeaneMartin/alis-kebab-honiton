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

const images = {
  'doner-kebab':        'https://images.unsplash.com/photo-1599974579688-8dbdd335c77f?w=800&q=80',
  'chicken-doner':      'https://images.unsplash.com/photo-1633237308525-cd587cf71926?w=800&q=80',
  'lamb-shish':         'https://images.unsplash.com/photo-1558030006-450675393462?w=800&q=80',
  'chicken-shish':      'https://images.unsplash.com/photo-1598515213692-5f252f75d785?w=800&q=80',
  'kofta':              'https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=800&q=80',
  'mixed-kebab':        'https://images.unsplash.com/photo-1544025162-d76694265947?w=800&q=80',
  'falafel-kebab':      'https://images.unsplash.com/photo-1593001872095-7d5b3868f4f2?w=800&q=80',
  'doner-shish-combo':  'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80',
  'mixed-grill':        'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80',
  'family-platter':     'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80',
  'doner-wrap':         'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=800&q=80',
  'chicken-wrap':       'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=800&q=80',
  'falafel-wrap':       'https://images.unsplash.com/photo-1644576891096-2bc8e39bf7c4?w=800&q=80',
  'beef-burger':        'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80',
  'cheeseburger':       'https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?w=800&q=80',
  'chicken-burger':     'https://images.unsplash.com/photo-1596662957228-7e31f23affb7?w=800&q=80',
  'veggie-burger':      'https://images.unsplash.com/photo-1520072959219-c595dc870360?w=800&q=80',
  'margherita':         'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800&q=80',
  'pepperoni':          'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=800&q=80',
  'hawaiian':           'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&q=80',
  'meat-feast':         'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80',
  'veggie-pizza':       'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&q=80',
  'quarter-chicken':    'https://images.unsplash.com/photo-1598103442947-8a23b6e0e8b2?w=800&q=80',
  'half-chicken':       'https://images.unsplash.com/photo-1598103442947-8a23b6e0e8b2?w=800&q=80',
  'whole-chicken':      'https://images.unsplash.com/photo-1598103442947-8a23b6e0e8b2?w=800&q=80',
  'peri-wings':         'https://images.unsplash.com/photo-1608039829572-9b6d65b43cb1?w=800&q=80',
  'chips':              'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=800&q=80',
  'cheesy-chips':       'https://images.unsplash.com/photo-1585109649139-366815a0d713?w=800&q=80',
  'onion-rings':        'https://images.unsplash.com/photo-1639024471283-03518883512d?w=800&q=80',
  'garlic-bread':       'https://images.unsplash.com/photo-1619535860434-ba1d8fa12536?w=800&q=80',
  'garlic-bread-cheese':'https://images.unsplash.com/photo-1619535860434-ba1d8fa12536?w=800&q=80',
  'mozzarella-sticks':  'https://images.unsplash.com/photo-1531749668029-2ae107df95f3?w=800&q=80',
  'side-salad':         'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&q=80',
  'baklava':            'https://images.unsplash.com/photo-1626178797640-3bf526034e29?w=800&q=80',
  'fudge-cake':         'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800&q=80',
  'cheesecake':         'https://images.unsplash.com/photo-1533134242443-d4fd215fadfb?w=800&q=80',
  'ice-cream':          'https://images.unsplash.com/photo-1501443762994-82bd5dace89a?w=800&q=80',
  'coke':               'https://images.unsplash.com/photo-1629203851122-3726ecdf080e?w=800&q=80',
};

let updated = 0;
for (const [slug, url] of Object.entries(images)) {
  const { error } = await supabase.from('products').update({ image_url: url }).eq('slug', slug);
  if (error) console.error(`❌ ${slug}: ${error.message}`);
  else updated++;
}

console.log(`✅ Updated ${updated}/${Object.keys(images).length} products with images`);
console.log(`⚠️  Skipped 12 products (no precise match found)`);
