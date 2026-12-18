import './src/config/env.js';
import pool from './src/config/database.js';
import { edukasiZakatData, demoUserData } from './src/data/seedData.js';
import { hashPassword } from './src/utils/auth.js';

async function seedDatabase() {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    for (const item of edukasiZakatData) {
      await client.query(
        `INSERT INTO edukasi_zakat (
          slug,
          judul,
          kategori,
          urutan,
          ringkasan,
          deskripsi,
          konten,
          isi_dalil_arab,
          dalil_latin,
          terjemahan,
          sumber_rujukan,
          rujukan,
          updated_at
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, NOW())
        ON CONFLICT (slug) DO UPDATE SET
          judul = EXCLUDED.judul,
          kategori = EXCLUDED.kategori,
          urutan = EXCLUDED.urutan,
          ringkasan = EXCLUDED.ringkasan,
          deskripsi = EXCLUDED.deskripsi,
          konten = EXCLUDED.konten,
          isi_dalil_arab = EXCLUDED.isi_dalil_arab,
          dalil_latin = EXCLUDED.dalil_latin,
          terjemahan = EXCLUDED.terjemahan,
          sumber_rujukan = EXCLUDED.sumber_rujukan,
          rujukan = EXCLUDED.rujukan,
          updated_at = NOW()`,
        [
          item.slug,
          item.judul,
          item.kategori,
          item.urutan,
          item.ringkasan,
          item.deskripsi,
          item.konten,
          item.isi_dalil_arab,
          item.dalil_latin,
          item.terjemahan,
          item.sumber_rujukan,
          item.sumber_rujukan,
        ]
      );
    }

    const demoPasswordHash = await hashPassword(demoUserData.password);
    await client.query(
      `INSERT INTO users (nama, email, password_hash, role, updated_at)
       VALUES ($1, $2, $3, 'user', NOW())
       ON CONFLICT (email) DO UPDATE SET
         nama = EXCLUDED.nama,
         password_hash = EXCLUDED.password_hash,
         updated_at = NOW()`,
      [demoUserData.nama, demoUserData.email.toLowerCase(), demoPasswordHash]
    );

    await client.query('COMMIT');

    const { rows: edukasiCount } = await client.query(
      'SELECT COUNT(*)::int AS total FROM edukasi_zakat'
    );
    const { rows: mustahikCount } = await client.query(
      "SELECT COUNT(*)::int AS total FROM edukasi_zakat WHERE LOWER(kategori) = 'mustahik'"
    );

    console.log(
      `[Seed] Berhasil menyemai ${edukasiCount[0].total} baris edukasi_zakat ` +
        `(${edukasiCount[0].total - mustahikCount[0].total} ensiklopedia + ${mustahikCount[0].total} mustahik) ` +
        `dan 1 akun demo (${demoUserData.email}).`
    );
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

seedDatabase().catch((err) => {
  console.error('[Seed Error]', err.message);
  process.exit(1);
});
