import { createClient } from '@supabase/supabase-js';

const KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRxY2RvY2F3aXpnbGx3cGt5Y2ZlIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MzAzMDk2MSwiZXhwIjoyMDg4NjA2OTYxfQ.JSKrycdalLxFXmpoLZWjkUQrbZu8X6xDxs7GrjiiJTY';
const supabase = createClient('https://tqcdocawizgllwpkycfe.supabase.co', KEY);

// First, check what the actual stores table schema is by doing a minimal insert
// Try the most basic insert possible
const { data: store1, error: err1 } = await supabase
  .from('stores')
  .insert({ name: "AKH", slug: 'test-akh', postcode: 'EX14 1HR', phone: '000', town: 'Test' })
  .select('*')
  .single();

if (err1) {
  console.error('Basic insert error:', err1.message);
} else {
  console.log('✅ Basic store created:', JSON.stringify(store1));
  // Clean up
  await supabase.from('stores').delete().eq('id', store1.id);
}

