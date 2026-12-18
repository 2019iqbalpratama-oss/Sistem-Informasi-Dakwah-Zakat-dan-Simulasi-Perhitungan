import './src/config/env.js';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pool from './src/config/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const migrationsDir = path.join(__dirname, 'migrations');

async function ensureMigrationsTable(client) {
  await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      filename VARCHAR(255) PRIMARY KEY,
      executed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
}

async function runMigrations() {
  const client = await pool.connect();

  try {
    await ensureMigrationsTable(client);

    const files = (await fs.readdir(migrationsDir))
      .filter((file) => file.endsWith('.sql'))
      .sort((a, b) => a.localeCompare(b));

    if (files.length === 0) {
      console.log('[Migrate] Tidak ada file migrasi SQL ditemukan.');
      return;
    }

    const { rows: appliedRows } = await client.query(
      'SELECT filename FROM schema_migrations'
    );
    const appliedSet = new Set(appliedRows.map((row) => row.filename));

    let executedCount = 0;

    for (const file of files) {
      if (appliedSet.has(file)) {
        console.log(`[Migrate] Dilewati (sudah diterapkan): ${file}`);
        continue;
      }

      const filePath = path.join(migrationsDir, file);
      const sql = await fs.readFile(filePath, 'utf8');

      console.log(`[Migrate] Menjalankan migrasi: ${file}...`);
      await client.query('BEGIN');
      try {
        await client.query(sql);
        await client.query(
          'INSERT INTO schema_migrations (filename) VALUES ($1)',
          [file]
        );
        await client.query('COMMIT');
        executedCount += 1;
        console.log(`[Migrate] Berhasil: ${file}`);
      } catch (err) {
        await client.query('ROLLBACK');
        throw new Error(`Gagal menerapkan migrasi ${file}: ${err.message}`);
      }
    }

    console.log(
      `[Migrate] Selesai. ${executedCount} migrasi baru diterapkan (total file: ${files.length}).`
    );
  } finally {
    client.release();
    await pool.end();
  }
}

runMigrations().catch((err) => {
  console.error('[Migrate Error]', err.message);
  process.exit(1);
});
