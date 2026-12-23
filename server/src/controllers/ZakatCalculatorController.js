import { validationResult } from 'express-validator';
import NisabModel from '../models/NisabModel.js';
import {
  calculateZakatPenghasilan,
  calculateZakatMaal,
  calculateZakatEmas,
  calculateZakatFitrah,
} from '../services/ZakatCalculatorService.js';
import { sendSuccess, sendError } from '../utils/response.js';

export const ZakatCalculatorController = {
  async getNisab(_req, res, next) {
    try {
      const acuan = await NisabModel.getAcuanHarga();
      res.set('X-Cache', acuan.fromCache ? 'HIT' : 'MISS');

      const payload = {
        referensi: ['BAZNAS RI', 'Fatwa MUI No. 3/2003'],
        sumber_acuan: acuan.sumber_acuan,
        updated_at: acuan.updated_at,
        emas: {
          nisabGram: acuan.nisabEmasGram,
          hargaPerGram: acuan.hargaEmasPerGram,
          nisabTahunan: acuan.nisabTahunan,
          nisabBulanan: acuan.nisabBulanan,
          kadar: acuan.kadarZakat,
        },
        fitrah: {
          takaranKg: acuan.fitrahBerasKg,
          takaranLiter: acuan.fitrahBerasLiter,
          hargaBerasPerKg: acuan.hargaBerasPerKg,
          nominalPerJiwa: acuan.nominalFitrahPerJiwa,
        },
        harga_emas_per_gram: acuan.hargaEmasPerGram,
        harga_beras_per_kg: acuan.hargaBerasPerKg,
        nisab_tahunan: acuan.nisabTahunan,
        nisab_bulanan: acuan.nisabBulanan,
        fitrah_per_jiwa: acuan.nominalFitrahPerJiwa,
        pembulatan: 'Math.round',
        items: acuan.items,
      };

      return sendSuccess(res, 'Standar nisab zakat berhasil diambil', payload, 200);
    } catch (err) {
      return next(err);
    }
  },

  async hitung(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return sendError(res, 'Input perhitungan zakat tidak valid', 400, null);
      }

      const acuan = await NisabModel.getAcuanHarga();
      const {
        jenis,
        periode = 'bulanan',
        pendapatan,
        nominal,
        bonusAtauLainnya = 0,
        pengeluaran,
        aset,
        hutang,
        hutangJatuhTempo = 0,
        haulTerpenuhi = true,
        beratEmasGram,
        jumlahJiwa,
        hargaEmas,
        hargaBeras,
      } = req.body;

      const normalizedJenis = String(jenis).trim().toLowerCase();
      const effectiveHargaEmas =
        hargaEmas !== undefined ? Number(hargaEmas) : acuan.hargaEmasPerGram;
      const effectiveHargaBeras =
        hargaBeras !== undefined ? Number(hargaBeras) : acuan.hargaBerasPerKg;

      let result;
      let isHargaKustom = false;

      if (normalizedJenis === 'penghasilan') {
        const rawPendapatan = pendapatan !== undefined ? pendapatan : nominal;
        if (rawPendapatan === undefined) {
          return sendError(res, 'Input perhitungan zakat tidak valid', 400, null);
        }

        const totalPendapatan = Number(rawPendapatan) + Number(bonusAtauLainnya || 0);
        const totalPengeluaran =
          pengeluaran !== undefined ? Number(pengeluaran) : Number(hutangJatuhTempo || 0);
        isHargaKustom = effectiveHargaEmas !== acuan.hargaEmasPerGram;

        result = calculateZakatPenghasilan(
          totalPendapatan,
          totalPengeluaran,
          effectiveHargaEmas,
          periode
        );
      } else if (normalizedJenis === 'maal') {
        const rawAset = aset !== undefined ? aset : nominal;
        if (rawAset === undefined) {
          return sendError(res, 'Input perhitungan zakat tidak valid', 400, null);
        }

        const totalHutang =
          hutang !== undefined ? Number(hutang) : Number(hutangJatuhTempo || 0);
        isHargaKustom = effectiveHargaEmas !== acuan.hargaEmasPerGram;

        result = calculateZakatMaal(
          Number(rawAset),
          totalHutang,
          Boolean(haulTerpenuhi),
          effectiveHargaEmas
        );
      } else if (normalizedJenis === 'emas') {
        if (beratEmasGram === undefined) {
          return sendError(res, 'Input perhitungan zakat tidak valid', 400, null);
        }

        isHargaKustom = effectiveHargaEmas !== acuan.hargaEmasPerGram;
        result = calculateZakatEmas(
          Number(beratEmasGram),
          Boolean(haulTerpenuhi),
          effectiveHargaEmas
        );
      } else if (normalizedJenis === 'fitrah') {
        if (jumlahJiwa === undefined) {
          return sendError(res, 'Input perhitungan zakat tidak valid', 400, null);
        }

        isHargaKustom = effectiveHargaBeras !== acuan.hargaBerasPerKg;
        result = calculateZakatFitrah(Number(jumlahJiwa), effectiveHargaBeras);
      } else {
        return sendError(res, 'Input perhitungan zakat tidak valid', 400, null);
      }

      // Stateless: TIDAK menyimpan nominal harta/penghasilan pengguna ke database.
      return sendSuccess(
        res,
        'Perhitungan zakat berhasil dilakukan',
        {
          ...result,
          sumber_acuan: acuan.sumber_acuan,
          updated_at: acuan.updated_at,
          isHargaKustom,
        },
        200
      );
    } catch (err) {
      return next(err);
    }
  },
};

export default ZakatCalculatorController;
