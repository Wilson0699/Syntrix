CREATE TABLE IF NOT EXISTS layout (
  id UUID NOT NULL,
  version INT NOT NULL,
  lifecycle_level VARCHAR(50) NOT NULL DEFAULT 'conceptual',
  facility_id UUID NOT NULL,
  zones JSONB,
  positions JSONB,
  connections JSONB,
  metadata JSONB,
  valid_from TIMESTAMP DEFAULT NOW(),
  valid_to TIMESTAMP,
  is_latest BOOLEAN DEFAULT TRUE,
  PRIMARY KEY (id, version)
);

CREATE INDEX IF NOT EXISTS layout_latest_idx ON layout (id) WHERE is_latest = TRUE;
