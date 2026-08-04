CREATE TABLE IF NOT EXISTS process (
  id UUID NOT NULL,
  version INT NOT NULL,
  lifecycle_level VARCHAR(50) NOT NULL DEFAULT 'conceptual',
  facility_id UUID NOT NULL,
  name VARCHAR(255) NOT NULL,
  steps JSONB,
  inputs JSONB,
  outputs JSONB,
  constraints JSONB,
  metadata JSONB,
  valid_from TIMESTAMP DEFAULT NOW(),
  valid_to TIMESTAMP,
  is_latest BOOLEAN DEFAULT TRUE,
  PRIMARY KEY (id, version)
);

CREATE INDEX IF NOT EXISTS process_latest_idx ON process (id) WHERE is_latest = TRUE;
