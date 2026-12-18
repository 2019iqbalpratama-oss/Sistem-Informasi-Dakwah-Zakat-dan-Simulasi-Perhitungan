import pool from '../config/database.js';

export const UserModel = {
  async create({ nama, email, passwordHash }) {
    const normalizedEmail = email.trim().toLowerCase();
    const { rows } = await pool.query(
      `INSERT INTO users (nama, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, nama, email, role, created_at, updated_at`,
      [nama.trim(), normalizedEmail, passwordHash]
    );
    return rows[0];
  },

  async findByEmail(email) {
    const normalizedEmail = email.trim().toLowerCase();
    const { rows } = await pool.query(
      `SELECT id, nama, email, password_hash, role, created_at, updated_at
       FROM users
       WHERE email = $1
       LIMIT 1`,
      [normalizedEmail]
    );
    return rows[0] || null;
  },

  async findById(id) {
    const { rows } = await pool.query(
      `SELECT id, nama, email, password_hash, role, created_at, updated_at
       FROM users
       WHERE id = $1
       LIMIT 1`,
      [id]
    );
    return rows[0] || null;
  },

  async updateProfile(id, { nama, email }) {
    const updates = [];
    const values = [];
    let paramIndex = 1;

    if (typeof nama === 'string' && nama.trim().length > 0) {
      updates.push(`nama = $${paramIndex}`);
      values.push(nama.trim());
      paramIndex += 1;
    }

    if (typeof email === 'string' && email.trim().length > 0) {
      updates.push(`email = $${paramIndex}`);
      values.push(email.trim().toLowerCase());
      paramIndex += 1;
    }

    updates.push('updated_at = NOW()');
    values.push(id);

    const { rows } = await pool.query(
      `UPDATE users
       SET ${updates.join(', ')}
       WHERE id = $${paramIndex}
       RETURNING id, nama, email, role, created_at, updated_at`,
      values
    );
    return rows[0] || null;
  },

  async updatePassword(id, passwordHash) {
    const { rows } = await pool.query(
      `UPDATE users
       SET password_hash = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING id, updated_at`,
      [passwordHash, id]
    );
    return rows[0] || null;
  },

  async revokeToken({ jti, userId, expiresAt }) {
    await pool.query(
      `INSERT INTO revoked_tokens (jti, user_id, expires_at)
       VALUES ($1, $2, $3)
       ON CONFLICT (jti) DO NOTHING`,
      [jti, userId, expiresAt]
    );
  },

  async isTokenRevoked(jti) {
    if (!jti) {
      return false;
    }
    const { rows } = await pool.query(
      `SELECT 1
       FROM revoked_tokens
       WHERE jti = $1 AND expires_at > NOW()
       LIMIT 1`,
      [jti]
    );
    return rows.length > 0;
  },
};

export default UserModel;
