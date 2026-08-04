const { Pool } = require("pg");
const crypto = require("crypto");

const pool = new Pool({
  connectionString:
    process.env.POSTGRES_URL ||
    "postgresql://postgres:postgres@localhost:5432/postgres",
});

// ── Orchestration CRUD ──────────────────────────────────────────────────

async function createOrchestration({ name, description, triggerType, triggerMatch, steps, cooldownSeconds = 30, maxDepth = 20 }) {
  const query = `
    INSERT INTO twin_orchestrations (id, name, description, trigger_type, trigger_match, steps, cooldown_seconds, max_depth, enabled)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, TRUE)
    RETURNING *;
  `;
  const res = await pool.query(query, [
    crypto.randomUUID(), name, description || null,
    triggerType || "manual", triggerMatch || null,
    JSON.stringify(steps || []), cooldownSeconds, maxDepth,
  ]);
  return res.rows[0];
}

async function findOrchestrationById(id) {
  const res = await pool.query(`SELECT * FROM twin_orchestrations WHERE id = $1`, [id]);
  return res.rows[0];
}

async function listOrchestrations() {
  const res = await pool.query(`SELECT * FROM twin_orchestrations ORDER BY created_at DESC`);
  return res.rows;
}

async function findOrchestrationsByTrigger(topic, payload) {
  const res = await pool.query(
    `SELECT * FROM twin_orchestrations WHERE enabled = TRUE AND trigger_type = $1 AND (trigger_match IS NULL OR trigger_match = '' OR $2::text ILIKE '%' || trigger_match || '%') ORDER BY created_at DESC`,
    [topic, payload?.alert?.type || payload?.to_state || ""]
  );
  return res.rows;
}

async function updateOrchestration(id, updates) {
  const fields = [];
  const params = [];
  let idx = 1;

  for (const [key, value] of Object.entries(updates)) {
    const dbKey = key.replace(/([A-Z])/g, "_$1").toLowerCase();
    if (key === "steps") {
      fields.push(`${dbKey} = $${idx++}`);
      params.push(JSON.stringify(value));
    } else {
      fields.push(`${dbKey} = $${idx++}`);
      params.push(value);
    }
  }

  fields.push(`updated_at = NOW()`);
  params.push(id);

  const query = `UPDATE twin_orchestrations SET ${fields.join(", ")} WHERE id = $${idx} RETURNING *`;
  const res = await pool.query(query, params);
  return res.rows[0];
}

async function deleteOrchestration(id) {
  const res = await pool.query(`DELETE FROM twin_orchestrations WHERE id = $1 RETURNING *`, [id]);
  return res.rows[0];
}

async function toggleOrchestration(id, enabled) {
  const res = await pool.query(
    `UPDATE twin_orchestrations SET enabled = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
    [enabled, id]
  );
  return res.rows[0];
}

async function updateRunStatus(id, status, completedAt) {
  const res = await pool.query(
    `UPDATE twin_orchestrations SET last_run_at = NOW(), last_run_status = $1 WHERE id = $2 RETURNING *`,
    [status, id]
  );
  return res.rows[0];
}

// ── Orchestration Runs ──────────────────────────────────────────────────

async function createRun(orchestrationId) {
  const query = `
    INSERT INTO twin_orchestration_runs (id, orchestration_id, status, step_results)
    VALUES ($1, $2, 'running', '[]')
    RETURNING *;
  `;
  const res = await pool.query(query, [crypto.randomUUID(), orchestrationId]);
  return res.rows[0];
}

async function completeRun(runId, status, stepResults, errorMessage) {
  const query = `
    UPDATE twin_orchestration_runs
    SET status = $1, step_results = $2, error_message = $3, completed_at = NOW()
    WHERE id = $4
    RETURNING *;
  `;
  const res = await pool.query(query, [status, JSON.stringify(stepResults), errorMessage || null, runId]);
  return res.rows[0];
}

async function getRunsForOrchestration(orchestrationId, limit = 20) {
  const res = await pool.query(
    `SELECT * FROM twin_orchestration_runs WHERE orchestration_id = $1 ORDER BY started_at DESC LIMIT $2`,
    [orchestrationId, limit]
  );
  return res.rows;
}

async function getRecentRuns(limit = 50) {
  const res = await pool.query(
    `SELECT r.*, o.name as orchestration_name
     FROM twin_orchestration_runs r
     LEFT JOIN twin_orchestrations o ON r.orchestration_id = o.id
     ORDER BY r.started_at DESC LIMIT $1`,
    [limit]
  );
  return res.rows;
}

module.exports = {
  createOrchestration,
  findOrchestrationById,
  listOrchestrations,
  findOrchestrationsByTrigger,
  updateOrchestration,
  deleteOrchestration,
  toggleOrchestration,
  updateRunStatus,
  createRun,
  completeRun,
  getRunsForOrchestration,
  getRecentRuns,
};