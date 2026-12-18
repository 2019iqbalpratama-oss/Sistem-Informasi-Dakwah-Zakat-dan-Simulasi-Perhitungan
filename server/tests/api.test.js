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

describe('Fase 0 & Fase 1 — Integrasi API Sistem, Auth Demo & Katalog Edukasi Fiqh', () => {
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
});
