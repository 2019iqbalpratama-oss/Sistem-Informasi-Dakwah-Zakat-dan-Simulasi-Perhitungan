/**
 * Pure Functions Engine Kalkulator Zakat — Sakinah Zakat
 * Standar Terkunci: BAZNAS RI & Fatwa MUI No. 3 Tahun 2003 (Roadmap V2.1)
 *
 * Seluruh nominal hasil dibulatkan ke integer Rupiah penuh menggunakan Math.round()
 * dan tidak pernah bernilai negatif (>= 0).
 */

export const NISAB_EMAS_GRAM = 85;
export const KADAR_ZAKAT = 0.025;
export const FITRAH_BERAS_KG = 2.5;
export const FITRAH_BERAS_LITER = 3.5;
export const DEFAULT_HARGA_EMAS = 1_400_000;
export const DEFAULT_HARGA_BERAS = 15_000;

function toNonNegativeNumber(value, fallback = 0) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) {
    return fallback;
  }
  return num;
}

function toPositivePrice(value, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) {
    return fallback;
  }
  return num;
}

function formatRupiahId(value) {
  return `Rp${Math.round(value).toLocaleString('id-ID')}`;
}

export function calculateNisabSummary(
  hargaEmas = DEFAULT_HARGA_EMAS,
  hargaBeras = DEFAULT_HARGA_BERAS
) {
  const emasPerGram = Math.round(toPositivePrice(hargaEmas, DEFAULT_HARGA_EMAS));
  const berasPerKg = Math.round(toPositivePrice(hargaBeras, DEFAULT_HARGA_BERAS));
  const nisabTahunan = Math.round(NISAB_EMAS_GRAM * emasPerGram);
  const nisabBulanan = Math.round((NISAB_EMAS_GRAM * emasPerGram) / 12);
  const nominalFitrahPerJiwa = Math.round(berasPerKg * FITRAH_BERAS_KG);

  return {
    nisabEmasGram: NISAB_EMAS_GRAM,
    hargaEmasPerGram: emasPerGram,
    nisabTahunan,
    nisabBulanan,
    kadarZakat: KADAR_ZAKAT,
    fitrahBerasKg: FITRAH_BERAS_KG,
    fitrahBerasLiter: FITRAH_BERAS_LITER,
    hargaBerasPerKg: berasPerKg,
    nominalFitrahPerJiwa,
  };
}

/**
 * Menghitung Zakat Penghasilan / Profesi (Fatwa MUI No. 3 Tahun 2003 & BAZNAS RI)
 * @param {number} pendapatan - Penghasilan bruto (IDR)
 * @param {number} [pengeluaran=0] - Pengeluaran kebutuhan pokok / utang jatuh tempo (IDR)
 * @param {number} [hargaEmas=DEFAULT_HARGA_EMAS] - Harga emas per gram (IDR)
 * @param {'bulanan'|'tahunan'} [periode='bulanan'] - Periode perhitungan
 */
