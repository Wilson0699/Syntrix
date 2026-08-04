-- ── twin_kpi_alert_rules table ───────────────────────────────────────────
-- Configurable alert rules based on KPI metrics (health_score, risk_score,
-- failure_prob, trend). Rules are evaluated during each compute cycle.
-- ──────────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS twin_kpi_alert_rules (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  twin_id         VARCHAR(255),           -- NULL = applies to all twins
  name            VARCHAR(255) NOT NULL,
  metric          VARCHAR(50)  NOT NULL,  -- 'health_score' | 'risk_score' | 'failure_prob' | 'trend'
  operator        VARCHAR(5)   NOT NULL,  -- '<' | '>' | '=' | '==' | '!='
  threshold       VARCHAR(50)  NOT NULL,  -- numeric value or string for trend
  severity        VARCHAR(20)  NOT NULL DEFAULT 'medium',  -- 'low' | 'medium' | 'high'
  message         TEXT         NOT NULL DEFAULT '',
  enabled         BOOLEAN      NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_kpi_alert_rules_twin_id
  ON twin_kpi_alert_rules (twin_id);

CREATE INDEX IF NOT EXISTS idx_kpi_alert_rules_enabled
  ON twin_kpi_alert_rules (enabled);