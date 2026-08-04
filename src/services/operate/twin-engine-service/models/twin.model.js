const { Pool } = require("pg");
const pool = new Pool({ connectionString: process.env.POSTGRES_URL || "postgresql://postgres:postgres@localhost:5432/postgres" });

exports.insertState = async ({ id, asset_id, ts, values, kpis, status, metadata }) => {
  const query = `
    INSERT INTO twin_state (id, asset_id, ts, values, kpis, status, metadata)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING *;
  `;
  const res = await pool.query(query, [id, asset_id, ts, values, kpis, status, metadata]);
  return res.rows[0];
};

exports.getLatestState = async (assetId) => {
  const res = await pool.query(
    `SELECT * FROM twin_state WHERE asset_id = $1 ORDER BY ts DESC LIMIT 1`,
    [assetId]
  );
  return res.rows[0];
};

exports.getStateHistory = async (assetId) => {
  const res = await pool.query(
    `SELECT * FROM twin_state WHERE asset_id = $1 ORDER BY ts DESC`,
    [assetId]
  );
  return res.rows;
};

exports.getKpiHistory = async (assetId, limit = 100) => {
  const res = await pool.query(
    `SELECT ts, kpis, status, lifecycle_state
     FROM twin_state
     WHERE asset_id = $1
     ORDER BY ts DESC
     LIMIT $2`,
    [assetId, limit]
  );
  return res.rows;
};
