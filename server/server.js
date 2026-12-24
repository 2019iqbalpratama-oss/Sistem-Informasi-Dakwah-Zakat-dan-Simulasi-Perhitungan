import './src/config/env.js';
import app from './index.js';
import { env } from './src/config/env.js';
import pool, { warmUpDatabase as pingDatabase } from './src/config/database.js';
import NisabModel from './src/models/NisabModel.js';
import { assertProductionJwtSecret } from './src/utils/auth.js';

export async function warmUpDatabase() {
  const durationMs = await pingDatabase();
  const acuan = await NisabModel.getAcuanHarga({ bypassCache: true });
  return { durationMs, acuan };
}

async function startServer() {
  try {
    assertProductionJwtSecret();
    const { durationMs, acuan } = await warmUpDatabase();
    console.log(
      `[Database] Pool PostgreSQL siap (warm-up SELECT 1 dalam ${durationMs} ms) ` +
        `| Acuan nisab: Emas Rp${acuan.hargaEmasPerGram.toLocaleString('id-ID')}/gr, ` +
        `Beras Rp${acuan.hargaBerasPerKg.toLocaleString('id-ID')}/kg.`
    );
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
