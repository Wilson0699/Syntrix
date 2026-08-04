/**
 * Rolling Window Repository — queries telemetry_1m for windowed aggregates
 *
 * Provides 7-minute, 1-hour, and 24-hour rolling window statistics
 * for KPI computation. Uses the telemetry_1m bucketed table.
 */

const { Pool } = require("pg");

const pool = new Pool({
  connectionString:
    process.env.POSTGRES_URL ||
    "postgresql://postgres:postgres@localhost:5432/postgres",
});

/**
 * Get rolling window stats for a twin across all signals
 *
 * @param {string} twinId - The twin/asset identifier
 * @param {string} interval - SQL interval string (e.g. '7 minutes', '1 hour', '24 hours')
 * @returns {object} { avg, min, max, stddev, count }
 */
async function windowStats(twinId, interval) {
  const query = `
    SELECT
      COALESCE(SUM(avg_value * count) / NULLIF(SUM(count), 0), 0) AS avg,
      COALESCE(MIN(min_value), 0) AS min,
      COALESCE(MAX(max_value), 0) AS max,
      COALESCE(
        SQRT(
          SUM(count * (avg_value * avg_value)) / NULLIF(SUM(count), 0)
          - (SUM(avg_value * count) / NULLIF(SUM(count), 0)) *
            (SUM(avg_value * count) / NULLIF(SUM(count), 0))
        ),
        0
      ) AS stddev,
      COALESCE(SUM(count), 0) AS count
    FROM telemetry_1m
    WHERE twin_id = $1
      AND bucket >= NOW() - $2::interval
  `;

  const res = await pool.query(query, [twinId, interval]);
  const row = res.rows[0];

  return {
    avg: Math.round((row?.avg || 0) * 100) / 100,
    min: Math.round((row?.min || 0) * 100) / 100,
    max: Math.round((row?.max || 0) * 100) / 100,
    stddev: Math.round((row?.stddev || 0) * 100) / 100,
    count: parseInt(row?.count || 0),
  };
}

/**
 * Insert a 1-minute bucket row (called by aggregation job)
 */
async function insertBucket({ twinId, signalId, bucket, avgValue, minValue, maxValue, count }) {
  const query = `
    INSERT INTO telemetry_1m (twin_id, signal_id, bucket, avg_value, min_value, max_value, count)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    ON CONFLICT (twin_id, signal_id, bucket)
    DO UPDATE SET avg_value = $4, min_value = $5, max_value = $6, count = $7
    RETURNING *;
  `;
  const res = await pool.query(query, [twinId, signalId, bucket, avgValue, minValue, maxValue, count]);
  return res.rows[0];
}

/**
 * Aggregate raw telemetry into 1-minute buckets for a twin
 */
async function aggregateTelemetry(twinId) {
  const query = `
    INSERT INTO telemetry_1m (twin_id, signal_id, bucket, avg_value, min_value, max_value, count)
    SELECT
      $1 AS twin_id,
      signal_id,
      date_trunc('minute', ts) AS bucket,
      AVG(value) AS avg_value,
      MIN(value) AS min_value,
      MAX(value) AS max_value,
      COUNT(*) AS count
    FROM telemetry
    WHERE asset_id = $1
      AND ts >= NOW() - INTERVAL '2 minutes'
    GROUP BY signal_id, date_trunc('minute', ts)
    ON CONFLICT (twin_id, signal_id, bucket)
    DO UPDATE SET avg_value = EXCLUDED.avg_value,
                  min_value = EXCLUDED.min_value,
                  max_value = EXCLUDED.max_value,
                  count = EXCLUDED.count
    RETURNING *;
  `;
  const res = await pool.query(query, [twinId]);
  return res.rows;
}

module.exports = { windowStats, insertBucket, aggregateTelemetry };