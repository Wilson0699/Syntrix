CREATE TABLE IF NOT EXISTS signal (
  id UUID NOT NULL,
  version INT NOT NULL,
  lifecycle_level VARCHAR(50) NOT NULL DEFAULT 'conceptual',
  asset_id UUID NOT NULL,
  name VARCHAR(255) NOT NULL,
  type VARCHAR(255),
  unit VARCHAR(50),
  source VARCHAR(255),
  mapping JSONB,
  valid_from TIMESTAMP DEFAULT NOW(),
  valid_to TIMESTAMP,
  is_latest BOOLEAN DEFAULT TRUE,
  PRIMARY KEY (id, version)
);

CREATE INDEX IF NOT EXISTS signal_latest_idx ON signal (id) WHERE is_latest = TRUE;
CREATE INDEX IF NOT EXISTS signal_asset_idx ON signal (asset_id);
