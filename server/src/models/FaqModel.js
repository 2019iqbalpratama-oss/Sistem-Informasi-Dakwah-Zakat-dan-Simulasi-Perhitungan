import pool from '../config/database.js';
import { rujukanFiqhData } from '../data/seedData.js';

const FAQ_SELECT_COLUMNS = `
  id,
  slug,
  kategori,
  kategori_slug,
  urutan,
  pertanyaan,
  jawaban,
  rujukan_dalil,
  rujukan,
  created_at,
  updated_at
`;

function formatFaqRow(row) {
  if (!row) {
    return null;
  }

  const rujukanValue = row.rujukan_dalil || row.rujukan || '';

  return {
    id: row.id,
    slug: row.slug,
    kategori: row.kategori,
    kategori_slug: row.kategori_slug,
    urutan: row.urutan,
    pertanyaan: row.pertanyaan,
    jawaban: row.jawaban,
    rujukan_dalil: rujukanValue,
    rujukan: rujukanValue,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function formatRujukanRow(row) {
  return {
    id: row.id,
    kode: row.kode,
    judul: row.judul,
    sumber: row.sumber,
    kategori: row.kategori || '',
    penulis: row.penulis || row.sumber || '',
    tahun: row.tahun || '',
    deskripsi: row.deskripsi || '',
    urutan: row.urutan ?? 0,
  };
}

export const FaqModel = {
  async findAll({ kategori, page, limit } = {}) {
    const cleanKategori =
      typeof kategori === 'string' && kategori.trim().length > 0
        ? kategori.trim()
        : null;

    const params = [];
    let whereSql = '';

    if (cleanKategori) {
      params.push(cleanKategori);
      whereSql = `WHERE LOWER(kategori) = LOWER($1) OR LOWER(COALESCE(kategori_slug, '')) = LOWER($1)`;
    }

    const { rows: countRows } = await pool.query(
      `SELECT COUNT(*)::int AS total FROM faq_zakat ${whereSql}`,
      params
    );
    const total = countRows[0]?.total ?? 0;

    let paginationSql = '';
    const queryParams = [...params];
    const hasPagination = Number.isInteger(page) && Number.isInteger(limit) && page > 0 && limit > 0;

    if (hasPagination) {
      const offset = (page - 1) * limit;
      queryParams.push(limit, offset);
      paginationSql = `LIMIT $${queryParams.length - 1} OFFSET $${queryParams.length}`;
    }

    const { rows } = await pool.query(
      `SELECT ${FAQ_SELECT_COLUMNS}
       FROM faq_zakat
       ${whereSql}
       ORDER BY urutan ASC, id ASC
       ${paginationSql}`,
      queryParams
    );

    return {
      total,
      items: rows.map(formatFaqRow),
    };
  },

  async search(queryText, kategori = null) {
    const cleanQuery = typeof queryText === 'string' ? queryText.trim() : '';
    if (!cleanQuery) {
      return [];
    }

    const likePattern = `%${cleanQuery}%`;
    const cleanKategori =
      typeof kategori === 'string' && kategori.trim().length > 0
        ? kategori.trim()
        : null;

    const params = [cleanQuery, likePattern];
    let kategoriClause = '';

    if (cleanKategori) {
      params.push(cleanKategori);
      kategoriClause = `AND (LOWER(kategori) = LOWER($3) OR LOWER(COALESCE(kategori_slug, '')) = LOWER($3))`;
    }

    const { rows } = await pool.query(
      `SELECT
         ${FAQ_SELECT_COLUMNS},
         ts_rank(
           to_tsvector(
             'simple',
             COALESCE(pertanyaan, '') || ' ' || COALESCE(jawaban, '') || ' ' || COALESCE(rujukan_dalil, '')
           ),
           plainto_tsquery('simple', $1)
         ) AS relevance_rank
       FROM faq_zakat
       WHERE (
         to_tsvector(
           'simple',
           COALESCE(pertanyaan, '') || ' ' || COALESCE(jawaban, '') || ' ' || COALESCE(rujukan_dalil, '')
         ) @@ plainto_tsquery('simple', $1)
         OR pertanyaan ILIKE $2
         OR jawaban ILIKE $2
         OR COALESCE(rujukan_dalil, '') ILIKE $2
         OR kategori ILIKE $2
       )
       ${kategoriClause}
       ORDER BY relevance_rank DESC, urutan ASC, id ASC`,
      params
    );

    return rows.map(formatFaqRow);
  },

  async getCategories() {
    const { rows } = await pool.query(
      `SELECT
         kategori,
         COALESCE(
           NULLIF(kategori_slug, ''),
           LOWER(REGEXP_REPLACE(TRIM(kategori), '[^a-zA-Z0-9]+', '-', 'g'))
         ) AS slug,
         COUNT(*)::int AS jumlah
       FROM faq_zakat
       GROUP BY kategori, kategori_slug
       ORDER BY MIN(urutan) ASC, kategori ASC`
    );

    return rows.map((row) => ({
      slug: row.slug,
      nama: row.kategori,
      kategori: row.kategori,
      jumlah: row.jumlah,
    }));
  },

  async getRujukan() {
    const { rows } = await pool.query(
      `SELECT id, kode, judul, sumber, kategori, penulis, tahun, deskripsi, urutan
       FROM rujukan_syariah
       ORDER BY urutan ASC, id ASC`
    );

    if (rows.length > 0) {
      return rows.map(formatRujukanRow);
    }

    return rujukanFiqhData.map((item, idx) => ({
      id: idx + 1,
      ...item,
    }));
  },
};

export default FaqModel;
