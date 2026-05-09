import { createClient } from '@supabase/supabase-js';

const KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRxY2RvY2F3aXpnbGx3cGt5Y2ZlIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MzAzMDk2MSwiZXhwIjoyMDg4NjA2OTYxfQ.JSKrycdalLxFXmpoLZWjkUQrbZu8X6xDxs7GrjiiJTY';
const supabase = createClient('https://tqcdocawizgllwpkycfe.supabase.co', KEY);

// Step 1: Create store via REST API insert
// First check if categories table works with a direct insert
const { data: testCat, error: catErr } = await supabase
  .from('categories')
  .insert({ store_id: '00000000-0000-0000-0000-000000000000', name: '_test_', slug: '_test_' })
  .select('id');

console.log('Test category insert:', catErr ? catErr.message : 'OK');

// Can we create stores? Let's see what columns actually exist on the stores table
// by trying various column combos
const tries = [
  { name: 'Test Store', slug: 'test-store-1' },
  { name: 'Test Store', slug: 'test-store-2', address_line1: '1 High St' },
];

for (const payload of tries) {
  const { error } = await supabase.from('stores').insert(payload);
  console.log(`Stores insert ${JSON.stringify(payload)}:`, error ? error.message : 'OK');
  if (!error) {
    // Clean up
    await supabase.from('stores').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    break;
  }
}

