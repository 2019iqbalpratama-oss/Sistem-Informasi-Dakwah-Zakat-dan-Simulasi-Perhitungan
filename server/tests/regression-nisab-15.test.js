/**
 * Skrip Uji Regresi Terotomasi — 15 Skenario Edge-Case Batas Nisab (Main Task 1 — Iqbal)
 * Proyek: Sakinah Zakat (Platform Dakwah Digital & Kalkulator Zakat Interaktif)
 * Acuan Terkunci (BAZNAS RI & Fatwa MUI No. 3 Tahun 2003 — Roadmap V2.1):
 *   - Emas murni 85 gr x Rp1.400.000/gr = Rp119.000.000/tahun (Rp9.916.667/bulan), kadar 2,5%
 *   - Fitrah 2,5 kg (3,5 liter) beras x Rp15.000/kg = Rp37.500/jiwa
 *   - Pembulatan: Math.round() (integer penuh IDR, galat target MAE = Rp 0 & RMSE = Rp 0)
 *
 * Cara Eksekusi:
 *   1. Server lokal (via supertest — default):
 *      node --test tests/regression-nisab-15.test.js
 *   2. Server publik / staging (via HTTP fetch):
 *      PUBLIC_API_URL=https://api.domain-anda.com node --test tests/regression-nisab-15.test.js
 *      (env BASE_URL juga didukung sebagai alias PUBLIC_API_URL)
 *   3. Verifikasi offline vektor uji referensi (tanpa DB / server):
 *      REGRESSION_MODE=reference node --test tests/regression-nisab-15.test.js
 */

import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';

const NISAB_EMAS_GRAM = 85;
const KADAR_ZAKAT = 0.025;
const FITRAH_BERAS_KG = 2.5;
const DEFAULT_HARGA_EMAS = 1_400_000;
const DEFAULT_HARGA_BERAS = 15_000;

const PUBLIC_API_URL = (process.env.PUBLIC_API_URL || process.env.BASE_URL || '')
  .trim()
  .replace(/\/+$/, '');
const IS_REFERENCE_MODE = process.env.REGRESSION_MODE === 'reference';

/**
 * 15 Skenario Edge-Case Batas Nisab Terkunci (5 Penghasilan, 6 Maal, 4 Fitrah)
 */
