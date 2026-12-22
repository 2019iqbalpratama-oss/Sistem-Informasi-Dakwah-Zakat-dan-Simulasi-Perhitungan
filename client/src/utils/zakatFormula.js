export const NISAB_EMAS_GRAM = 85;
export const DEFAULT_HARGA_EMAS = 1400000;
export const DEFAULT_HARGA_BERAS = 15000;
export const KADAR_ZAKAT = 0.025;
export const FITRAH_BERAS_KG = 2.5;
export const FITRAH_BERAS_LITER = 3.5;

export function calculateZakatPenghasilan(
  pendapatan,
  pengeluaran = 0,
  hargaEmas = DEFAULT_HARGA_EMAS
) {
  const totalPendapatan = Math.max(0, Number(pendapatan));
  const pendapatanBersih = Math.max(0, totalPendapatan - Number(pengeluaran));
  const nisab = Math.round((NISAB_EMAS_GRAM * Number(hargaEmas)) / 12);
  const wajibZakat = pendapatanBersih >= nisab;

  return {
    dasarPerhitungan: pendapatanBersih,
    totalPendapatan,
    nisab,
    wajibZakat,
    nominalZakat: wajibZakat ? Math.round(pendapatanBersih * KADAR_ZAKAT) : 0,
  };
}

export function calculateZakatMaal(
  aset,
  hutangJatuhTempo = 0,
  haulTerpenuhi = false,
  hargaEmas = DEFAULT_HARGA_EMAS
) {
  const totalAset = Math.max(0, Number(aset));
  const hartaBersih = Math.max(0, totalAset - Number(hutangJatuhTempo));
  const nisab = NISAB_EMAS_GRAM * Number(hargaEmas);
  const wajibZakat = Boolean(haulTerpenuhi) && hartaBersih >= nisab;

  return {
    dasarPerhitungan: hartaBersih,
    totalAset,
    nisab,
    wajibZakat,
    nominalZakat: wajibZakat ? Math.round(hartaBersih * KADAR_ZAKAT) : 0,
  };
}

export function calculateZakatFitrah(jumlahJiwa, hargaBeras = DEFAULT_HARGA_BERAS) {
  const jiwa = Math.max(0, Math.trunc(Number(jumlahJiwa)));
  const nominalPerJiwa = Math.round(Number(hargaBeras) * FITRAH_BERAS_KG);

  return {
    dasarPerhitungan: jiwa,
    nominalPerJiwa,
    nisab: 1,
    wajibZakat: jiwa > 0,
    nominalZakat: Math.round(jiwa * nominalPerJiwa),
  };
}
