import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://tqcdocawizgllwpkycfe.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRxY2RvY2F3aXpnbGx3cGt5Y2ZlIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MzAzMDk2MSwiZXhwIjoyMDg4NjA2OTYxfQ.JSKrycdalLxFXmpoLZWjkUQrbZu8X6xDxs7GrjiiJTY'
);

// Try an insert with just the required columns
const { data: store, error } = await supabase
  .from('stores')
  .insert({
    name: "Ali's Kebab House",
    slug: 'alis-kebab-house',
    address_line1: '135A High Street',
    town: 'Honiton',
    postcode: 'EX14 1HR',
    phone: '0140443518',
  })
  .select('*, created_at')
  .single();

if (error) {
  console.error('Error:', error.message, error.code, error.details);
} else {
  console.log('✅ Store:', JSON.stringify(store, null, 2));
}