export const REGRESSION_SCENARIOS = [
  // =========================================================================
  // A. ZAKAT PENGHASILAN (5 Kasus)
  // =========================================================================
  {
    kode: 'P-01',
    kategori: 'Penghasilan',
    nama: 'Tepat batas nisab bulanan (Rp9.916.667)',
    payload: {
      jenis: 'penghasilan',
      periode: 'bulanan',
      pendapatan: 9_916_667,
      pengeluaran: 0,
      hargaEmas: DEFAULT_HARGA_EMAS,
    },
    expectedWajib: true,
    expectedNominal: 247_917, // Math.round(9_916_667 * 0.025) = Math.round(247916.675)
  },
  {
    kode: 'P-02',
    kategori: 'Penghasilan',
    nama: 'Rp 1 di bawah nisab bulanan (Rp9.916.666)',
    payload: {
      jenis: 'penghasilan',
      periode: 'bulanan',
      pendapatan: 9_916_666,
      pengeluaran: 0,
      hargaEmas: DEFAULT_HARGA_EMAS,
    },
    expectedWajib: false,
    expectedNominal: 0,
  },
  {
    kode: 'P-03',
    kategori: 'Penghasilan',
    nama: 'Penghasilan bruto di atas nisab (Rp15.000.000)',
    payload: {
      jenis: 'penghasilan',
      periode: 'bulanan',
      pendapatan: 15_000_000,
      pengeluaran: 0,
      hargaEmas: DEFAULT_HARGA_EMAS,
    },
    expectedWajib: true,
    expectedNominal: 375_000, // Math.round(15_000_000 * 0.025)
  },
  {
    kode: 'P-04',
    kategori: 'Penghasilan',
    nama: 'Bruto di atas nisab, neto turun di bawah nisab setelah pengeluaran',
    payload: {
      jenis: 'penghasilan',
      periode: 'bulanan',
      pendapatan: 12_000_000,
      pengeluaran: 3_000_000,
      hargaEmas: DEFAULT_HARGA_EMAS,
    },
    expectedWajib: false,
    expectedNominal: 0, // 12_000_000 - 3_000_000 = 9_000_000 < 9_916_667
  },
  {
    kode: 'P-05',
    kategori: 'Penghasilan',
    nama: 'Angka ganjil untuk uji pembulatan integer penuh Math.round',
    payload: {
      jenis: 'penghasilan',
      periode: 'bulanan',
      pendapatan: 10_000_033,
      pengeluaran: 0,
      hargaEmas: DEFAULT_HARGA_EMAS,
    },
    expectedWajib: true,
    expectedNominal: 250_001, // Math.round(10_000_033 * 0.025) = Math.round(250000.825)
  },

  // =========================================================================
  // B. ZAKAT MAAL (6 Kasus)
  // =========================================================================
  {
    kode: 'M-01',
    kategori: 'Maal',
    nama: 'Tepat 85 gram emas (Rp119.000.000) + haul terpenuhi',
    payload: {
      jenis: 'maal',
      aset: 119_000_000,
      hutang: 0,
      haulTerpenuhi: true,
      hargaEmas: DEFAULT_HARGA_EMAS,
    },
    expectedWajib: true,
    expectedNominal: 2_975_000, // Math.round(119_000_000 * 0.025)
  },
  {
    kode: 'M-02',
    kategori: 'Maal',
    nama: 'Rp 1 di bawah nisab maal (Rp118.999.999) + haul terpenuhi',
    payload: {
      jenis: 'maal',
      aset: 118_999_999,
      hutang: 0,
      haulTerpenuhi: true,
      hargaEmas: DEFAULT_HARGA_EMAS,
    },
    expectedWajib: false,
    expectedNominal: 0,
  },
  {
    kode: 'M-03',
    kategori: 'Maal',
    nama: 'Di atas nisab (Rp150.000.000) tetapi haul belum terpenuhi (false)',
    payload: {
      jenis: 'maal',
      aset: 150_000_000,
      hutang: 0,
      haulTerpenuhi: false,
      hargaEmas: DEFAULT_HARGA_EMAS,
    },
    expectedWajib: false,
    expectedNominal: 0,
  },
  {
    kode: 'M-04',
    kategori: 'Maal',
    nama: 'Aset minus hutang jatuh tempo tepat nisab (Rp140 jt - Rp21 jt = Rp119 jt)',
    payload: {
      jenis: 'maal',
      aset: 140_000_000,
      hutang: 21_000_000,
      haulTerpenuhi: true,
      hargaEmas: DEFAULT_HARGA_EMAS,
    },
    expectedWajib: true,
    expectedNominal: 2_975_000, // Math.round(119_000_000 * 0.025)
  },
  {
    kode: 'M-05',
    kategori: 'Maal',
    nama: 'Hutang lebih besar dari aset (hasil wajib 0, tidak boleh negatif)',
    payload: {
      jenis: 'maal',
      aset: 50_000_000,
      hutang: 80_000_000,
      haulTerpenuhi: true,
      hargaEmas: DEFAULT_HARGA_EMAS,
    },
    expectedWajib: false,
    expectedNominal: 0,
  },
  {
    kode: 'M-06',
    kategori: 'Maal',
    nama: 'Harga emas kustom Rp1.500.000/gr (nisab = Rp127.500.000)',
    payload: {
      jenis: 'maal',
      aset: 127_500_000,
      hutang: 0,
      haulTerpenuhi: true,
      hargaEmas: 1_500_000,
    },
    expectedWajib: true,
    expectedNominal: 3_187_500, // Math.round(127_500_000 * 0.025)
  },

  // =========================================================================
  // C. ZAKAT FITRAH (4 Kasus)
  // =========================================================================
  {
    kode: 'F-01',
    kategori: 'Fitrah',
    nama: '0 jiwa (belum wajib, nominal Rp 0)',
    payload: {
      jenis: 'fitrah',
      jumlahJiwa: 0,
      hargaBeras: DEFAULT_HARGA_BERAS,
    },
    expectedWajib: false,
    expectedNominal: 0,
  },
  {
    kode: 'F-02',
    kategori: 'Fitrah',
    nama: '1 jiwa harga beras acuan Rp15.000/kg',
    payload: {
      jenis: 'fitrah',
      jumlahJiwa: 1,
      hargaBeras: DEFAULT_HARGA_BERAS,
    },
    expectedWajib: true,
    expectedNominal: 37_500, // Math.round(15_000 * 2.5) * 1
  },
  {
    kode: 'F-03',
    kategori: 'Fitrah',
    nama: '4 jiwa harga beras acuan Rp15.000/kg',
    payload: {
      jenis: 'fitrah',
      jumlahJiwa: 4,
      hargaBeras: DEFAULT_HARGA_BERAS,
    },
    expectedWajib: true,
    expectedNominal: 150_000, // 37_500 * 4
  },
  {
    kode: 'F-04',
    kategori: 'Fitrah',
    nama: '3 jiwa harga beras ganjil Rp14.333/kg (wajib integer penuh)',
    payload: {
      jenis: 'fitrah',
      jumlahJiwa: 3,
      hargaBeras: 14_333,
    },
    expectedWajib: true,
    expectedNominal: 107_499, // nominalPerJiwa = Math.round(14_333 * 2.5) = 35_833; 3 * 35_833 = 107_499
  },
];

