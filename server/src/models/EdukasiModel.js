import pool from '../config/database.js';

const EDUKASI_SELECT_COLUMNS = `
  id,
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
  created_at,
  updated_at
`;

function formatEdukasiRow(row) {
  if (!row) {
    return null;
  }

  const isMustahik = row.kategori?.toLowerCase() === 'mustahik';

  return {
    id: row.id,
    slug: row.slug,
    judul: row.judul,
    ...(isMustahik ? { nama: row.judul, arab: row.isi_dalil_arab } : {}),
    kategori: row.kategori,
    urutan: row.urutan,
    ringkasan: row.ringkasan || row.deskripsi,
    deskripsi: row.deskripsi || row.ringkasan,
    konten: row.konten || row.deskripsi,
    isi_dalil_arab: row.isi_dalil_arab,
    dalil_latin: row.dalil_latin,
    terjemahan: row.terjemahan,
    sumber_rujukan: row.sumber_rujukan || row.rujukan || '',
    rujukan: row.rujukan || row.sumber_rujukan || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const EdukasiModel = {
  async findAll({ kategori } = {}) {
    const cleanKategori =
      typeof kategori === 'string' && kategori.trim().length > 0
        ? kategori.trim()
        : null;

    if (cleanKategori) {
      const { rows } = await pool.query(
        `SELECT ${EDUKASI_SELECT_COLUMNS}
         FROM edukasi_zakat
         WHERE LOWER(kategori) = LOWER($1)
         ORDER BY urutan ASC, id ASC`,
        [cleanKategori]
      );
      return rows.map(formatEdukasiRow);
    }

    const { rows } = await pool.query(
      `SELECT ${EDUKASI_SELECT_COLUMNS}
       FROM edukasi_zakat
       WHERE LOWER(kategori) <> 'mustahik'
       ORDER BY urutan ASC, id ASC`
    );
    return rows.map(formatEdukasiRow);
  },

  async findBySlug(slug) {
    const cleanSlug = typeof slug === 'string' ? slug.trim() : '';
    if (!cleanSlug) {
      return null;
    }

    const { rows } = await pool.query(
      `SELECT ${EDUKASI_SELECT_COLUMNS}
       FROM edukasi_zakat
       WHERE slug = $1
       LIMIT 1`,
      [cleanSlug]
    );
    return formatEdukasiRow(rows[0] || null);
  },

  async findMustahikList() {
    const { rows } = await pool.query(
      `SELECT ${EDUKASI_SELECT_COLUMNS}
       FROM edukasi_zakat
       WHERE LOWER(kategori) = 'mustahik'
       ORDER BY urutan ASC, id ASC`
    );
    return rows.map(formatEdukasiRow);
  },
};

export default EdukasiModel;
