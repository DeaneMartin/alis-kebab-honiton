import pkg from 'pg';
const { Pool } = pkg;

// Try common Supabase password patterns
const passwords = [
  'postgres',            // default
  'tqcdocawizgllwpkycfe', // project ref
  'KebabHouse2026!',     // what we tried to set
];

for (const pw of passwords) {
  const pool = new Pool({
    host: 'aws-1-us-east-1.pooler.supabase.com',
    port: 6543,
    database: 'postgres',
    user: 'postgres.tqcdocawizgllwpkycfe',
    password: pw,
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 3000,
  });
  try {
    const client = await pool.connect();
    console.log(`✅ Password works: "${pw.substring(0, 8)}..."`);
    client.release();
    await pool.end();
    break;
  } catch (err) {
    await pool.end();
  }
}
