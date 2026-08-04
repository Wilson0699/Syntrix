const { Pool } = require("pg");

const pool = new Pool({
  connectionString:
    process.env.POSTGRES_URL ||
    "postgresql://postgres:postgres@localhost:5432/postgres",
});

const VALIDATION_RULES = {
  facility: {
    required: ["name", "type"],
    types: { name: "string", type: "string", industry: "string" },
    maxLength: { name: 255, type: 100, industry: 100 },
  },
  asset: {
    required: ["name", "type"],
    types: { name: "string", type: "string", facility_id: "string" },
    maxLength: { name: 255, type: 100 },
  },
  process: {
    required: ["name"],
    types: { name: "string", steps: "object", inputs: "object", outputs: "object" },
    maxLength: { name: 255 },
  },
  layout: {
    required: ["zones"],
    types: { zones: "object", positions: "object", connections: "object" },
  },
  signal: {
    required: ["name", "type"],
    types: { name: "string", type: "string", unit: "string" },
    maxLength: { name: 255, type: 50, unit: 50 },
  },
  behavior: {
    required: ["conditions", "actions"],
    types: { conditions: "object", actions: "object", rules: "object" },
  },
  state: {
    required: ["timestamp", "values"],
    types: { timestamp: "string", values: "object", alarms: "object", events: "object" },
  },
};

/**
 * Validate a payload against the rules for a given entity type
 */
function validateEntity(entityType, payload) {
  const rules = VALIDATION_RULES[entityType];
  if (!rules) return { valid: true, errors: [] };

  const errors = [];

  // Check required fields
  for (const field of rules.required || []) {
    if (payload[field] === undefined || payload[field] === null || payload[field] === "") {
      errors.push(`Missing required field: ${field}`);
    }
  }

  // Check types
  for (const [field, expectedType] of Object.entries(rules.types || {})) {
    if (payload[field] === undefined || payload[field] === null) continue;
    const actualType = Array.isArray(payload[field]) ? "array" : typeof payload[field];
    if (expectedType === "object" && actualType === "object") continue;
    if (expectedType === "object" && actualType === "array") continue;
    if (actualType !== expectedType) {
      errors.push(`Field '${field}' expected ${expectedType}, got ${actualType}`);
    }
  }

  // Check max length
  for (const [field, maxLen] of Object.entries(rules.maxLength || {})) {
    if (payload[field] && typeof payload[field] === "string" && payload[field].length > maxLen) {
      errors.push(`Field '${field}' exceeds max length of ${maxLen}`);
    }
  }

  return { valid: errors.length === 0, errors };
}

/**
 * POST /udm/validate
 * Validate a payload against UDM schema rules
 */
exports.validate = async (req, res) => {
  const { entity_type, payload } = req.body;
  if (!entity_type || !payload) {
    return res.status(400).json({ error: "entity_type and payload are required" });
  }

  const result = validateEntity(entity_type, payload);
  res.json(result);
};

/**
 * GET /udm/validation/rules
 * Get all validation rules
 */
exports.getRules = async (req, res) => {
  res.json(VALIDATION_RULES);
};

/**
 * GET /udm/validation/rules/:entityType
 * Get validation rules for a specific entity type
 */
exports.getRulesForEntity = async (req, res) => {
  const { entityType } = req.params;
  const rules = VALIDATION_RULES[entityType];
  if (!rules) return res.status(404).json({ error: `No rules found for entity type: ${entityType}` });
  res.json(rules);
};

module.exports = { validateEntity, VALIDATION_RULES };