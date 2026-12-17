import './src/config/env.js';
import app from './index.js';
import { env } from './src/config/env.js';
import pool, { warmUpDatabase } from './src/config/database.js';

async function startServer() {
  try {
    const warmUpMs = await warmUpDatabase();
    console.log(`[Database] Pool PostgreSQL siap (warm-up SELECT 1 dalam ${warmUpMs} ms).`);
  } catch (err) {
    console.error('[Database] Gagal melakukan warm-up PostgreSQL:', err.message);
    process.exit(1);
  }

  const server = app.listen(env.port, () => {
    console.log(
      `[Server] Sakinah Zakat API berjalan di http://localhost:${env.port} (${env.nodeEnv})`
    );
  });

  const shutdown = (signal) => {
    console.log(`\n[Server] Menerima sinyal ${signal}, menutup layanan secara aman...`);
    server.close(async () => {
      try {
        await pool.end();
        console.log('[Database] Koneksi pool PostgreSQL ditutup.');
      } catch (err) {
        console.error('[Database] Gagal menutup pool:', err.message);
      } finally {
        process.exit(0);
      }
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer();
