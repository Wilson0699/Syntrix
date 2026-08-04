const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.POSTGRES_URL
});

exports.createUserTable = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      role VARCHAR(50) NOT NULL DEFAULT 'viewer',
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    );
  `);
};

exports.createUser = async (email, password_hash, role = "viewer") => {
  const result = await pool.query(
    `INSERT INTO users (email, password_hash, role) VALUES ($1, $2, $3) RETURNING *`,
    [email, password_hash, role]
  );
  return result.rows[0];
};

exports.findByEmail = async (email) => {
  const result = await pool.query(`SELECT * FROM users WHERE email = $1`, [email]);
  return result.rows[0];
};

exports.findById = async (id) => {
  const result = await pool.query(`SELECT * FROM users WHERE id = $1`, [id]);
  return result.rows[0];
};

exports.updatePassword = async (id, passwordHash) => {
  const result = await pool.query(
    `UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
    [passwordHash, id]
  );
  return result.rows[0];
};

exports.verifyEmail = async (userId) => {
  const result = await pool.query(
    `UPDATE users SET email_verified = TRUE, updated_at = NOW() WHERE id = $1 RETURNING *`,
    [userId]
  );
  return result.rows[0];
};

exports.updateLastLogin = async (id) => {
  await pool.query(`UPDATE users SET last_login_at = NOW() WHERE id = $1`, [id]);
};

// ── Password Reset Tokens ────────────────────────────────────────────────

exports.createResetToken = async (userId, token, expiresAt) => {
  const result = await pool.query(
    `INSERT INTO password_reset_tokens (user_id, token, expires_at) VALUES ($1, $2, $3) RETURNING *`,
    [userId, token, expiresAt]
  );
  return result.rows[0];
};

exports.findResetToken = async (token) => {
  const result = await pool.query(
    `SELECT * FROM password_reset_tokens WHERE token = $1 AND used = FALSE AND expires_at > NOW()`,
    [token]
  );
  return result.rows[0];
};

exports.markResetTokenUsed = async (id) => {
  await pool.query(`UPDATE password_reset_tokens SET used = TRUE WHERE id = $1`, [id]);
};

// ── Email Verification Tokens ────────────────────────────────────────────

exports.createVerificationToken = async (userId, token, expiresAt) => {
  const result = await pool.query(
    `INSERT INTO email_verification_tokens (user_id, token, expires_at) VALUES ($1, $2, $3) RETURNING *`,
    [userId, token, expiresAt]
  );
  return result.rows[0];
};

exports.findVerificationToken = async (token) => {
  const result = await pool.query(
    `SELECT * FROM email_verification_tokens WHERE token = $1 AND used = FALSE AND expires_at > NOW()`,
    [token]
  );
  return result.rows[0];
};

exports.markVerificationTokenUsed = async (id) => {
  await pool.query(`UPDATE email_verification_tokens SET used = TRUE WHERE id = $1`, [id]);
};