/**
 * Fungsi acuan matematis terkunci (hanya digunakan pada REGRESSION_MODE=reference
 * untuk validasi mandiri test harness).
 */
function calculateReferenceFormula(payload) {
  if (payload.jenis === 'penghasilan') {
    const hargaEmas = payload.hargaEmas ?? DEFAULT_HARGA_EMAS;
    const nisabBulanan = Math.round((NISAB_EMAS_GRAM * hargaEmas) / 12);
    const bersih = Math.max(0, (payload.pendapatan ?? 0) - (payload.pengeluaran ?? 0));
    const wajibZakat = bersih >= nisabBulanan;
    const nominalZakat = wajibZakat ? Math.round(bersih * KADAR_ZAKAT) : 0;
    return {
      success: true,
      message: 'Perhitungan zakat berhasil dilakukan (mode referensi)',
      data: {
        jenis: 'penghasilan',
        periode: payload.periode || 'bulanan',
        dasarPerhitungan: bersih,
        nisabAcuan: nisabBulanan,
        kadar: KADAR_ZAKAT,
        wajibZakat,
        nominalZakat,
      },
    };
  }

  if (payload.jenis === 'maal') {
    const hargaEmas = payload.hargaEmas ?? DEFAULT_HARGA_EMAS;
    const nisabTahunan = Math.round(NISAB_EMAS_GRAM * hargaEmas);
    const hartaBersih = Math.max(0, (payload.aset ?? 0) - (payload.hutang ?? 0));
    const wajibZakat = Boolean(payload.haulTerpenuhi) && hartaBersih >= nisabTahunan;
    const nominalZakat = wajibZakat ? Math.round(hartaBersih * KADAR_ZAKAT) : 0;
    return {
      success: true,
      message: 'Perhitungan zakat berhasil dilakukan (mode referensi)',
      data: {
        jenis: 'maal',
        dasarPerhitungan: hartaBersih,
        nisabAcuan: nisabTahunan,
        kadar: KADAR_ZAKAT,
        wajibZakat,
        nominalZakat,
      },
    };
  }

  if (payload.jenis === 'fitrah') {
    const hargaBeras = payload.hargaBeras ?? DEFAULT_HARGA_BERAS;
    const jiwa = Math.max(0, Math.trunc(payload.jumlahJiwa ?? 0));
    const nominalPerJiwa = Math.round(hargaBeras * FITRAH_BERAS_KG);
    const wajibZakat = jiwa > 0;
    const nominalZakat = wajibZakat ? Math.round(jiwa * nominalPerJiwa) : 0;
    return {
      success: true,
      message: 'Perhitungan zakat berhasil dilakukan (mode referensi)',
      data: {
        jenis: 'fitrah',
        jumlahJiwa: jiwa,
        nominalPerJiwa,
        wajibZakat,
        nominalZakat,
      },
    };
  }

  throw new Error(`Jenis zakat tidak dikenal: ${payload.jenis}`);
}

