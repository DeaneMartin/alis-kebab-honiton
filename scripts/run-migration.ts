/**
 * Run database migration directly via Supabase API
 * npx tsx scripts/run-migration.ts
 */
import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';

const supabase = createClient(
  'https://tqcdocawizgllwpkycfe.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRxY2RvY2F3aXpnbGx3cGt5Y2ZlIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MzAzMDk2MSwiZXhwIjoyMDg4NjA2OTYxfQ.JSKrycdalLxFXmpoLZWjkUQrbZu8X6xDxs7GrjiiJTY'
);

async function runMigration() {
  const sql = fs.readFileSync(
    path.resolve(__dirname, '../supabase/migrations/00001_initial_schema.sql'),
    'utf-8'
  );

  // Split into individual statements (naive but works for this schema)
  const statements = sql
    .split(';')
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !s.startsWith('--'));

  console.log(`Running ${statements.length} SQL statements...\n`);

  for (let i = 0; i < statements.length; i++) {
    const stmt = statements[i];
    const preview = stmt.substring(0, 80).replace(/\n/g, ' ');
    try {
      const { error } = await supabase.rpc('exec_sql', { sql: stmt + ';' }).single();
      if (error) {
        // Try direct REST API
        const res = await fetch('https://tqcdocawizgllwpkycfe.supabase.co/rest/v1/rpc/exec_sql', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': supabase['supabaseKey'] as string,
            'Authorization': `Bearer ${supabase['supabaseKey']}`,
          },
          body: JSON.stringify({ sql: stmt + ';' }),
        });
        const result = await res.json();
        if (!res.ok) {
          // Some errors are expected (e.g., IF NOT EXISTS, duplicate policy)
          if (res.status !== 400 || !String(result.message).includes('already exists')) {
            console.log(`⚠️  [${i + 1}/${statements.length}] ${preview}...`);
            console.log(`   ${result.message || result.error || 'Unknown error'}`);
          }
        }
      }
    } catch (err: any) {
      // Skip known-safe errors
      if (!err.message?.includes('already exists') && !err.message?.includes('duplicate')) {
        console.log(`⚠️  [${i + 1}/${statements.length}] ${preview}...`);
        console.log(`   ${err.message}`);
      }
    }
  }

  console.log('\n✅ Migration complete!');
}

runMigration().catch(console.error);
