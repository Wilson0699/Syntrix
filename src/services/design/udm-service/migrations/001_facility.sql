CREATE TABLE IF NOT EXISTS facility (
  id UUID NOT NULL,
  version INT NOT NULL,
  lifecycle_level VARCHAR(50) NOT NULL DEFAULT 'conceptual',
  name VARCHAR(255) NOT NULL,
  type VARCHAR(255),
  industry VARCHAR(255),
  metadata JSONB,
  valid_from TIMESTAMP DEFAULT NOW(),
  valid_to TIMESTAMP,
  is_latest BOOLEAN DEFAULT TRUE,
  PRIMARY KEY (id, version)
);

CREATE INDEX IF NOT EXISTS facility_latest_idx ON facility (id) WHERE is_latest = TRUE;
