CREATE TABLE IF NOT EXISTS behavior (
  id UUID NOT NULL,
  version INT NOT NULL,
  lifecycle_level VARCHAR(50) NOT NULL DEFAULT 'conceptual',
  asset_id UUID NOT NULL,
  conditions JSONB,
  actions JSONB,
  rules JSONB,
  simulation_model JSONB,
  valid_from TIMESTAMP DEFAULT NOW(),
  valid_to TIMESTAMP,
  is_latest BOOLEAN DEFAULT TRUE,
  PRIMARY KEY (id, version)
);

CREATE INDEX IF NOT EXISTS behavior_latest_idx ON behavior (id) WHERE is_latest = TRUE;
