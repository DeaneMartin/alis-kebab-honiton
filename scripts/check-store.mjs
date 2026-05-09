import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://tqcdocawizgllwpkycfe.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRxY2RvY2F3aXpnbGx3cGt5Y2ZlIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MzAzMDk2MSwiZXhwIjoyMDg4NjA2OTYxfQ.JSKrycdalLxFXmpoLZWjkUQrbZu8X6xDxs7GrjiiJTY'
);

const { data, error } = await supabase.from('stores').select('*');
console.log('Stores:', JSON.stringify(data, null, 2));
console.log('Error:', error);
