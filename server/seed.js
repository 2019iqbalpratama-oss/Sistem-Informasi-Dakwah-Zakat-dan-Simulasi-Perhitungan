import './src/config/env.js';
import pool from './src/config/database.js';
import {
  edukasiZakatData,
  panduanDoaData,
  masterNisabData,
  faqZakatData,
  rujukanFiqhData,
  demoUserData,
} from './src/data/seedData.js';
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

    for (const item of panduanDoaData) {
      await client.query(
        `INSERT INTO panduan_doa (
          slug,
          jenis,
          sub_jenis,
          urutan,
          judul,
          ringkasan,
          deskripsi,
          teks_arab,
          latin,
          terjemahan,
          catatan_adab,
          langkah,
          audio_url,
          updated_at
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12::jsonb, $13, NOW())
        ON CONFLICT (slug) DO UPDATE SET
          jenis = EXCLUDED.jenis,
          sub_jenis = EXCLUDED.sub_jenis,
          urutan = EXCLUDED.urutan,
          judul = EXCLUDED.judul,
          ringkasan = EXCLUDED.ringkasan,
          deskripsi = EXCLUDED.deskripsi,
          teks_arab = EXCLUDED.teks_arab,
          latin = EXCLUDED.latin,
          terjemahan = EXCLUDED.terjemahan,
          catatan_adab = EXCLUDED.catatan_adab,
          langkah = EXCLUDED.langkah,
          audio_url = EXCLUDED.audio_url,
          updated_at = NOW()`,
        [
          item.slug,
          item.jenis,
          item.sub_jenis,
          item.urutan,
          item.judul,
          item.ringkasan,
          item.deskripsi,
          item.teks_arab,
          item.latin,
          item.terjemahan,
          item.catatan_adab,
          JSON.stringify(item.langkah || []),
          item.audio_url,
        ]
      );
    }

    for (const item of masterNisabData) {
      await client.query(
        `INSERT INTO master_nisab (
          kode,
          nama,
          nilai,
          satuan,
          sumber_acuan,
          keterangan,
          updated_at
        )
        VALUES ($1, $2, $3, $4, $5, $6, NOW())
        ON CONFLICT (kode) DO UPDATE SET
          nama = EXCLUDED.nama,
          nilai = EXCLUDED.nilai,
          satuan = EXCLUDED.satuan,
          sumber_acuan = EXCLUDED.sumber_acuan,
          keterangan = EXCLUDED.keterangan,
          updated_at = NOW()`,
        [
          item.kode,
          item.nama,
          item.nilai,
          item.satuan,
          item.sumber_acuan,
          item.keterangan,
        ]
      );
    }

    for (const item of faqZakatData) {
      await client.query(
        `INSERT INTO faq_zakat (
          slug,
          kategori,
          kategori_slug,
          urutan,
          pertanyaan,
          jawaban,
          rujukan_dalil,
          rujukan,
          updated_at
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
        ON CONFLICT (slug) DO UPDATE SET
          kategori = EXCLUDED.kategori,
          kategori_slug = EXCLUDED.kategori_slug,
          urutan = EXCLUDED.urutan,
          pertanyaan = EXCLUDED.pertanyaan,
          jawaban = EXCLUDED.jawaban,
          rujukan_dalil = EXCLUDED.rujukan_dalil,
          rujukan = EXCLUDED.rujukan,
          updated_at = NOW()`,
        [
          item.slug,
          item.kategori,
          item.kategori_slug,
          item.urutan,
          item.pertanyaan,
          item.jawaban,
          item.rujukan_dalil,
          item.rujukan_dalil,
        ]
      );
    }

    for (const item of rujukanFiqhData) {
      await client.query(
        `INSERT INTO rujukan_syariah (
          kode,
          judul,
          sumber,
          kategori,
          penulis,
          tahun,
          deskripsi,
          urutan
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        ON CONFLICT (kode) DO UPDATE SET
          judul = EXCLUDED.judul,
          sumber = EXCLUDED.sumber,
          kategori = EXCLUDED.kategori,
          penulis = EXCLUDED.penulis,
          tahun = EXCLUDED.tahun,
          deskripsi = EXCLUDED.deskripsi,
          urutan = EXCLUDED.urutan`,
        [
          item.kode,
          item.judul,
          item.sumber,
          item.kategori,
          item.penulis,
          item.tahun,
          item.deskripsi,
          item.urutan,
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
    const { rows: panduanCount } = await client.query(
      `SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE jenis = 'tata_cara')::int AS tata_cara,
        COUNT(*) FILTER (WHERE jenis = 'niat')::int AS niat,
        COUNT(*) FILTER (WHERE jenis = 'doa')::int AS doa,
        COUNT(*) FILTER (WHERE audio_url IS NOT NULL)::int AS audio_total
       FROM panduan_doa`
    );

    const { rows: nisabCount } = await client.query(
      'SELECT COUNT(*)::int AS total FROM master_nisab'
    );
    const { rows: faqCount } = await client.query(
      'SELECT COUNT(*)::int AS total FROM faq_zakat'
    );
    const { rows: rujukanCount } = await client.query(
      'SELECT COUNT(*)::int AS total FROM rujukan_syariah'
    );

    console.log(
      `[Seed] Berhasil menyemai ${edukasiCount[0].total} baris edukasi_zakat ` +
        `(${edukasiCount[0].total - mustahikCount[0].total} ensiklopedia + ${mustahikCount[0].total} mustahik), ` +
        `${panduanCount[0].total} baris panduan_doa ` +
        `(${panduanCount[0].tata_cara} tata_cara + ${panduanCount[0].niat} niat + ${panduanCount[0].doa} doa, ` +
        `${panduanCount[0].audio_total} audio_url), ` +
        `${nisabCount[0].total} baris master_nisab, ` +
        `${faqCount[0].total} baris faq_zakat, ` +
        `${rujukanCount[0].total} baris rujukan_syariah, ` +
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
