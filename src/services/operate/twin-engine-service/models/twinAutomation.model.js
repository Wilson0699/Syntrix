/**
 * Automation Model — persistence layer for twin_automation_rules
 * and twin_automation_log tables.
 */

const { Pool } = require("pg");
const crypto = require("crypto");

const pool = new Pool({
  connectionString:
    process.env.POSTGRES_URL ||
    "postgresql://postgres:postgres@localhost:5432/postgres",
});

// ── Automation Rules CRUD ────────────────────────────────────────────────

/**
 * Create a new automation rule
 */
async function createRule({ twinId, name, description, triggerType, triggerMatch, actionType, actionPayload, cooldownSeconds = 30 }) {
  const query = `
    INSERT INTO twin_automation_rules (id, twin_id, name, description, trigger_type, trigger_match, action_type, action_payload, cooldown_seconds, enabled)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, TRUE)
    RETURNING *;
  `;
  const res = await pool.query(query, [
    crypto.randomUUID(), twinId, name || "", description || null,
    triggerType, triggerMatch, actionType,
    JSON.stringify(actionPayload || {}), cooldownSeconds,
  ]);
  return res.rows[0];
}

/**
 * Get all rules for a twin (optionally only enabled)
 */
async function findRulesForTwin(twinId, enabledOnly = true) {
  let query;
  const params = [twinId];

  if (enabledOnly) {
    query = `SELECT * FROM twin_automation_rules WHERE twin_id = $1 AND enabled = TRUE ORDER BY created_at DESC`;
  } else {
    query = `SELECT * FROM twin_automation_rules WHERE twin_id = $1 ORDER BY created_at DESC`;
  }

  const res = await pool.query(query, params);
  return res.rows;
}

/**
 * Get a single rule by ID
 */
async function findRuleById(ruleId) {
  const res = await pool.query(`SELECT * FROM twin_automation_rules WHERE id = $1`, [ruleId]);
  return res.rows[0];
}

/**
 * List all rules in the system
 */
async function listAllRules() {
  const res = await pool.query(`SELECT * FROM twin_automation_rules ORDER BY created_at DESC`);
  return res.rows;
}

/**
 * Update a rule
 */
async function updateRule(ruleId, updates) {
  const fields = [];
  const params = [];
  let idx = 1;

  for (const [key, value] of Object.entries(updates)) {
    if (key === "actionPayload") {
      fields.push(`action_payload = $${idx++}`);
      params.push(JSON.stringify(value));
    } else {
      const dbKey = key.replace(/([A-Z])/g, "_$1").toLowerCase();
      fields.push(`${dbKey} = $${idx++}`);
      params.push(value);
    }
  }

  fields.push(`updated_at = NOW()`);
  params.push(ruleId);

  const query = `
    UPDATE twin_automation_rules
    SET ${fields.join(", ")}
    WHERE id = $${idx}
    RETURNING *;
  `;
  const res = await pool.query(query, params);
  return res.rows[0];
}

/**
 * Delete a rule
 */
async function deleteRule(ruleId) {
  const res = await pool.query(`DELETE FROM twin_automation_rules WHERE id = $1 RETURNING *`, [ruleId]);
  return res.rows[0];
}

/**
 * Toggle enabled/disabled
 */
async function toggleRule(ruleId, enabled) {
  const res = await pool.query(
    `UPDATE twin_automation_rules SET enabled = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
    [enabled, ruleId]
  );
  return res.rows[0];
}

// ── Automation Log ────────────────────────────────────────────────────────

/**
 * Log an automation execution
 */
async function logExecution({ ruleId, twinId, triggerEvent, actionType, actionPayload, result, errorMessage }) {
  const query = `
    INSERT INTO twin_automation_log (id, rule_id, twin_id, trigger_event, action_type, action_payload, result, error_message)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    RETURNING *;
  `;
  const res = await pool.query(query, [
    crypto.randomUUID(), ruleId, twinId, triggerEvent, actionType,
    JSON.stringify(actionPayload || {}), result || "executed", errorMessage || null,
  ]);
  return res.rows[0];
}

/**
 * Get automation log for a twin
 */
async function getAutomationLog(twinId, limit = 50) {
  const res = await pool.query(
    `SELECT l.*, r.name as rule_name
     FROM twin_automation_log l
     LEFT JOIN twin_automation_rules r ON l.rule_id = r.id
     WHERE l.twin_id = $1
     ORDER BY l.executed_at DESC
     LIMIT $2`,
    [twinId, limit]
  );
  return res.rows;
}

module.exports = {
  createRule,
  findRulesForTwin,
  findRuleById,
  listAllRules,
  updateRule,
  deleteRule,
  toggleRule,
  logExecution,
  getAutomationLog,
};