function assertStandardEnvelope(body) {
  assert.ok(body && typeof body === 'object', 'Respons body harus berupa JSON object');
  const keys = Object.keys(body).sort();
  assert.deepEqual(keys, ['data', 'message', 'success']);
  assert.equal(typeof body.success, 'boolean');
  assert.equal(typeof body.message, 'string');
  assert.ok(body.data === null || typeof body.data === 'object');
}

function formatRupiah(value) {
  return `Rp${Number(value).toLocaleString('id-ID')}`;
}

function computeErrorMetrics(rows) {
  const n = rows.length;
  if (n === 0) {
    return { mae: 0, rmse: 0, maxAbsError: 0 };
  }
  let sumAbs = 0;
  let sumSq = 0;
  let maxAbsError = 0;
  for (const row of rows) {
    const absErr = Math.abs(row.actualNominal - row.expectedNominal);
    sumAbs += absErr;
    sumSq += absErr * absErr;
    if (absErr > maxAbsError) maxAbsError = absErr;
  }
  return {
    mae: sumAbs / n,
    rmse: Math.sqrt(sumSq / n),
    maxAbsError,
  };
}

function buildApiBasePath(baseUrl) {
  if (baseUrl.endsWith('/api/v1')) return baseUrl;
  return `${baseUrl}/api/v1`;
}

