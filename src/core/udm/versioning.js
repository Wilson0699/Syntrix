const UDM_VERSION = "v1.0";

const UDM_VERSIONING_FIELDS = [
  "version",
  "lifecycle_level",
  "valid_from",
  "valid_to",
  "is_latest"
];

const UDM_LIFECYCLE_LEVELS = [
  "conceptual",
  "engineering",
  "physical",
  "operational"
];

const UDM_VERSIONING_STRATEGY = {
  mode: "append-only",
  onChange: "insert-new-version",
  rules: [
    "Never update existing rows",
    "Always insert a new version",
    "Mark the previous version as no longer current",
    "Mark the new version as the latest version"
  ],
  latestLookup: "is_latest = true"
};

const UDM_VERSIONING_API_PATTERN = [
  "POST /udm/{entity}",
  "PUT /udm/{entity}/{id}",
  "GET /udm/{entity}/{id}",
  "GET /udm/{entity}/{id}/versions"
];

const UDM_VERSIONING_STORAGE_MODEL = {
  primaryKey: "id, version",
  uniqueConstraint: "(id, is_latest WHERE is_latest = true)",
  indexes: ["id", "is_latest", "lifecycle_level", "valid_from, valid_to"]
};

const UDM_VERSIONING_SQL_EXAMPLE = `ALTER TABLE asset ADD COLUMN version INT NOT NULL DEFAULT 1;
ALTER TABLE asset ADD COLUMN lifecycle_level VARCHAR(50) NOT NULL DEFAULT 'conceptual';
ALTER TABLE asset ADD COLUMN valid_from TIMESTAMP DEFAULT NOW();
ALTER TABLE asset ADD COLUMN valid_to TIMESTAMP;
ALTER TABLE asset ADD COLUMN is_latest BOOLEAN DEFAULT TRUE;`;

module.exports = {
  UDM_VERSION,
  UDM_VERSIONING_FIELDS,
  UDM_LIFECYCLE_LEVELS,
  UDM_VERSIONING_STRATEGY,
  UDM_VERSIONING_API_PATTERN,
  UDM_VERSIONING_STORAGE_MODEL,
  UDM_VERSIONING_SQL_EXAMPLE
};
