// Direct SQL execution via pg connection to Supabase
import pg from 'pg';
import { config } from 'dotenv';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { readFileSync } from 'fs';

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(__dirname, '..', '.env.local') });

// Use Supabase's session pooler - service_role key works as password
const connectionString = `postgresql://postgres.tqcdocawizgllwpkycfe:${encodeURIComponent(process.env.SUPABASE_SERVICE_ROLE_KEY)}@aws-0-eu-west-2.pooler.supabase.com:6543/postgres`;

const pool = new pg.Pool({ connectionString, ssl: { rejectUnauthorized: false } });

try {
  const sql = readFileSync(resolve(__dirname, '..', 'docs', 'FIX-STORES.sql'), 'utf8');
  await pool.query(sql);
  console.log('✅ Tables created successfully');
} catch (err) {
  if (err.message?.includes('already exists')) {
    console.log('✅ Tables already exist');
  } else {
    console.error('❌', err.message);
  }
}

await pool.end();
