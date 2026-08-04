-- ── telemetry_1m table ──────────────────────────────────────────────────
-- 1-minute bucketed aggregates per twin/signal for rolling window KPI computation.
-- Inserted by a scheduled aggregation job or as telemetry arrives.
-- ──────────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS telemetry_1m (
  twin_id    VARCHAR(255) NOT NULL,
  signal_id  VARCHAR(255) NOT NULL,
  bucket     TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  avg_value  DOUBLE PRECISION,
  min_value  DOUBLE PRECISION,
  max_value  DOUBLE PRECISION,
  count      BIGINT       NOT NULL DEFAULT 0
);

-- Partition by time for performance: one partition per day (PG 13+)
-- CREATE TABLE telemetry_1m (LIKE telemetry_1m_template) PARTITION BY RANGE (bucket);

CREATE INDEX IF NOT EXISTS idx_telemetry_1m_twin_signal_bucket
  ON telemetry_1m (twin_id, signal_id, bucket DESC);

CREATE INDEX IF NOT EXISTS idx_telemetry_1m_bucket
  ON telemetry_1m (bucket DESC);