-- ── twin_automation_rules table ─────────────────────────────────────────
-- Stores automation rules that define when something should happen
-- and what action to take. Rules are evaluated by the automation engine
-- whenever a relevant event is routed.
-- ──────────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS twin_automation_rules (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  twin_id         VARCHAR(255) NOT NULL,
  name            VARCHAR(255) NOT NULL DEFAULT '',
  description     TEXT,
  trigger_type    VARCHAR(50)  NOT NULL,  -- 'alert' | 'lifecycle' | 'kpi'
  trigger_match   VARCHAR(100) NOT NULL,  -- e.g. 'health_low', 'offline', 'degraded'
  action_type     VARCHAR(50)  NOT NULL,  -- 'notify' | 'update_udm' | 'run_script' | 'set_state'
  action_payload  JSONB        NOT NULL DEFAULT '{}',
  cooldown_seconds INT         NOT NULL DEFAULT 30,
  enabled         BOOLEAN      NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_twin_automation_rules_twin_id
  ON twin_automation_rules (twin_id);

CREATE INDEX IF NOT EXISTS idx_twin_automation_rules_enabled
  ON twin_automation_rules (twin_id, enabled)
  WHERE enabled = TRUE;

-- ── twin_automation_log table ────────────────────────────────────────────
-- Audit log of every automation rule execution.
-- ──────────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS twin_automation_log (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rule_id         UUID         NOT NULL REFERENCES twin_automation_rules(id),
  twin_id         VARCHAR(255) NOT NULL,
  trigger_event   VARCHAR(100) NOT NULL,
  action_type     VARCHAR(50)  NOT NULL,
  action_payload  JSONB,
  result          VARCHAR(50)  NOT NULL DEFAULT 'executed',  -- 'executed' | 'skipped' | 'error'
  error_message   TEXT,
  executed_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_twin_automation_log_rule_id
  ON twin_automation_log (rule_id);

CREATE INDEX IF NOT EXISTS idx_twin_automation_log_twin_id
  ON twin_automation_log (twin_id);

CREATE INDEX IF NOT EXISTS idx_twin_automation_log_executed_at
  ON twin_automation_log (executed_at DESC);