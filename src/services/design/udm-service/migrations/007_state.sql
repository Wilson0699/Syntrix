CREATE TABLE IF NOT EXISTS state (
  id UUID NOT NULL,
  version INT NOT NULL,
  lifecycle_level VARCHAR(50) NOT NULL DEFAULT 'operational',
  asset_id UUID NOT NULL,
  timestamp TIMESTAMP NOT NULL,
  values JSONB,
  alarms JSONB,
  events JSONB,
  kpis JSONB,
  valid_from TIMESTAMP DEFAULT NOW(),
  valid_to TIMESTAMP,
  is_latest BOOLEAN DEFAULT TRUE,
  PRIMARY KEY (id, version)
);

CREATE INDEX IF NOT EXISTS state_latest_idx ON state (id) WHERE is_latest = TRUE;
CREATE INDEX IF NOT EXISTS state_asset_idx ON state (asset_id);