export function calculateZakatPenghasilan(
  pendapatan,
  pengeluaran = 0,
  hargaEmas = DEFAULT_HARGA_EMAS,
  periode = 'bulanan'
) {
  const cleanPendapatan = toNonNegativeNumber(pendapatan, 0);
  const cleanPengeluaran = toNonNegativeNumber(pengeluaran, 0);
  const cleanHargaEmas = toPositivePrice(hargaEmas, DEFAULT_HARGA_EMAS);
  const normalizedPeriode = periode === 'tahunan' ? 'tahunan' : 'bulanan';

  const nisabTahunan = Math.round(NISAB_EMAS_GRAM * cleanHargaEmas);
  const nisabBulanan = Math.round((NISAB_EMAS_GRAM * cleanHargaEmas) / 12);
  const nisabAcuan = normalizedPeriode === 'tahunan' ? nisabTahunan : nisabBulanan;

  const bersih = Math.max(0, cleanPendapatan - cleanPengeluaran);
  const wajibZakat = bersih >= nisabAcuan;
  const nominalZakat = wajibZakat ? Math.round(bersih * KADAR_ZAKAT) : 0;

  const labelPeriode = normalizedPeriode === 'tahunan' ? 'tahunan' : 'bulanan';
  const catatan = wajibZakat
    ? `Penghasilan bersih telah mencapai nisab ${labelPeriode} ${formatRupiahId(nisabAcuan)} (kadar 2,5%, dibulatkan dengan Math.round).`
    : `Penghasilan bersih (${formatRupiahId(bersih)}) belum mencapai nisab ${labelPeriode} ${formatRupiahId(nisabAcuan)}, sehingga belum wajib zakat dan dianjurkan berinfak/sedekah.`;

  return {
    jenis: 'penghasilan',
    periode: normalizedPeriode,
    pendapatan: Math.round(cleanPendapatan),
    pengeluaran: Math.round(cleanPengeluaran),
    dasarPerhitungan: Math.round(bersih),
    hartaBersih: Math.round(bersih),
    hargaEmas: Math.round(cleanHargaEmas),
    nisabAcuan,
    nisabBulanan,
    nisabTahunan,
    kadar: KADAR_ZAKAT,
    wajibZakat,
    nominalZakat,
    catatan,
  };
}

/**
 * Menghitung Zakat Maal (Harta Simpanan, Investasi & Aset)
 * @param {number} aset - Total nilai aset wajib zakat (IDR)
 * @param {number} [hutang=0] - Hutang jatuh tempo (IDR)
 * @param {boolean} [haulTerpenuhi=true] - Apakah harta telah dimiliki selama 1 tahun hijriah
 * @param {number} [hargaEmas=DEFAULT_HARGA_EMAS] - Harga emas per gram (IDR)
 */
export function calculateZakatMaal(
  aset,
  hutang = 0,
  haulTerpenuhi = true,
  hargaEmas = DEFAULT_HARGA_EMAS
) {
  const cleanAset = toNonNegativeNumber(aset, 0);
  const cleanHutang = toNonNegativeNumber(hutang, 0);
  const isHaulMet = Boolean(haulTerpenuhi);
  const cleanHargaEmas = toPositivePrice(hargaEmas, DEFAULT_HARGA_EMAS);

  const nisabTahunan = Math.round(NISAB_EMAS_GRAM * cleanHargaEmas);
  const hartaBersih = Math.max(0, cleanAset - cleanHutang);
  const wajibZakat = isHaulMet && hartaBersih >= nisabTahunan;
  const nominalZakat = wajibZakat ? Math.round(hartaBersih * KADAR_ZAKAT) : 0;

  let catatan;
  if (wajibZakat) {
    catatan = `Harta bersih telah mencapai nisab 85 gram emas (${formatRupiahId(nisabTahunan)}) dan memenuhi syarat haul 1 tahun (kadar 2,5%, dibulatkan dengan Math.round).`;
  } else if (!isHaulMet && hartaBersih >= nisabTahunan) {
    catatan = `Harta bersih telah mencapai nisab ${formatRupiahId(nisabTahunan)}, namun syarat haul 1 tahun belum terpenuhi sehingga belum wajib zakat maal.`;
  } else {
    catatan = `Harta bersih (${formatRupiahId(hartaBersih)}) belum mencapai nisab 85 gram emas (${formatRupiahId(nisabTahunan)}), sehingga belum wajib zakat maal.`;
  }

  return {
    jenis: 'maal',
    aset: Math.round(cleanAset),
    hutang: Math.round(cleanHutang),
    haulTerpenuhi: isHaulMet,
    dasarPerhitungan: Math.round(hartaBersih),
    hartaBersih: Math.round(hartaBersih),
    hargaEmas: Math.round(cleanHargaEmas),
    nisabAcuan: nisabTahunan,
    nisabTahunan,
    kadar: KADAR_ZAKAT,
    wajibZakat,
    nominalZakat,
    catatan,
  };
}

