import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../index.js';
import pool from '../src/config/database.js';
import { memoryCache } from '../src/utils/cache.js';
import { assertProductionJwtSecret } from '../src/utils/auth.js';

function assertStandardEnvelope(body) {
  const keys = Object.keys(body).sort();
  assert.deepEqual(keys, ['data', 'message', 'success']);
  assert.equal(typeof body.success, 'boolean');
  assert.equal(typeof body.message, 'string');
  assert.ok(body.data === null || typeof body.data === 'object');
}

describe('Fase 0–5 — Integrasi API Lengkap (20 Endpoint, Hardening OWASP & OpenAPI v2.0.0)', () => {
  before(() => {
    memoryCache.clear();
  });

  after(async () => {
    memoryCache.clear();
    await pool.end();
  });

  // =========================================================================
  // FASE 0: Health, 404, & Akun Demo Auth JWT
  // =========================================================================
  it('GET /api/v1/health mengembalikan 200 OK dan koneksi database aktif', async () => {
    const res = await request(app).get('/api/v1/health');
    assert.equal(res.status, 200);
    assertStandardEnvelope(res.body);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.status, 'ok');
    assert.equal(res.body.data.database, 'connected');
  });

  it('GET /api/v1/endpoint-tidak-ada mengembalikan 404 dengan format error standar', async () => {
    const res = await request(app).get('/api/v1/endpoint-tidak-ada');
    assert.equal(res.status, 404);
    assertStandardEnvelope(res.body);
    assert.equal(res.body.success, false);
    assert.equal(res.body.data, null);
  });

  it('Akun demo zahra@sakinahzakat.id dapat login, mengakses profil, lalu logout', async () => {
    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'zahra@sakinahzakat.id',
        password: 'Password123!',
      });

    assert.equal(loginRes.status, 200);
    assertStandardEnvelope(loginRes.body);
    assert.equal(loginRes.body.success, true);
    assert.equal(loginRes.body.data.tokenType, 'Bearer');
    assert.equal(loginRes.body.data.algorithm, 'HS256');
    assert.equal(loginRes.body.data.user.email, 'zahra@sakinahzakat.id');

    const token = loginRes.body.data.accessToken;

    const profileRes = await request(app)
      .get('/api/v1/profile')
      .set('Authorization', `Bearer ${token}`);

    assert.equal(profileRes.status, 200);
    assertStandardEnvelope(profileRes.body);
    assert.equal(profileRes.body.data.user.email, 'zahra@sakinahzakat.id');

    const logoutRes = await request(app)
      .post('/api/v1/auth/logout')
      .set('Authorization', `Bearer ${token}`);

    assert.equal(logoutRes.status, 200);
    assertStandardEnvelope(logoutRes.body);
    assert.equal(logoutRes.body.data, null);
  });

  // =========================================================================
  // FASE 1: Katalog Edukasi, X-Cache MISS/HIT, 8 Mustahik & Detail Slug
  // =========================================================================
  it('GET /api/v1/edukasi mengembalikan 5 artikel ensiklopedia dengan header X-Cache MISS lalu HIT', async () => {
    memoryCache.clear();

    const firstRes = await request(app).get('/api/v1/edukasi');
    assert.equal(firstRes.status, 200);
    assert.equal(firstRes.headers['x-cache'], 'MISS');
    assertStandardEnvelope(firstRes.body);
    assert.equal(firstRes.body.success, true);
    assert.equal(firstRes.body.data.total, 5);
    assert.equal(firstRes.body.data.kategori, 'semua');
    assert.equal(firstRes.body.data.items.length, 5);

    const firstItem = firstRes.body.data.items[0];
    assert.ok(firstItem.slug);
    assert.ok(firstItem.isi_dalil_arab);
    assert.ok(firstItem.dalil_latin);
    assert.ok(firstItem.terjemahan);
    assert.ok(firstItem.deskripsi);
    assert.ok(firstItem.sumber_rujukan);

    const secondRes = await request(app).get('/api/v1/edukasi');
    assert.equal(secondRes.status, 200);
    assert.equal(secondRes.headers['x-cache'], 'HIT');
    assertStandardEnvelope(secondRes.body);
    assert.equal(secondRes.body.data.total, 5);
  });

  it('GET /api/v1/edukasi?kategori=Zakat Fitrah memfilter artikel dan mengaktifkan X-Cache', async () => {
    const firstRes = await request(app)
      .get('/api/v1/edukasi')
      .query({ kategori: 'Zakat Fitrah' });

    assert.equal(firstRes.status, 200);
    assert.equal(firstRes.headers['x-cache'], 'MISS');
    assertStandardEnvelope(firstRes.body);
    assert.equal(firstRes.body.data.kategori, 'Zakat Fitrah');
    assert.equal(firstRes.body.data.total, 1);
    assert.equal(firstRes.body.data.items[0].slug, 'zakat-fitrah-penyucian-jiwa-ramadhan');

    const secondRes = await request(app)
      .get('/api/v1/edukasi')
      .query({ kategori: 'Zakat Fitrah' });

    assert.equal(secondRes.status, 200);
    assert.equal(secondRes.headers['x-cache'], 'HIT');
  });

  it('GET /api/v1/edukasi/mustahik mengembalikan dalil_utama QS. At-Taubah: 60 dan 8 golongan asnaf (cached)', async () => {
    const firstRes = await request(app).get('/api/v1/edukasi/mustahik');
    assert.equal(firstRes.status, 200);
    assert.equal(firstRes.headers['x-cache'], 'MISS');
    assertStandardEnvelope(firstRes.body);
    assert.equal(firstRes.body.success, true);
    assert.equal(firstRes.body.data.total, 8);
    assert.equal(firstRes.body.data.dalil_utama.surat, 'QS. At-Taubah: 60');
    assert.ok(firstRes.body.data.dalil_utama.isi_dalil_arab);
    assert.ok(firstRes.body.data.dalil_utama.dalil_latin);
    assert.ok(firstRes.body.data.dalil_utama.terjemahan);

    const names = firstRes.body.data.items.map((item) => item.judul);
    assert.deepEqual(names, [
      'Fakir',
      'Miskin',
      'Amil',
      'Mualaf',
      'Riqab',
      'Gharimin',
      'Fisabilillah',
      'Ibnu Sabil',
    ]);

    const secondRes = await request(app).get('/api/v1/edukasi/mustahik');
    assert.equal(secondRes.status, 200);
    assert.equal(secondRes.headers['x-cache'], 'HIT');
  });

  it('GET /api/v1/edukasi/:slug mengembalikan detail artikel valid (200) dan 404 untuk slug tidak ditemukan', async () => {
    const detailRes = await request(app).get('/api/v1/edukasi/pengertian-dan-hikmah-zakat');
    assert.equal(detailRes.status, 200);
    assert.equal(detailRes.headers['x-cache'], 'MISS');
    assertStandardEnvelope(detailRes.body);
    assert.equal(detailRes.body.success, true);
    assert.equal(detailRes.body.data.item.slug, 'pengertian-dan-hikmah-zakat');
    assert.ok(detailRes.body.data.item.isi_dalil_arab.length > 0);
    assert.ok(detailRes.body.data.item.sumber_rujukan.includes('At-Taubah'));

    const cachedDetailRes = await request(app).get('/api/v1/edukasi/pengertian-dan-hikmah-zakat');
    assert.equal(cachedDetailRes.status, 200);
    assert.equal(cachedDetailRes.headers['x-cache'], 'HIT');

    const notFoundRes = await request(app).get('/api/v1/edukasi/slug-tidak-terdaftar-404');
    assert.equal(notFoundRes.status, 404);
    assertStandardEnvelope(notFoundRes.body);
    assert.equal(notFoundRes.body.success, false);
    assert.equal(notFoundRes.body.data, null);
  });

  // =========================================================================
  // FASE 2: Panduan Tata Cara, Niat & Doa Zakat (12 Item + 8 Path Audio)
  // =========================================================================
  it('GET /api/v1/panduan mengembalikan 12 item terkelompok (4 tata_cara, 5 niat, 3 doa) & X-Cache', async () => {
    memoryCache.clear();

    const firstRes = await request(app).get('/api/v1/panduan');
    assert.equal(firstRes.status, 200);
    assert.equal(firstRes.headers['x-cache'], 'MISS');
    assertStandardEnvelope(firstRes.body);
    assert.equal(firstRes.body.success, true);
    assert.equal(firstRes.body.data.total, 12);
    assert.equal(firstRes.body.data.filter_jenis, 'semua');
    assert.equal(firstRes.body.data.items.length, 12);

    const { grouped } = firstRes.body.data;
    assert.equal(grouped.tata_cara.length, 4);
    assert.equal(grouped.niat.length, 5);
    assert.equal(grouped.doa.length, 3);

    for (const step of grouped.tata_cara) {
      assert.equal(step.audio_url, null);
      assert.ok(Array.isArray(step.langkah) && step.langkah.length > 0);
    }

    const secondRes = await request(app).get('/api/v1/panduan');
    assert.equal(secondRes.status, 200);
    assert.equal(secondRes.headers['x-cache'], 'HIT');
  });

  it('GET /api/v1/panduan?jenis=tata_cara memfilter hasil dan menolak ?jenis tidak valid (400)', async () => {
    const validRes = await request(app)
      .get('/api/v1/panduan')
      .query({ jenis: 'tata_cara' });

    assert.equal(validRes.status, 200);
    assertStandardEnvelope(validRes.body);
    assert.equal(validRes.body.data.total, 4);
    assert.equal(validRes.body.data.filter_jenis, 'tata_cara');
    assert.equal(validRes.body.data.grouped.tata_cara.length, 4);
    assert.equal(validRes.body.data.grouped.niat.length, 0);
    assert.equal(validRes.body.data.grouped.doa.length, 0);

    const invalidRes = await request(app)
      .get('/api/v1/panduan')
      .query({ jenis: 'tidak_valid' });

    assert.equal(invalidRes.status, 400);
    assertStandardEnvelope(invalidRes.body);
    assert.equal(invalidRes.body.success, false);
    assert.equal(invalidRes.body.data, null);
  });

  it('GET /api/v1/panduan/niat mengembalikan 5 bacaan niat dengan 5 path audio konsisten', async () => {
    const res = await request(app).get('/api/v1/panduan/niat');
    assert.equal(res.status, 200);
    assertStandardEnvelope(res.body);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.total, 5);
    assert.equal(res.body.data.items.length, 5);

    const audioPaths = res.body.data.items.map((item) => item.audio_url);
    assert.deepEqual(audioPaths, [
      '/audio/niat-zakat-fitrah-diri.mp3',
      '/audio/niat-zakat-fitrah-keluarga.mp3',
      '/audio/niat-zakat-fitrah-istri.mp3',
      '/audio/niat-zakat-maal.mp3',
      '/audio/niat-zakat-penghasilan.mp3',
    ]);

    for (const item of res.body.data.items) {
      assert.ok(item.arab.length > 0);
      assert.ok(item.latin.length > 0);
      assert.ok(item.terjemahan.length > 0);
    }
  });

  it('GET /api/v1/panduan/doa mengembalikan 3 bacaan doa dengan 3 path audio konsisten', async () => {
    const res = await request(app).get('/api/v1/panduan/doa');
    assert.equal(res.status, 200);
    assertStandardEnvelope(res.body);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.total, 3);
    assert.equal(res.body.data.items.length, 3);

    const audioPaths = res.body.data.items.map((item) => item.audio_url);
    assert.deepEqual(audioPaths, [
      '/audio/doa-muzaki.mp3',
      '/audio/doa-mustahik.mp3',
      '/audio/doa-keberkahan-nabawi.mp3',
    ]);

    for (const item of res.body.data.items) {
      assert.ok(item.arab.length > 0);
      assert.ok(item.latin.length > 0);
      assert.ok(item.terjemahan.length > 0);
    }
  });

  it('GET /api/v1/panduan/:id memvalidasi integer positif (400), 404 jika tidak ada, dan 200 jika valid', async () => {
    const listRes = await request(app).get('/api/v1/panduan');
    const sampleId = listRes.body.data.items[0].id;

    const validRes = await request(app).get(`/api/v1/panduan/${sampleId}`);
    assert.equal(validRes.status, 200);
    assertStandardEnvelope(validRes.body);
    assert.equal(validRes.body.success, true);
    assert.equal(validRes.body.data.item.id, sampleId);

    const invalidStrRes = await request(app).get('/api/v1/panduan/bukan-angka');
    assert.equal(invalidStrRes.status, 400);
    assertStandardEnvelope(invalidStrRes.body);
    assert.equal(invalidStrRes.body.success, false);
    assert.equal(invalidStrRes.body.data, null);

    const invalidNegRes = await request(app).get('/api/v1/panduan/0');
    assert.equal(invalidNegRes.status, 400);
    assertStandardEnvelope(invalidNegRes.body);
    assert.equal(invalidNegRes.body.success, false);

    const notFoundRes = await request(app).get('/api/v1/panduan/999999');
    assert.equal(notFoundRes.status, 404);
    assertStandardEnvelope(notFoundRes.body);
    assert.equal(notFoundRes.body.success, false);
    assert.equal(notFoundRes.body.data, null);
  });

  // =========================================================================
  // FASE 3: Engine Kalkulator Zakat Interaktif & master_nisab
  // =========================================================================
  it('GET /api/v1/kalkulator/nisab mengembalikan acuan terkunci BAZNAS + sumber_acuan & updated_at', async () => {
    memoryCache.clear();

    const res = await request(app).get('/api/v1/kalkulator/nisab');
    assert.equal(res.status, 200);
    assertStandardEnvelope(res.body);
    assert.equal(res.body.success, true);

    const { data } = res.body;
    assert.equal(data.emas.nisabGram, 85);
    assert.equal(data.emas.hargaPerGram, 1_400_000);
    assert.equal(data.emas.nisabTahunan, 119_000_000);
    assert.equal(data.emas.nisabBulanan, 9_916_667);
    assert.equal(data.emas.kadar, 0.025);
    assert.equal(data.fitrah.takaranKg, 2.5);
    assert.equal(data.fitrah.takaranLiter, 3.5);
    assert.equal(data.fitrah.hargaBerasPerKg, 15_000);
    assert.equal(data.fitrah.nominalPerJiwa, 37_500);
    assert.ok(typeof data.sumber_acuan === 'string' && data.sumber_acuan.includes('BAZNAS'));
    assert.ok(typeof data.updated_at === 'string' && data.updated_at.length > 0);
  });

  it('POST /api/v1/kalkulator/hitung menghitung Penghasilan, Maal (termasuk harga kustom), Emas & Fitrah secara stateless', async () => {
    const { rows: beforeRows } = await pool.query('SELECT COUNT(*)::int AS total FROM simulasi_zakat');

    // Penghasilan tepat nisab bulanan (P-01)
    const p1 = await request(app).post('/api/v1/kalkulator/hitung').send({
      jenis: 'penghasilan',
      periode: 'bulanan',
      pendapatan: 9_916_667,
      pengeluaran: 0,
    });
    assert.equal(p1.status, 200);
    assertStandardEnvelope(p1.body);
    assert.equal(p1.body.data.wajibZakat, true);
    assert.equal(p1.body.data.nominalZakat, 247_917);
    assert.equal(p1.body.data.isHargaKustom, false);
    assert.ok(p1.headers['ratelimit-limit'] || p1.headers['ratelimit']);

    // Penghasilan dengan pengeluaran & alias hutangJatuhTempo (paritas FE <-> BE, P-04)
    const p4Pengeluaran = await request(app).post('/api/v1/kalkulator/hitung').send({
      jenis: 'penghasilan',
      periode: 'bulanan',
      pendapatan: 12_000_000,
      pengeluaran: 3_000_000,
    });
    assert.equal(p4Pengeluaran.status, 200);
    assert.equal(p4Pengeluaran.body.data.wajibZakat, false);
    assert.equal(p4Pengeluaran.body.data.nominalZakat, 0);

    const p4Alias = await request(app).post('/api/v1/kalkulator/hitung').send({
      jenis: 'penghasilan',
      periode: 'bulanan',
      nominal: 12_000_000,
      hutangJatuhTempo: 3_000_000,
    });
    assert.equal(p4Alias.status, 200);
    assert.equal(p4Alias.body.data.wajibZakat, false);
    assert.equal(p4Alias.body.data.nominalZakat, 0);

    // Maal dengan harga emas kustom Rp1.500.000/gr (M-06)
    const m6 = await request(app).post('/api/v1/kalkulator/hitung').send({
      jenis: 'maal',
      aset: 127_500_000,
      hutang: 0,
      haulTerpenuhi: true,
      hargaEmas: 1_500_000,
    });
    assert.equal(m6.status, 200);
    assertStandardEnvelope(m6.body);
    assert.equal(m6.body.data.wajibZakat, true);
    assert.equal(m6.body.data.nominalZakat, 3_187_500);
    assert.equal(m6.body.data.isHargaKustom, true);

    // Maal haul false (M-03)
    const m3 = await request(app).post('/api/v1/kalkulator/hitung').send({
      jenis: 'maal',
      aset: 150_000_000,
      hutang: 0,
      haulTerpenuhi: false,
    });
    assert.equal(m3.status, 200);
    assert.equal(m3.body.data.wajibZakat, false);
    assert.equal(m3.body.data.nominalZakat, 0);

    // Fitrah 3 jiwa beras ganjil Rp14.333/kg (F-04) & 0 jiwa (F-01)
    const f4 = await request(app).post('/api/v1/kalkulator/hitung').send({
      jenis: 'fitrah',
      jumlahJiwa: 3,
      hargaBeras: 14_333,
    });
    assert.equal(f4.status, 200);
    assert.equal(f4.body.data.wajibZakat, true);
    assert.equal(f4.body.data.nominalZakat, 107_499);
    assert.equal(f4.body.data.isHargaKustom, true);

    const f1 = await request(app).post('/api/v1/kalkulator/hitung').send({
      jenis: 'fitrah',
      jumlahJiwa: 0,
    });
    assert.equal(f1.status, 200);
    assert.equal(f1.body.data.wajibZakat, false);
    assert.equal(f1.body.data.nominalZakat, 0);

    // Emas 85 gram
    const emas = await request(app).post('/api/v1/kalkulator/hitung').send({
      jenis: 'emas',
      beratEmasGram: 85,
      haulTerpenuhi: true,
    });
    assert.equal(emas.status, 200);
    assert.equal(emas.body.data.wajibZakat, true);
    assert.equal(emas.body.data.nominalZakat, 2_975_000);

    // Pastikan stateless: tidak menyimpan nominal pengguna ke database
    const { rows: afterRows } = await pool.query('SELECT COUNT(*)::int AS total FROM simulasi_zakat');
    assert.equal(afterRows[0].total, beforeRows[0].total);
  });

  it('POST /api/v1/kalkulator/hitung menolak payload tidak valid dengan 400 Bad Request', async () => {
    const invalidJenis = await request(app).post('/api/v1/kalkulator/hitung').send({
      jenis: 'kripto',
      aset: 100_000_000,
    });
    assert.equal(invalidJenis.status, 400);
    assertStandardEnvelope(invalidJenis.body);
    assert.equal(invalidJenis.body.success, false);
    assert.equal(invalidJenis.body.data, null);

    const negativeValue = await request(app).post('/api/v1/kalkulator/hitung').send({
      jenis: 'penghasilan',
      pendapatan: -5_000_000,
    });
    assert.equal(negativeValue.status, 400);
    assertStandardEnvelope(negativeValue.body);
    assert.equal(negativeValue.body.success, false);

    const missingFields = await request(app).post('/api/v1/kalkulator/hitung').send({
      jenis: 'fitrah',
    });
    assert.equal(missingFields.status, 400);
    assertStandardEnvelope(missingFields.body);
    assert.equal(missingFields.body.success, false);
  });

  // =========================================================================
  // FASE 4: FAQ Kontemporer (22 Item), Pencarian GIN FTS & 8 Rujukan Fiqh
  // =========================================================================
  it('GET /api/v1/faq mengembalikan 22 pertanyaan dalam 4 kategori dengan X-Cache MISS -> HIT', async () => {
    memoryCache.clear();

    const firstRes = await request(app).get('/api/v1/faq');
    assert.equal(firstRes.status, 200);
    assert.equal(firstRes.headers['x-cache'], 'MISS');
    assertStandardEnvelope(firstRes.body);
    assert.equal(firstRes.body.success, true);
    assert.equal(firstRes.body.data.total, 22);
    assert.equal(firstRes.body.data.items.length, 22);
    assert.ok(firstRes.body.data.items[0].pertanyaan);
    assert.ok(firstRes.body.data.items[0].jawaban);
    assert.ok(firstRes.body.data.items[0].rujukan_dalil);

    const secondRes = await request(app).get('/api/v1/faq');
    assert.equal(secondRes.status, 200);
    assert.equal(secondRes.headers['x-cache'], 'HIT');

    const bisnisRes = await request(app)
      .get('/api/v1/faq')
      .query({ kategori: 'Bisnis Modern' });
    assert.equal(bisnisRes.status, 200);
    assert.equal(bisnisRes.body.data.total, 5);
    for (const item of bisnisRes.body.data.items) {
      assert.equal(item.kategori, 'Bisnis Modern');
    }
  });

  it('GET /api/v1/faq/kategori mengembalikan 4 kategori dengan distribusi 6/6/5/5 (total 22)', async () => {
    const res = await request(app).get('/api/v1/faq/kategori');
    assert.equal(res.status, 200);
    assertStandardEnvelope(res.body);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.total, 4);

    const byNama = Object.fromEntries(
      res.body.data.items.map((item) => [item.nama, item.jumlah])
    );
    assert.deepEqual(byNama, {
      'Zakat Profesi': 6,
      'Harta Simpanan': 6,
      'Bisnis Modern': 5,
      Mustahik: 5,
    });
  });

  it('GET /api/v1/faq/search mendukung FTS + ILIKE case-insensitive, filter kategori, empty state & validasi 400', async () => {
    const kriptoLower = await request(app).get('/api/v1/faq/search').query({ q: 'kripto' });
    const kriptoUpper = await request(app).get('/api/v1/faq/search').query({ q: 'KRIPTO' });
    assert.equal(kriptoLower.status, 200);
    assert.equal(kriptoUpper.status, 200);
    assertStandardEnvelope(kriptoLower.body);
    assert.ok(kriptoLower.body.data.total >= 1);
    assert.equal(kriptoLower.body.data.total, kriptoUpper.body.data.total);

    for (const keyword of ['saham', 'KPR', 'emas', 'THR', 'online']) {
      const res = await request(app).get('/api/v1/faq/search').query({ q: keyword });
      assert.equal(res.status, 200);
      assert.ok(
        res.body.data.total >= 1,
        `Kata kunci '${keyword}' seharusnya menemukan minimal 1 FAQ`
      );
    }

    const filteredRes = await request(app)
      .get('/api/v1/faq/search')
      .query({ q: 'zakat', kategori: 'Mustahik' });
    assert.equal(filteredRes.status, 200);
    assert.ok(filteredRes.body.data.total >= 1);
    for (const item of filteredRes.body.data.items) {
      assert.equal(item.kategori, 'Mustahik');
    }

    const emptyRes = await request(app).get('/api/v1/faq/search').query({ q: 'tidakada123' });
    assert.equal(emptyRes.status, 200);
    assertStandardEnvelope(emptyRes.body);
    assert.equal(emptyRes.body.data.total, 0);
    assert.deepEqual(emptyRes.body.data.items, []);

    const invalidShort = await request(app).get('/api/v1/faq/search').query({ q: 'a' });
    assert.equal(invalidShort.status, 400);
    assertStandardEnvelope(invalidShort.body);
    assert.equal(invalidShort.body.success, false);
    assert.equal(invalidShort.body.data, null);
  });

  it('GET /api/v1/faq/rujukan mengembalikan 8 rujukan kitab fiqh, Fatwa MUI & regulasi RI', async () => {
    const res = await request(app).get('/api/v1/faq/rujukan');
    assert.equal(res.status, 200);
    assertStandardEnvelope(res.body);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.total, 8);
    assert.equal(res.body.data.items.length, 8);

    const kodes = res.body.data.items.map((item) => item.kode);
    assert.ok(kodes.includes('FATWA-MUI-03-2003'));
    assert.ok(kodes.includes('UU-23-2011'));
    assert.ok(kodes.includes('PMA-52-2014'));
    assert.ok(kodes.includes('KITAB-FIQH-ZAKAT-QARADHAWI'));
  });

  // =========================================================================
  // FASE 5: OpenAPI v2.0.0 Docs, Hardening OWASP (Helmet, RateLimit, JWT Guard)
  // =========================================================================
  it('GET /api/v1/docs menyajikan OpenAPI 3.0.3 v2.0.0 lengkap 20 endpoint + bearerAuth & servers', async () => {
    const res = await request(app).get('/api/v1/docs');
    assert.equal(res.status, 200);
    assertStandardEnvelope(res.body);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.version, '2.0.0');
    assert.equal(res.body.data.openapiVersion, '3.0.3');
    assert.equal(res.body.data.basePath, '/api/v1');
    assert.equal(res.body.data.totalEndpoints, 20);
    assert.ok(res.body.data.endpoints.length >= 20);

    const spec = res.body.data.openapi;
    assert.equal(spec.openapi, '3.0.3');
    assert.equal(spec.info.version, '2.0.0');
    assert.ok(spec.components?.securitySchemes?.bearerAuth?.scheme === 'bearer');
    assert.ok(Array.isArray(spec.servers) && spec.servers.length >= 2);
    assert.ok(spec.paths['/health']);
    assert.ok(spec.paths['/auth/register']);
    assert.ok(spec.paths['/auth/login']);
    assert.ok(spec.paths['/auth/logout']);
    assert.ok(spec.paths['/profile']?.get && spec.paths['/profile']?.put);
    assert.ok(spec.paths['/profile/password']);
    assert.ok(spec.paths['/edukasi'] && spec.paths['/edukasi/mustahik'] && spec.paths['/edukasi/{slug}']);
    assert.ok(spec.paths['/panduan'] && spec.paths['/panduan/niat'] && spec.paths['/panduan/doa'] && spec.paths['/panduan/{id}']);
    assert.ok(spec.paths['/kalkulator/nisab'] && spec.paths['/kalkulator/hitung']);
    assert.ok(spec.paths['/faq'] && spec.paths['/faq/search'] && spec.paths['/faq/kategori'] && spec.paths['/faq/rujukan']);
    assert.ok(spec.paths['/docs']);

    const rawRes = await request(app).get('/api/v1/docs/openapi.json');
    assert.equal(rawRes.status, 200);
    assert.equal(rawRes.body.openapi, '3.0.3');
    assert.equal(rawRes.body.info.version, '2.0.0');
  });

  it('Hardening OWASP: header Helmet (x-content-type-options), RateLimit header & penolakan JWT_SECRET default di production', async () => {
    const res = await request(app).get('/api/v1/health');
    assert.equal(res.status, 200);
    assert.equal(res.headers['x-content-type-options'], 'nosniff');
    assert.equal(res.headers['x-powered-by'], undefined);
    assert.ok(res.headers['ratelimit'] || res.headers['ratelimit-limit']);

    assert.throws(
      () =>
        assertProductionJwtSecret(
          'dev_sakinah_zakat_jwt_secret_key_change_in_production',
          'production'
        ),
      /JWT_SECRET/
    );

    assert.throws(
      () => assertProductionJwtSecret('terlalu-pendek', 'production'),
      /JWT_SECRET/
    );

    assert.equal(
      assertProductionJwtSecret(
        'prod_random_secure_secret_key_with_more_than_32_characters_2026',
        'production'
      ),
      true
    );
  });

  it('Alur lengkap Auth + Profil JWT Fase 5 (register -> login -> get/put profile -> put password -> logout -> 401)', async () => {
    const testEmail = `smoke.fase5.${Date.now()}@example.com`;
    try {
      const regRes = await request(app).post('/api/v1/auth/register').send({
        nama: 'Smoke Test Fase 5',
        email: testEmail,
        password: 'Password123!',
      });
      assert.equal(regRes.status, 201);

      const loginRes = await request(app).post('/api/v1/auth/login').send({
        email: testEmail,
        password: 'Password123!',
      });
      assert.equal(loginRes.status, 200);
      const token = loginRes.body.data.accessToken;

      const getRes = await request(app)
        .get('/api/v1/profile')
        .set('Authorization', `Bearer ${token}`);
      assert.equal(getRes.status, 200);
      assert.equal(getRes.body.data.user.email, testEmail);

      const putRes = await request(app)
        .put('/api/v1/profile')
        .set('Authorization', `Bearer ${token}`)
        .send({ nama: 'Smoke Test Fase 5 Updated' });
      assert.equal(putRes.status, 200);
      assert.equal(putRes.body.data.user.nama, 'Smoke Test Fase 5 Updated');

      const pwdRes = await request(app)
        .put('/api/v1/profile/password')
        .set('Authorization', `Bearer ${token}`)
        .send({
          currentPassword: 'Password123!',
          newPassword: 'PasswordBaru456!',
          confirmNewPassword: 'PasswordBaru456!',
        });
      assert.equal(pwdRes.status, 200);

      const logoutRes = await request(app)
        .post('/api/v1/auth/logout')
        .set('Authorization', `Bearer ${token}`);
      assert.equal(logoutRes.status, 200);

      const revokedRes = await request(app)
        .get('/api/v1/profile')
        .set('Authorization', `Bearer ${token}`);
      assert.equal(revokedRes.status, 401);
    } finally {
      await pool.query('DELETE FROM users WHERE email = $1', [testEmail]);
    }
  });
});
