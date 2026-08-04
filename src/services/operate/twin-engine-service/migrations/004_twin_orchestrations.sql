-- ── twin_orchestrations table ────────────────────────────────────────────
-- Stores workflow definitions that coordinate multiple twins.
-- Each orchestration is a DAG of steps executed in sequence or parallel.
-- ──────────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS twin_orchestrations (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name            VARCHAR(255) NOT NULL,
  description     TEXT,
  trigger_type    VARCHAR(50)  NOT NULL DEFAULT 'manual',  -- 'alert' | 'schedule' | 'manual'
  trigger_match   VARCHAR(100),
  steps           JSONB        NOT NULL DEFAULT '[]',
  enabled         BOOLEAN      NOT NULL DEFAULT TRUE,
  cooldown_seconds INT         NOT NULL DEFAULT 30,
  max_depth       INT          NOT NULL DEFAULT 20,
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  last_run_at     TIMESTAMPTZ,
  last_run_status VARCHAR(50)  DEFAULT 'never'
);

CREATE INDEX IF NOT EXISTS idx_twin_orchestrations_enabled
  ON twin_orchestrations (enabled);

CREATE INDEX IF NOT EXISTS idx_twin_orchestrations_trigger
  ON twin_orchestrations (trigger_type, trigger_match);

-- ── twin_orchestration_runs table ─────────────────────────────────────────
-- Audit log of every orchestration execution with per-step results.
-- ──────────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS twin_orchestration_runs (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  orchestration_id  UUID         NOT NULL REFERENCES twin_orchestrations(id),
  status            VARCHAR(50)  NOT NULL DEFAULT 'running',  -- 'running' | 'completed' | 'failed' | 'timeout'
  step_results      JSONB        NOT NULL DEFAULT '[]',
  error_message     TEXT,
  started_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  completed_at      TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_twin_orchestration_runs_orch_id
  ON twin_orchestration_runs (orchestration_id);

CREATE INDEX IF NOT EXISTS idx_twin_orchestration_runs_status
  ON twin_orchestration_runs (status);

CREATE INDEX IF NOT EXISTS idx_twin_orchestration_runs_started_at
  ON twin_orchestration_runs (started_at DESC);