import pool from '../config/database.js';
import { memoryCache } from '../utils/cache.js';
import {
  DEFAULT_HARGA_EMAS,
  DEFAULT_HARGA_BERAS,
  calculateNisabSummary,
} from '../services/ZakatCalculatorService.js';

const CACHE_KEY_ACUAN = 'kalkulator:master_nisab:acuan';
const DEFAULT_SUMBER_ACUAN = 'SK Ketua BAZNAS RI & Fatwa MUI No. 3 Tahun 2003';

function buildFallbackAcuan() {
  const nowIso = new Date().toISOString();
  const summary = calculateNisabSummary(DEFAULT_HARGA_EMAS, DEFAULT_HARGA_BERAS);

  return {
    ...summary,
    sumber_acuan: DEFAULT_SUMBER_ACUAN,
    updated_at: nowIso,
    isFallback: true,
    items: [
      {
        kode: 'harga_emas_per_gram',
        nama: 'Harga Emas Murni 24K per Gram',
        nilai: DEFAULT_HARGA_EMAS,
        satuan: 'IDR/gram',
        sumber_acuan: DEFAULT_SUMBER_ACUAN,
        updated_at: nowIso,
      },
      {
        kode: 'harga_beras_per_kg',
        nama: 'Harga Beras Standar per Kilogram',
        nilai: DEFAULT_HARGA_BERAS,
        satuan: 'IDR/kg',
        sumber_acuan: DEFAULT_SUMBER_ACUAN,
        updated_at: nowIso,
      },
    ],
  };
}

export const NisabModel = {
  async getAcuanHarga({ bypassCache = false } = {}) {
    if (!bypassCache) {
      const cached = memoryCache.get(CACHE_KEY_ACUAN);
      if (cached) {
        return { ...cached, fromCache: true };
      }
    }

    try {
      const { rows } = await pool.query(
        `SELECT id, kode, nama, nilai, satuan, sumber_acuan, keterangan, updated_at
         FROM master_nisab
         ORDER BY id ASC`
      );

      if (!rows || rows.length === 0) {
        const fallback = buildFallbackAcuan();
        return { ...fallback, fromCache: false };
      }

      const byKode = new Map(rows.map((row) => [row.kode, row]));
      const emasRow = byKode.get('harga_emas_per_gram');
      const berasRow = byKode.get('harga_beras_per_kg');

      const hargaEmas =
        emasRow && Number(emasRow.nilai) > 0
          ? Number(emasRow.nilai)
          : DEFAULT_HARGA_EMAS;
      const hargaBeras =
        berasRow && Number(berasRow.nilai) > 0
          ? Number(berasRow.nilai)
          : DEFAULT_HARGA_BERAS;

      const sumberAcuan =
        emasRow?.sumber_acuan ||
        berasRow?.sumber_acuan ||
        rows[0]?.sumber_acuan ||
        DEFAULT_SUMBER_ACUAN;

      const latestTimestamp = rows.reduce((latest, row) => {
        const current = row.updated_at ? new Date(row.updated_at).getTime() : 0;
        return current > latest ? current : latest;
      }, 0);

      const updatedAtIso =
        latestTimestamp > 0
          ? new Date(latestTimestamp).toISOString()
          : new Date().toISOString();

      const summary = calculateNisabSummary(hargaEmas, hargaBeras);
      const result = {
        ...summary,
        sumber_acuan: sumberAcuan,
        updated_at: updatedAtIso,
        isFallback: !emasRow || !berasRow,
        items: rows.map((row) => ({
          id: row.id,
          kode: row.kode,
          nama: row.nama,
          nilai: Number(row.nilai),
          satuan: row.satuan,
          sumber_acuan: row.sumber_acuan,
          keterangan: row.keterangan || '',
          updated_at: row.updated_at ? new Date(row.updated_at).toISOString() : updatedAtIso,
        })),
      };

      memoryCache.set(CACHE_KEY_ACUAN, result);
      return { ...result, fromCache: false };
    } catch (err) {
      if (process.env.NODE_ENV !== 'test') {
        console.warn(
          '[NisabModel] Gagal membaca master_nisab, menggunakan fallback BAZNAS default:',
          err.message
        );
      }
      const fallback = buildFallbackAcuan();
      return { ...fallback, fromCache: false };
    }
  },

  clearCache() {
    memoryCache.del(CACHE_KEY_ACUAN);
  },
};

export default NisabModel;
