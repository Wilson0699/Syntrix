const { Pool } = require("pg");
const crypto = require("crypto");

const pool = new Pool({
  connectionString:
    process.env.POSTGRES_URL ||
    "postgresql://postgres:postgres@localhost:5432/postgres",
});

/**
 * Create a KPI alert rule
 */
async function createRule({ twinId, name, metric, operator, threshold, severity, message }) {
  const query = `
    INSERT INTO twin_kpi_alert_rules (id, twin_id, name, metric, operator, threshold, severity, message, enabled)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, TRUE)
    RETURNING *;
  `;
  const res = await pool.query(query, [
    crypto.randomUUID(), twinId || null, name, metric, operator,
    String(threshold), severity || "medium", message || "",
  ]);
  return res.rows[0];
}

/**
 * Get rules for a twin (or global rules where twin_id IS NULL)
 */
async function findRules(twinId, enabledOnly = true) {
  let query;
  const params = [];

  if (enabledOnly) {
    query = `SELECT * FROM twin_kpi_alert_rules WHERE (twin_id = $1 OR twin_id IS NULL) AND enabled = TRUE ORDER BY severity DESC, created_at DESC`;
    params.push(twinId);
  } else {
    query = `SELECT * FROM twin_kpi_alert_rules WHERE (twin_id = $1 OR twin_id IS NULL) ORDER BY created_at DESC`;
    params.push(twinId);
  }

  const res = await pool.query(query, params);
  return res.rows;
}

async function listAllRules() {
  const res = await pool.query(`SELECT * FROM twin_kpi_alert_rules ORDER BY created_at DESC`);
  return res.rows;
}

async function findRuleById(id) {
  const res = await pool.query(`SELECT * FROM twin_kpi_alert_rules WHERE id = $1`, [id]);
  return res.rows[0];
}

async function updateRule(id, updates) {
  const fields = [];
  const params = [];
  let idx = 1;

  for (const [key, value] of Object.entries(updates)) {
    const dbKey = key.replace(/([A-Z])/g, "_$1").toLowerCase();
    fields.push(`${dbKey} = $${idx++}`);
    params.push(value);
  }

  fields.push(`updated_at = NOW()`);
  params.push(id);

  const query = `UPDATE twin_kpi_alert_rules SET ${fields.join(", ")} WHERE id = $${idx} RETURNING *`;
  const res = await pool.query(query, params);
  return res.rows[0];
}

async function deleteRule(id) {
  const res = await pool.query(`DELETE FROM twin_kpi_alert_rules WHERE id = $1 RETURNING *`, [id]);
  return res.rows[0];
}

async function toggleRule(id, enabled) {
  const res = await pool.query(
    `UPDATE twin_kpi_alert_rules SET enabled = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
    [enabled, id]
  );
  return res.rows[0];
}

module.exports = {
  createRule, findRules, listAllRules, findRuleById,
  updateRule, deleteRule, toggleRule,
};