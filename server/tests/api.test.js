import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../index.js';
import pool from '../src/config/database.js';
import { memoryCache } from '../src/utils/cache.js';

function assertStandardEnvelope(body) {
  const keys = Object.keys(body).sort();
  assert.deepEqual(keys, ['data', 'message', 'success']);
  assert.equal(typeof body.success, 'boolean');
  assert.equal(typeof body.message, 'string');
  assert.ok(body.data === null || typeof body.data === 'object');
}

describe('Fase 0, Fase 1 & Fase 2 — Integrasi API Sistem, Auth Demo, Edukasi & Panduan Doa', () => {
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
});
