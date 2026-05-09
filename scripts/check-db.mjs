import { createClient } from '@supabase/supabase-js';

const KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRxY2RvY2F3aXpnbGx3cGt5Y2ZlIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MzAzMDk2MSwiZXhwIjoyMDg4NjA2OTYxfQ.JSKrycdalLxFXmpoLZWjkUQrbZu8X6xDxs7GrjiiJTY';
const supabase = createClient('https://tqcdocawizgllwpkycfe.supabase.co', KEY);

// Check stores and categories
const { data: store, error: sErr } = await supabase.from('stores').select('*').limit(1).single();
const { data: cats, error: cErr } = await supabase.from('categories').select('count', { count: 'exact', head: true });
const { data: prods, error: pErr } = await supabase.from('products').select('count', { count: 'exact', head: true });

console.log('Store:', sErr ? '❌ ' + sErr.message : '✅ ' + JSON.stringify({ name: store?.name, slug: store?.slug, address_line1: store?.address_line1 }));
console.log('Categories:', cErr ? '❌ ' + cErr.message : '✅ count=' + cats);
console.log('Products:', pErr ? '❌ ' + pErr.message : '✅ count=' + prods);
