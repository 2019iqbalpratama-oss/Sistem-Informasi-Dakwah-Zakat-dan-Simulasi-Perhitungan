import pool from '../config/database.js';

const PANDUAN_DOA_SELECT_COLUMNS = `
  id,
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
  created_at,
  updated_at
`;

const JENIS_ORDER_SQL = `
  CASE jenis
    WHEN 'tata_cara' THEN 1
    WHEN 'niat' THEN 2
    WHEN 'doa' THEN 3
    ELSE 4
  END,
  urutan ASC,
  id ASC
`;

function formatPanduanDoaRow(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    slug: row.slug,
    jenis: row.jenis,
    sub_jenis: row.sub_jenis || null,
    ...(row.jenis === 'doa' ? { peruntukan: row.sub_jenis || null } : {}),
    urutan: row.urutan,
    judul: row.judul,
    ringkasan: row.ringkasan || row.deskripsi || '',
    deskripsi: row.deskripsi || row.ringkasan || '',
    arab: row.teks_arab || '',
    teks_arab: row.teks_arab || '',
    latin: row.latin || '',
    terjemahan: row.terjemahan || '',
    catatan_adab: row.catatan_adab || '',
    langkah: Array.isArray(row.langkah) ? row.langkah : [],
    audio_url: row.audio_url ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const PanduanDoaModel = {
  async findAll({ jenis } = {}) {
    const cleanJenis =
      typeof jenis === 'string' && jenis.trim().length > 0
        ? jenis.trim().toLowerCase()
        : null;

    if (cleanJenis) {
      return this.findByJenis(cleanJenis);
    }

    const { rows } = await pool.query(
      `SELECT ${PANDUAN_DOA_SELECT_COLUMNS}
       FROM panduan_doa
       ORDER BY ${JENIS_ORDER_SQL}`
    );
    return rows.map(formatPanduanDoaRow);
  },

  async findByJenis(jenis) {
    const cleanJenis = typeof jenis === 'string' ? jenis.trim().toLowerCase() : '';
    if (!cleanJenis) {
      return [];
    }

    const { rows } = await pool.query(
      `SELECT ${PANDUAN_DOA_SELECT_COLUMNS}
       FROM panduan_doa
       WHERE jenis = $1
       ORDER BY urutan ASC, id ASC`,
      [cleanJenis]
    );
    return rows.map(formatPanduanDoaRow);
  },

  async findById(id) {
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return null;
    }

    const { rows } = await pool.query(
      `SELECT ${PANDUAN_DOA_SELECT_COLUMNS}
       FROM panduan_doa
       WHERE id = $1
       LIMIT 1`,
      [numericId]
    );
    return formatPanduanDoaRow(rows[0] || null);
  },
};

export default PanduanDoaModel;
