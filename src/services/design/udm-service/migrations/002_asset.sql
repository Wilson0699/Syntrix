CREATE TABLE IF NOT EXISTS asset (
  id UUID NOT NULL,
  version INT NOT NULL,
  lifecycle_level VARCHAR(50) NOT NULL DEFAULT 'conceptual',
  facility_id UUID NOT NULL,
  parent_asset_id UUID,
  name VARCHAR(255) NOT NULL,
  type VARCHAR(255),
  specifications JSONB,
  metadata JSONB,
  valid_from TIMESTAMP DEFAULT NOW(),
  valid_to TIMESTAMP,
  is_latest BOOLEAN DEFAULT TRUE,
  PRIMARY KEY (id, version)
);

CREATE INDEX IF NOT EXISTS asset_latest_idx ON asset (id) WHERE is_latest = TRUE;
CREATE INDEX IF NOT EXISTS asset_facility_idx ON asset (facility_id);
