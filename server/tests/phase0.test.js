import { describe, it, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../index.js';
import pool from '../src/config/database.js';

function assertStandardEnvelope(body) {
  const keys = Object.keys(body).sort();
  assert.deepEqual(keys, ['data', 'message', 'success']);
  assert.equal(typeof body.success, 'boolean');
  assert.equal(typeof body.message, 'string');
  assert.ok(body.data === null || typeof body.data === 'object');
}

const uniqueEmail = `test.fase0.${Date.now()}@example.com`;
const initialPassword = 'Password123!';
const updatedPassword = 'NewPassword456!';
let accessToken = '';

describe('Fase 0 — Health, Auth JWT HS256 & Profile API', () => {
  after(async () => {
    await pool.query('DELETE FROM users WHERE email = $1', [uniqueEmail]);
    await pool.end();
  });

  it('GET /api/v1/health mengembalikan 200 OK dengan status database connected', async () => {
    const res = await request(app).get('/api/v1/health');
    assert.equal(res.status, 200);
    assertStandardEnvelope(res.body);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.status, 'ok');
    assert.equal(res.body.data.database, 'connected');
    assert.equal(res.body.data.version, '1.0.0');
    assert.ok(typeof res.body.data.timestamp === 'string');
  });

  it('POST /api/v1/auth/register menolak payload tidak valid (400)', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ nama: 'Ab', email: 'bukan-email', password: '123' });

    assert.equal(res.status, 400);
    assertStandardEnvelope(res.body);
    assert.equal(res.body.success, false);
    assert.equal(res.body.data, null);
  });

  it('POST /api/v1/auth/register mendaftarkan pengguna baru (201) dan sanitasi input HTML', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        nama: '<b>Ahmad Fauzi</b>',
        email: uniqueEmail,
        password: initialPassword,
      });

    assert.equal(res.status, 201);
    assertStandardEnvelope(res.body);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.user.nama, 'Ahmad Fauzi');
    assert.equal(res.body.data.user.email, uniqueEmail);
    assert.ok(Number.isInteger(res.body.data.user.id));
    assert.ok(res.body.data.user.createdAt);
  });

  it('POST /api/v1/auth/register menolak email duplikat (409)', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        nama: 'Ahmad Duplikat',
        email: uniqueEmail,
        password: initialPassword,
      });

    assert.equal(res.status, 409);
    assertStandardEnvelope(res.body);
    assert.equal(res.body.success, false);
    assert.equal(res.body.data, null);
  });

  it('POST /api/v1/auth/login menolak kata sandi salah (401)', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: uniqueEmail, password: 'WrongPassword!' });

    assert.equal(res.status, 401);
    assertStandardEnvelope(res.body);
    assert.equal(res.body.success, false);
  });

  it('POST /api/v1/auth/login berhasil menghasilkan Bearer JWT HS256 (200)', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: uniqueEmail, password: initialPassword });

    assert.equal(res.status, 200);
    assertStandardEnvelope(res.body);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.tokenType, 'Bearer');
    assert.equal(res.body.data.algorithm, 'HS256');
    assert.ok(res.body.data.accessToken.split('.').length === 3);
    assert.equal(res.body.data.user.email, uniqueEmail);

    accessToken = res.body.data.accessToken;
  });

  it('GET /api/v1/profile menolak permintaan tanpa token (401)', async () => {
    const res = await request(app).get('/api/v1/profile');
    assert.equal(res.status, 401);
    assertStandardEnvelope(res.body);
    assert.equal(res.body.success, false);
  });

  it('GET /api/v1/profile mengembalikan profil pengguna terautentikasi (200)', async () => {
    const res = await request(app)
      .get('/api/v1/profile')
      .set('Authorization', `Bearer ${accessToken}`);

    assert.equal(res.status, 200);
    assertStandardEnvelope(res.body);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.user.nama, 'Ahmad Fauzi');
    assert.equal(res.body.data.user.email, uniqueEmail);
    assert.ok(res.body.data.user.createdAt);
    assert.ok(res.body.data.user.updatedAt);
  });

  it('PUT /api/v1/profile memperbarui nama pengguna (200)', async () => {
    const res = await request(app)
      .put('/api/v1/profile')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ nama: 'Ahmad Fauzi Updated' });

    assert.equal(res.status, 200);
    assertStandardEnvelope(res.body);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.user.nama, 'Ahmad Fauzi Updated');
  });

  it('PUT /api/v1/profile/password memperbarui kata sandi pengguna (200)', async () => {
    const res = await request(app)
      .put('/api/v1/profile/password')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        currentPassword: initialPassword,
        newPassword: updatedPassword,
        confirmNewPassword: updatedPassword,
      });

    assert.equal(res.status, 200);
    assertStandardEnvelope(res.body);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data, null);
  });

  it('POST /api/v1/auth/logout mencabut token dan menolak pemakaian ulang (200 -> 401)', async () => {
    const logoutRes = await request(app)
      .post('/api/v1/auth/logout')
      .set('Authorization', `Bearer ${accessToken}`);

    assert.equal(logoutRes.status, 200);
    assertStandardEnvelope(logoutRes.body);
    assert.equal(logoutRes.body.success, true);
    assert.equal(logoutRes.body.data, null);

    const afterLogoutRes = await request(app)
      .get('/api/v1/profile')
      .set('Authorization', `Bearer ${accessToken}`);

    assert.equal(afterLogoutRes.status, 401);
    assertStandardEnvelope(afterLogoutRes.body);
    assert.equal(afterLogoutRes.body.success, false);
  });

  it('POST /api/v1/auth/login berhasil menggunakan kata sandi baru (200)', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: uniqueEmail, password: updatedPassword });

    assert.equal(res.status, 200);
    assertStandardEnvelope(res.body);
    assert.equal(res.body.success, true);
  });

  it('Route tidak dikenal mengembalikan 404 dengan format standar', async () => {
    const res = await request(app).get('/api/v1/tidak-ada');
    assert.equal(res.status, 404);
    assertStandardEnvelope(res.body);
    assert.equal(res.body.success, false);
    assert.equal(res.body.data, null);
  });
});
