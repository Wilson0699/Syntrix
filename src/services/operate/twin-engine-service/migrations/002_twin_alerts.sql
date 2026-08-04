-- ── twin_alerts table ───────────────────────────────────────────────────
-- Stores every alert raised and cleared for auditability, dashboards,
-- and incident management.
-- ──────────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS twin_alerts (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  twin_id       VARCHAR(255) NOT NULL,
  type          VARCHAR(100) NOT NULL,
  severity      VARCHAR(20)  NOT NULL DEFAULT 'medium',
  message       TEXT         NOT NULL,
  ts            TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  cleared       BOOLEAN      NOT NULL DEFAULT FALSE,
  cleared_ts    TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_twin_alerts_twin_id
  ON twin_alerts (twin_id);

CREATE INDEX IF NOT EXISTS idx_twin_alerts_active
  ON twin_alerts (twin_id, cleared)
  WHERE cleared = FALSE;

CREATE INDEX IF NOT EXISTS idx_twin_alerts_ts
  ON twin_alerts (ts DESC);