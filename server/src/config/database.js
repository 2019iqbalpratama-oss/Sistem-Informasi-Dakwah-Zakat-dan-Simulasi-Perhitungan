import './env.js';
import pg from 'pg';

const { Pool } = pg;

const useSsl = process.env.DATABASE_SSL === 'true';

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: useSsl ? { rejectUnauthorized: false } : false,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on('error', (err) => {
  console.error('[PostgreSQL Pool Error] Unexpected error on idle client:', err.message);
});

export async function query(text, params = []) {
  return pool.query(text, params);
}

export async function warmUpDatabase() {
  const start = Date.now();
  await pool.query('SELECT 1');
  const durationMs = Date.now() - start;
  return durationMs;
}

export default pool;
