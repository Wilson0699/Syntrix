const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.POSTGRES_URL || "postgresql://postgres:postgres@localhost:5432/postgres"
});

async function insertVersionedEntity(tableName, payload, columnList) {
  const columns = [...columnList, "version", "lifecycle_level", "valid_from", "valid_to", "is_latest"];
  const placeholders = columns.map((_, index) => `$${index + 1}`).join(", ");
  const query = `
    INSERT INTO ${tableName} (${columns.join(", ")})
    VALUES (${placeholders})
    RETURNING *;
  `;

  const values = columns.map((column) => {
    switch (column) {
      case "valid_from":
        return payload.valid_from ?? new Date().toISOString();
      case "valid_to":
        return payload.valid_to ?? null;
      default:
        return payload[column] ?? null;
    }
  });

  const res = await pool.query(query, values);
  return res.rows[0];
}

async function closeVersion(tableName, id, version) {
  const query = `
    UPDATE ${tableName}
    SET valid_to = NOW(), is_latest = FALSE
    WHERE id = $1 AND version = $2;
  `;

  await pool.query(query, [id, version]);
}

async function getLatestVersion(tableName, id) {
  const query = `
    SELECT *
    FROM ${tableName}
    WHERE id = $1 AND is_latest = TRUE
    LIMIT 1;
  `;

  const res = await pool.query(query, [id]);
  return res.rows[0];
}

async function getVersions(tableName, id) {
  const query = `
    SELECT *
    FROM ${tableName}
    WHERE id = $1
    ORDER BY version ASC;
  `;

  const res = await pool.query(query, [id]);
  return res.rows;
}

exports.insertFacility = async (facility) => {
  return insertVersionedEntity("facility", facility, ["id", "name", "type", "industry", "metadata"]);
};

exports.closeFacilityVersion = async (id, version) => {
  return closeVersion("facility", id, version);
};

exports.getLatestFacility = async (id) => {
  return getLatestVersion("facility", id);
};

exports.getFacilityVersions = async (id) => {
  return getVersions("facility", id);
};

exports.insertAsset = async (asset) => {
  return insertVersionedEntity("asset", asset, ["id", "facility_id", "parent_asset_id", "name", "type", "specifications", "metadata"]);
};

exports.closeAssetVersion = async (id, version) => {
  return closeVersion("asset", id, version);
};

exports.getLatestAsset = async (id) => {
  return getLatestVersion("asset", id);
};

exports.getAssetVersions = async (id) => {
  return getVersions("asset", id);
};

exports.insertProcess = async (process) => {
  return insertVersionedEntity("process", process, ["id", "facility_id", "name", "steps", "inputs", "outputs", "constraints", "metadata"]);
};

exports.closeProcessVersion = async (id, version) => {
  return closeVersion("process", id, version);
};

exports.getLatestProcess = async (id) => {
  return getLatestVersion("process", id);
};

exports.getProcessVersions = async (id) => {
  return getVersions("process", id);
};

exports.insertLayout = async (layout) => {
  return insertVersionedEntity("layout", layout, ["id", "facility_id", "zones", "positions", "connections", "metadata"]);
};

exports.closeLayoutVersion = async (id, version) => {
  return closeVersion("layout", id, version);
};

exports.getLatestLayout = async (id) => {
  return getLatestVersion("layout", id);
};

exports.getLayoutVersions = async (id) => {
  return getVersions("layout", id);
};

exports.insertSignal = async (signal) => {
  return insertVersionedEntity("signal", signal, ["id", "asset_id", "name", "type", "unit", "source", "mapping"]);
};

exports.closeSignalVersion = async (id, version) => {
  return closeVersion("signal", id, version);
};

exports.getLatestSignal = async (id) => {
  return getLatestVersion("signal", id);
};

exports.getSignalVersions = async (id) => {
  return getVersions("signal", id);
};

