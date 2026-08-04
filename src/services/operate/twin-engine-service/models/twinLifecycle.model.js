const { Pool } = require("pg");
const pool = new Pool({
  connectionString:
    process.env.POSTGRES_URL ||
    "postgresql://postgres:postgres@localhost:5432/postgres",
});

// ── Lifecycle State Definitions ──────────────────────────────────────────

/** @typedef {"created"|"initialized"|"active"|"degraded"|"offline"|"archived"} TwinLifecycleState */

/** Allowed transitions matrix */
const ALLOWED_TRANSITIONS = {
  created: ["initialized"],
  initialized: ["active"],
  active: ["degraded", "offline", "archived"],
  degraded: ["active"],
  offline: ["active"],
  archived: [],
};

/**
 * Validate a lifecycle state transition
 * @param {TwinLifecycleState} from
 * @param {TwinLifecycleState} to
 * @returns {boolean}
 */
function canTransition(from, to) {
  return (ALLOWED_TRANSITIONS[from] || []).includes(to);
}

// ── Lifecycle Reason Types ───────────────────────────────────────────────

const LIFECYCLE_REASONS = {
  TELEMETRY: "telemetry",
  ADMIN: "admin",
  COMPUTE: "compute",
  INIT: "initialization",
};

// ── Persistence ──────────────────────────────────────────────────────────

/**
 * Insert a lifecycle event into the history table
 */
async function insertLifecycleEvent({ twinId, fromState, toState, reason }) {
  const query = `
    INSERT INTO twin_lifecycle_events (twin_id, from_state, to_state, reason, created_at)
    VALUES ($1, $2, $3, $4, NOW())
    RETURNING *;
  `;
  const res = await pool.query(query, [twinId, fromState, toState, reason]);
  return res.rows[0];
}

/**
 * Get lifecycle event history for a twin
 */
async function getLifecycleHistory(twinId) {
  const res = await pool.query(
    `SELECT * FROM twin_lifecycle_events WHERE twin_id = $1 ORDER BY created_at DESC`,
    [twinId]
  );
  return res.rows;
}

// ── Lifecycle Evaluation ─────────────────────────────────────────────────

const OFFLINE_THRESHOLD_MINUTES = 30;
const DEGRADED_HEALTH_THRESHOLD = 0.4;

/**
 * Evaluate the next lifecycle state based on telemetry metrics
 * @param {TwinLifecycleState} currentState
 * @param {{ lastTelemetryAt: Date|null, healthScore: number }} metrics
 * @returns {TwinLifecycleState}
 */
function evaluateLifecycle(currentState, metrics) {
  const now = new Date();

  // initialized → active on first telemetry
  if (currentState === "initialized" && metrics.lastTelemetryAt) {
    return "active";
  }

  if (currentState === "active") {
    const minutesSinceTelemetry =
      metrics.lastTelemetryAt
        ? (now.getTime() - new Date(metrics.lastTelemetryAt).getTime()) / 60000
        : Infinity;

    if (minutesSinceTelemetry > OFFLINE_THRESHOLD_MINUTES) return "offline";
    if (metrics.healthScore < DEGRADED_HEALTH_THRESHOLD) return "degraded";
  }

  // active → active (no change)
  // offline → offline (no auto-recovery without telemetry)
  // degraded → degraded (no auto-recovery without health improvement)
  return currentState;
}

module.exports = {
  ALLOWED_TRANSITIONS,
  LIFECYCLE_REASONS,
  canTransition,
  insertLifecycleEvent,
  getLifecycleHistory,
  evaluateLifecycle,
};