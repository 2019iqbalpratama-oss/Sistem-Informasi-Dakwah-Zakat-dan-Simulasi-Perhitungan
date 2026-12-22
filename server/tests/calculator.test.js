import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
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
} from '../src/services/ZakatCalculatorService.js';

describe('Unit Test — ZakatCalculatorService (Standar BAZNAS RI & Fatwa MUI No. 3/2003)', () => {
  it('Konstanta terkunci sesuai standar proyek BAZNAS RI & Fatwa MUI No. 3/2003', () => {
    assert.equal(NISAB_EMAS_GRAM, 85);
    assert.equal(KADAR_ZAKAT, 0.025);
    assert.equal(FITRAH_BERAS_KG, 2.5);
    assert.equal(FITRAH_BERAS_LITER, 3.5);
    assert.equal(DEFAULT_HARGA_EMAS, 1_400_000);
    assert.equal(DEFAULT_HARGA_BERAS, 15_000);

    const summary = calculateNisabSummary();
    assert.equal(summary.nisabTahunan, 119_000_000);
    assert.equal(summary.nisabBulanan, 9_916_667);
    assert.equal(summary.nominalFitrahPerJiwa, 37_500);
  });

  // =========================================================================
  // A. ZAKAT PENGHASILAN (5 Edge-Case + Tahunan)
  // =========================================================================
  it('[P-01] Penghasilan tepat batas nisab bulanan (Rp9.916.667) -> wajib Rp247.917', () => {
    const res = calculateZakatPenghasilan(9_916_667, 0, DEFAULT_HARGA_EMAS);
    assert.equal(res.wajibZakat, true);
    assert.equal(res.nisabBulanan, 9_916_667);
    assert.equal(res.nominalZakat, 247_917);
    assert.ok(Number.isInteger(res.nominalZakat));
  });

  it('[P-02] Penghasilan Rp 1 di bawah nisab bulanan (Rp9.916.666) -> belum wajib Rp0', () => {
    const res = calculateZakatPenghasilan(9_916_666, 0, DEFAULT_HARGA_EMAS);
    assert.equal(res.wajibZakat, false);
    assert.equal(res.nominalZakat, 0);
  });

  it('[P-03] Penghasilan bruto di atas nisab (Rp15.000.000) -> wajib Rp375.000', () => {
    const res = calculateZakatPenghasilan(15_000_000, 0, DEFAULT_HARGA_EMAS);
    assert.equal(res.wajibZakat, true);
    assert.equal(res.nominalZakat, 375_000);
  });

  it('[P-04] Bruto di atas nisab, neto turun di bawah nisab setelah pengeluaran -> Rp0', () => {
    const res = calculateZakatPenghasilan(12_000_000, 3_000_000, DEFAULT_HARGA_EMAS);
    assert.equal(res.hartaBersih, 9_000_000);
    assert.equal(res.wajibZakat, false);
    assert.equal(res.nominalZakat, 0);
  });

  it('[P-05] Penghasilan angka ganjil Rp10.000.033 -> pembulatan integer penuh Rp250.001', () => {
    const res = calculateZakatPenghasilan(10_000_033, 0, DEFAULT_HARGA_EMAS);
    assert.equal(res.wajibZakat, true);
    assert.equal(res.nominalZakat, 250_001);
    assert.ok(Number.isInteger(res.nominalZakat));
  });

  it('Penghasilan periode tahunan tepat nisab Rp119.000.000 -> wajib Rp2.975.000', () => {
    const res = calculateZakatPenghasilan(119_000_000, 0, DEFAULT_HARGA_EMAS, 'tahunan');
    assert.equal(res.periode, 'tahunan');
    assert.equal(res.nisabAcuan, 119_000_000);
    assert.equal(res.wajibZakat, true);
    assert.equal(res.nominalZakat, 2_975_000);
  });

  // =========================================================================
  // B. ZAKAT MAAL & EMAS (6 Edge-Case + Emas)
  // =========================================================================
  it('[M-01] Maal tepat 85 gr emas (Rp119.000.000) + haul true -> wajib Rp2.975.000', () => {
    const res = calculateZakatMaal(119_000_000, 0, true, DEFAULT_HARGA_EMAS);
    assert.equal(res.wajibZakat, true);
    assert.equal(res.nominalZakat, 2_975_000);
  });

  it('[M-02] Maal Rp 1 di bawah nisab (Rp118.999.999) + haul true -> belum wajib Rp0', () => {
    const res = calculateZakatMaal(118_999_999, 0, true, DEFAULT_HARGA_EMAS);
    assert.equal(res.wajibZakat, false);
    assert.equal(res.nominalZakat, 0);
  });

  it('[M-03] Maal di atas nisab (Rp150.000.000) tetapi haul false -> belum wajib Rp0', () => {
    const res = calculateZakatMaal(150_000_000, 0, false, DEFAULT_HARGA_EMAS);
    assert.equal(res.wajibZakat, false);
    assert.equal(res.nominalZakat, 0);
  });

  it('[M-04] Aset minus hutang tepat nisab (Rp140 jt - Rp21 jt = Rp119 jt) -> wajib Rp2.975.000', () => {
    const res = calculateZakatMaal(140_000_000, 21_000_000, true, DEFAULT_HARGA_EMAS);
    assert.equal(res.hartaBersih, 119_000_000);
    assert.equal(res.wajibZakat, true);
    assert.equal(res.nominalZakat, 2_975_000);
  });

  it('[M-05] Hutang lebih besar dari aset (Rp50 jt - Rp80 jt) -> wajib false, hasil 0 (tidak negatif)', () => {
    const res = calculateZakatMaal(50_000_000, 80_000_000, true, DEFAULT_HARGA_EMAS);
    assert.equal(res.hartaBersih, 0);
    assert.equal(res.wajibZakat, false);
    assert.equal(res.nominalZakat, 0);
  });

  it('[M-06] Maal dengan harga emas kustom Rp1.500.000/gr (nisab Rp127.500.000) -> wajib Rp3.187.500', () => {
    const res = calculateZakatMaal(127_500_000, 0, true, 1_500_000);
    assert.equal(res.nisabTahunan, 127_500_000);
    assert.equal(res.wajibZakat, true);
    assert.equal(res.nominalZakat, 3_187_500);
  });

  it('Zakat Emas 85 gram + haul true -> wajib Rp2.975.000; 84 gram -> belum wajib Rp0', () => {
    const wajib = calculateZakatEmas(85, true, DEFAULT_HARGA_EMAS);
    assert.equal(wajib.wajibZakat, true);
    assert.equal(wajib.nominalZakat, 2_975_000);

    const belum = calculateZakatEmas(84, true, DEFAULT_HARGA_EMAS);
    assert.equal(belum.wajibZakat, false);
    assert.equal(belum.nominalZakat, 0);
  });

  // =========================================================================
  // C. ZAKAT FITRAH (4 Edge-Case)
  // =========================================================================
  it('[F-01] Fitrah 0 jiwa -> belum wajib, nominal Rp0', () => {
    const res = calculateZakatFitrah(0, DEFAULT_HARGA_BERAS);
    assert.equal(res.wajibZakat, false);
    assert.equal(res.nominalZakat, 0);
  });

  it('[F-02] Fitrah 1 jiwa beras Rp15.000/kg -> wajib Rp37.500', () => {
    const res = calculateZakatFitrah(1, DEFAULT_HARGA_BERAS);
    assert.equal(res.wajibZakat, true);
    assert.equal(res.nominalPerJiwa, 37_500);
    assert.equal(res.nominalZakat, 37_500);
  });

  it('[F-03] Fitrah 4 jiwa beras Rp15.000/kg -> wajib Rp150.000 (10 kg / 14 liter)', () => {
    const res = calculateZakatFitrah(4, DEFAULT_HARGA_BERAS);
    assert.equal(res.wajibZakat, true);
    assert.equal(res.nominalZakat, 150_000);
    assert.equal(res.totalBerasKg, 10);
    assert.equal(res.totalBerasLiter, 14);
  });

  it('[F-04] Fitrah 3 jiwa harga beras ganjil Rp14.333/kg -> wajib integer penuh Rp107.499', () => {
    const res = calculateZakatFitrah(3, 14_333);
    assert.equal(res.wajibZakat, true);
    assert.equal(res.nominalPerJiwa, 35_833);
    assert.equal(res.nominalZakat, 107_499);
    assert.ok(Number.isInteger(res.nominalZakat));
  });
});