/**
 * Menghitung Zakat Emas berdasarkan berat gram emas murni
 * @param {number} beratEmasGram - Berat kepemilikan emas (gram)
 * @param {boolean} [haulTerpenuhi=true] - Apakah haul 1 tahun terpenuhi
 * @param {number} [hargaEmas=DEFAULT_HARGA_EMAS] - Harga emas per gram (IDR)
 */
export function calculateZakatEmas(
  beratEmasGram,
  haulTerpenuhi = true,
  hargaEmas = DEFAULT_HARGA_EMAS
) {
  const cleanBerat = toNonNegativeNumber(beratEmasGram, 0);
  const cleanHargaEmas = toPositivePrice(hargaEmas, DEFAULT_HARGA_EMAS);
  const nilaiEmas = Math.round(cleanBerat * cleanHargaEmas);
  const maalResult = calculateZakatMaal(nilaiEmas, 0, haulTerpenuhi, cleanHargaEmas);

  return {
    ...maalResult,
    jenis: 'emas',
    beratEmasGram: cleanBerat,
  };
}

/**
 * Menghitung Zakat Fitrah (2,5 kg / 3,5 liter beras per jiwa)
 * @param {number} jumlahJiwa - Jumlah jiwa tanggungan (integer >= 0)
 * @param {number} [hargaBeras=DEFAULT_HARGA_BERAS] - Harga beras per kg (IDR)
 */
export function calculateZakatFitrah(
  jumlahJiwa,
  hargaBeras = DEFAULT_HARGA_BERAS
) {
  const rawJiwa = Number(jumlahJiwa);
  const jiwa = Number.isFinite(rawJiwa) && rawJiwa > 0 ? Math.trunc(rawJiwa) : 0;
  const cleanHargaBeras = toPositivePrice(hargaBeras, DEFAULT_HARGA_BERAS);

  const nominalPerJiwa = Math.round(cleanHargaBeras * FITRAH_BERAS_KG);
  const wajibZakat = jiwa > 0;
  const nominalZakat = wajibZakat ? Math.round(jiwa * nominalPerJiwa) : 0;
  const totalBerasKg = Number((jiwa * FITRAH_BERAS_KG).toFixed(2));
  const totalBerasLiter = Number((jiwa * FITRAH_BERAS_LITER).toFixed(2));

  const catatan = wajibZakat
    ? `Zakat fitrah untuk ${jiwa} jiwa setara ${totalBerasKg} kg (${totalBerasLiter} liter) beras atau ${formatRupiahId(nominalZakat)} (${formatRupiahId(nominalPerJiwa)}/jiwa, dibulatkan dengan Math.round).`
    : 'Jumlah jiwa masih 0 sehingga belum ada kewajiban zakat fitrah yang dihitung.';

  return {
    jenis: 'fitrah',
    jumlahJiwa: jiwa,
    hargaBeras: Math.round(cleanHargaBeras),
    takaranBerasKg: FITRAH_BERAS_KG,
    takaranBerasLiter: FITRAH_BERAS_LITER,
    totalBerasKg,
    totalBerasLiter,
    nominalPerJiwa,
    dasarPerhitungan: jiwa,
    nisabAcuan: 1,
    kadar: 1,
    wajibZakat,
    nominalZakat,
    catatan,
  };
}

export const ZakatCalculatorService = {
  NISAB_EMAS_GRAM,
  KADAR_ZAKAT,
  FITRAH_BERAS_KG,
  FITRAH_BERAS_LITER,
  DEFAULT_HARGA_EMAS,
  DEFAULT_HARGA_BERAS,
  calculateNisabSummary,
  calculateZakatPenghasilan,
  calculateZakatMaal,
  calculateZakatEmas,
  calculateZakatFitrah,
};

export default ZakatCalculatorService;
