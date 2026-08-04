const { Pool } = require("pg");
const pool = new Pool({ connectionString: process.env.POSTGRES_URL || "postgresql://postgres:postgres@localhost:5432/postgres" });

exports.getLatestTelemetryForAsset = async (assetId) => {
  const query = `
    SELECT signal_id, value, status, ts
    FROM telemetry
    WHERE asset_id = $1
    ORDER BY ts DESC
  `;
  const res = await pool.query(query, [assetId]);
  return res.rows;
};

exports.getTelemetryHistoryForSignal = async (signalId, limit = 100) => {
  const query = `
    SELECT ts, value, status, metadata
    FROM telemetry
    WHERE signal_id = $1
    ORDER BY ts DESC
    LIMIT $2
  `;
  const res = await pool.query(query, [signalId, limit]);
  return res.rows;
};