describe('Fase 3 — Uji Regresi 15 Skenario Edge-Case Batas Nisab (MAE & RMSE = Rp 0)', () => {
  let localRequest = null;
  let localApp = null;
  let localPool = null;
  const auditResults = [];

  const targetMode = IS_REFERENCE_MODE
    ? 'REFERENCE_OFFLINE'
    : PUBLIC_API_URL
      ? `PUBLIC_HTTP (${buildApiBasePath(PUBLIC_API_URL)})`
      : 'LOCAL_SUPERTEST (Express app)';

  before(async () => {
    if (!IS_REFERENCE_MODE && !PUBLIC_API_URL) {
      const [{ default: supertest }, { default: app }, { default: pool }] = await Promise.all([
        import('supertest'),
        import('../index.js'),
        import('../src/config/database.js'),
      ]);
      localRequest = supertest;
      localApp = app;
      localPool = pool;
    }
  });

  after(async () => {
    if (localPool) {
      await localPool.end();
    }

    const metrics = computeErrorMetrics(auditResults);
    const passedCount = auditResults.filter((r) => r.lulus).length;

    console.log('\n=========================================================================================');
    console.log(`RINGKASAN UJI REGRESI 15 SKENARIO BATAS NISAB — MODE: ${targetMode}`);
    console.log('=========================================================================================');
    console.table(
      auditResults.map((r) => ({
        Kode: r.kode,
        Kategori: r.kategori,
        Wajib_Exp: r.expectedWajib,
        Wajib_Act: r.actualWajib,
        Nominal_Exp: formatRupiah(r.expectedNominal),
        Nominal_Act: formatRupiah(r.actualNominal),
        Galat_IDR: formatRupiah(r.absError),
        Status: r.lulus ? 'LULUS' : 'GAGAL',
      }))
    );
    console.log(
      `Total Lulus : ${passedCount}/${REGRESSION_SCENARIOS.length} | MAE = ${formatRupiah(metrics.mae)} | RMSE = ${formatRupiah(metrics.rmse)} | Max Error = ${formatRupiah(metrics.maxAbsError)}`
    );
    console.log('=========================================================================================\n');
  });

  async function invokeHitungEndpoint(payload) {
    if (IS_REFERENCE_MODE) {
      return { status: 200, body: calculateReferenceFormula(payload) };
    }

    if (PUBLIC_API_URL) {
      const endpoint = `${buildApiBasePath(PUBLIC_API_URL)}/kalkulator/hitung`;
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const body = await response.json();
      return { status: response.status, body };
    }

    const res = await localRequest(localApp).post('/api/v1/kalkulator/hitung').send(payload);
    return { status: res.status, body: res.body };
  }

  for (const scenario of REGRESSION_SCENARIOS) {
    it(`[${scenario.kode}] ${scenario.kategori} — ${scenario.nama}`, async () => {
      const { status, body } = await invokeHitungEndpoint(scenario.payload);

      assert.equal(status, 200, `[${scenario.kode}] HTTP status harus 200 OK`);
      assertStandardEnvelope(body);
      assert.equal(body.success, true, `[${scenario.kode}] body.success harus true`);

      const data = body.data || {};
      const actualWajib =
        typeof data.wajibZakat === 'boolean'
          ? data.wajibZakat
          : typeof data.wajib_zakat === 'boolean'
            ? data.wajib_zakat
            : undefined;
      const actualNominal =
        typeof data.nominalZakat === 'number'
          ? data.nominalZakat
          : typeof data.nominal_zakat === 'number'
            ? data.nominal_zakat
            : NaN;

      const absError = Number.isFinite(actualNominal)
        ? Math.abs(actualNominal - scenario.expectedNominal)
        : Number.POSITIVE_INFINITY;

      const lulus =
        actualWajib === scenario.expectedWajib &&
        Number.isInteger(actualNominal) &&
        actualNominal >= 0 &&
        actualNominal === scenario.expectedNominal;

      auditResults.push({
        kode: scenario.kode,
        kategori: scenario.kategori,
        expectedWajib: scenario.expectedWajib,
        actualWajib,
        expectedNominal: scenario.expectedNominal,
        actualNominal,
        absError,
        lulus,
      });

      assert.equal(
        actualWajib,
        scenario.expectedWajib,
        `[${scenario.kode}] Status wajibZakat diharapkan ${scenario.expectedWajib}, aktual ${actualWajib}`
      );
      assert.ok(
        Number.isInteger(actualNominal),
        `[${scenario.kode}] nominalZakat harus integer penuh (aktual: ${actualNominal})`
      );
      assert.ok(
        actualNominal >= 0,
        `[${scenario.kode}] nominalZakat tidak boleh negatif (aktual: ${actualNominal})`
      );
      assert.equal(
        actualNominal,
        scenario.expectedNominal,
        `[${scenario.kode}] nominalZakat diharapkan ${formatRupiah(scenario.expectedNominal)}, aktual ${formatRupiah(actualNominal)}`
      );
    });
  }

  it('Metrik Akurasi Agregat: 15/15 skenario teruji dengan MAE = Rp 0 dan RMSE = Rp 0', () => {
    assert.equal(
      auditResults.length,
      15,
      `Jumlah skenario tereksekusi harus tepat 15 (aktual: ${auditResults.length})`
    );
    const metrics = computeErrorMetrics(auditResults);
    assert.equal(metrics.mae, 0, `MAE harus tepat Rp 0 (aktual: Rp ${metrics.mae})`);
    assert.equal(metrics.rmse, 0, `RMSE harus tepat Rp 0 (aktual: Rp ${metrics.rmse})`);
  });
});