exports.insertBehavior = async (behavior) => {
  return insertVersionedEntity("behavior", behavior, ["id", "asset_id", "conditions", "actions", "rules", "simulation_model"]);
};

exports.closeBehaviorVersion = async (id, version) => {
  return closeVersion("behavior", id, version);
};

exports.getLatestBehavior = async (id) => {
  return getLatestVersion("behavior", id);
};

exports.getBehaviorVersions = async (id) => {
  return getVersions("behavior", id);
};

exports.insertState = async (state) => {
  return insertVersionedEntity("state", state, ["id", "asset_id", "timestamp", "values", "alarms", "events", "kpis"]);
};

exports.closeStateVersion = async (id, version) => {
  return closeVersion("state", id, version);
};

exports.getLatestState = async (id) => {
  return getLatestVersion("state", id);
};

exports.getStateVersions = async (id) => {
  return getVersions("state", id);
};

// ── Search Methods ────────────────────────────────────────────────────────

const ENTITY_TABLES = ["facility", "asset", "process", "layout", "signal", "behavior", "state"];

/**
 * Search across all UDM entities by name/id
 */
async function searchModels(q) {
  const results = [];
  for (const table of ENTITY_TABLES) {
    try {
      const query = `
        SELECT DISTINCT ON (id) id, name, $1 as entity_type, version, lifecycle_level, is_latest
        FROM ${table}
        WHERE (name ILIKE $2 OR id::text ILIKE $2)
          AND is_latest = TRUE
        ORDER BY id, version DESC
        LIMIT 20
      `;
      const res = await pool.query(query, [table, `%${q}%`]);
      results.push(...res.rows);
    } catch (err) {
      // table may not exist
    }
  }
  return results;
}

/**
 * Search across all field names within UDM entities using JSON field search
 */
async function searchFields(q) {
  const results = [];
  for (const table of ENTITY_TABLES) {
    try {
      const query = `
        SELECT DISTINCT ON (id) id, name, $1 as entity_type, version, lifecycle_level
        FROM ${table}
        WHERE (
          specifications::text ILIKE $2
          OR metadata::text ILIKE $2
          OR steps::text ILIKE $2
          OR conditions::text ILIKE $2
          OR rules::text ILIKE $2
          OR zones::text ILIKE $2
          OR values::text ILIKE $2
        )
          AND is_latest = TRUE
        ORDER BY id, version DESC
        LIMIT 15
      `;
      const res = await pool.query(query, [table, `%${q}%`]);
      results.push(...res.rows);
    } catch (err) {
      // table may not exist
    }
  }
  return results;
}

/**
 * Search relationships from the core UDM relationship definitions
 */
async function searchRelationships(q) {
  const { RELATIONSHIP_DEFINITIONS } = require("../../../core/udm/relationships");
  return RELATIONSHIP_DEFINITIONS.filter(
    (r) =>
      r.source.toLowerCase().includes(q.toLowerCase()) ||
      r.target.toLowerCase().includes(q.toLowerCase()) ||
      r.relationship.toLowerCase().includes(q.toLowerCase())
  ).slice(0, 20);
}

/**
 * Search versions across all entities
 */
async function searchVersions(q) {
  const results = [];
  for (const table of ENTITY_TABLES) {
    try {
      const query = `
        SELECT id, name, $1 as entity_type, version, lifecycle_level, is_latest, valid_from, valid_to
        FROM ${table}
        WHERE version::text ILIKE $2
           OR lifecycle_level ILIKE $2
           OR is_latest::text ILIKE $2
        ORDER BY version DESC
        LIMIT 10
      `;
      const res = await pool.query(query, [table, `%${q}%`]);
      results.push(...res.rows);
    } catch (err) {
      // table may not exist
    }
  }
  return results;
}

exports.searchModels = searchModels;
exports.searchFields = searchFields;
exports.searchRelationships = searchRelationships;
exports.searchVersions = searchVersions;
