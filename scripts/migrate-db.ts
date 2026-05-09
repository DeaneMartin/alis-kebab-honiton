import { Pool } from 'pg';
import * as fs from 'fs';

const SERVICE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRxY2RvY2F3aXpnbGx3cGt5Y2ZlIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MzAzMDk2MSwiZXhwIjoyMDg4NjA2OTYxfQ.JSKrycdalLxFXmpoLZWjkUQrbZu8X6xDxs7GrjiiJTY";

// Try multiple connection approaches
const configs = [
  { host: 'db.tqcdocawizgllwpkycfe.supabase.co', port: 5432, user: 'postgres', desc: 'direct' },
  { host: 'db.tqcdocawizgllwpkycfe.supabase.co', port: 6543, user: 'postgres', desc: 'direct pgBouncer' },
  { host: 'aws-1-us-east-1.pooler.supabase.com', port: 6543, user: 'postgres.tqcdocawizgllwpkycfe', desc: 'pooler session' },
];

async function tryConnect(config: any) {
  const pool = new Pool({
    host: config.host,
    port: config.port,
    database: 'postgres',
    user: config.user,
    password: SERVICE_KEY,
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 5000,
  });
  try {
    const client = await pool.connect();
    const res = await client.query('SELECT 1 as ok');
    console.log(`✅ ${config.desc}: connected!`, res.rows[0]);
    client.release();
    return true;
  } catch (err: any) {
    console.log(`❌ ${config.desc}: ${err.message?.split('\n')[0]}`);
    return false;
  } finally {
    await pool.end();
  }
}

async function main() {
  for (const config of configs) {
    await tryConnect(config);
  }
}

main();
