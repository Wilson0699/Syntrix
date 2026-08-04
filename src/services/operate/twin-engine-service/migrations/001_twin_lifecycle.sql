-- ── twin_lifecycle_events table ──────────────────────────────────────────
-- Tracks every lifecycle state transition for auditability and UI timelines.
-- ──────────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS twin_lifecycle_events (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  twin_id       VARCHAR(255) NOT NULL,
  from_state    VARCHAR(50)  NOT NULL,
  to_state      VARCHAR(50)  NOT NULL,
  reason        VARCHAR(50)  NOT NULL DEFAULT 'compute',
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_twin_lifecycle_events_twin_id
  ON twin_lifecycle_events (twin_id);

CREATE INDEX IF NOT EXISTS idx_twin_lifecycle_events_created_at
  ON twin_lifecycle_events (created_at DESC);

-- ── lifecycle_state column on twin_state ──────────────────────────────────
-- Add lifecycle tracking to existing twin_state table if not present.

ALTER TABLE twin_state
  ADD COLUMN IF NOT EXISTS lifecycle_state VARCHAR(50) NOT NULL DEFAULT 'created';

ALTER TABLE twin_state
  ADD COLUMN IF NOT EXISTS last_telemetry_at TIMESTAMPTZ;