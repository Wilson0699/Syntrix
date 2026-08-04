/**
 * Alert Model — persistence layer for twin_alerts table
 */

const { Pool } = require("pg");
const crypto = require("crypto");

const pool = new Pool({
  connectionString:
    process.env.POSTGRES_URL ||
    "postgresql://postgres:postgres@localhost:5432/postgres",
});

/**
 * Alert type definitions
 */
const ALERT_TYPES = {
  HEALTH_LOW: "health_low",
  OFFLINE: "offline",
  DEGRADED: "degraded",
  RECOVERED: "recovered",
  CUSTOM_RULE: "custom_rule",
  KPI_ALERT: "kpi_alert",
};

const ALERT_SEVERITIES = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
};

/**
 * Save a new alert
 */
async function saveAlert({ twinId, type, severity, message, ts }) {
  const query = `
    INSERT INTO twin_alerts (id, twin_id, type, severity, message, ts, cleared)
    VALUES ($1, $2, $3, $4, $5, $6, FALSE)
    RETURNING *;
  `;
  const res = await pool.query(query, [
    crypto.randomUUID(),
    twinId,
    type,
    severity,
    message,
    ts || new Date().toISOString(),
  ]);
  return res.rows[0];
}

/**
 * Get active (uncleared) alerts for a twin
 */
async function getActiveAlerts(twinId) {
  const res = await pool.query(
    `SELECT * FROM twin_alerts WHERE twin_id = $1 AND cleared = FALSE ORDER BY ts DESC`,
    [twinId]
  );
  return res.rows;
}

/**
 * Get all alerts for a twin (history)
 */
async function getAlertHistory(twinId, limit = 100) {
  const res = await pool.query(
    `SELECT * FROM twin_alerts WHERE twin_id = $1 ORDER BY ts DESC LIMIT $2`,
    [twinId, limit]
  );
  return res.rows;
}

/**
 * Get all active alerts across all twins
 */
async function getAllActiveAlerts() {
  const res = await pool.query(
    `SELECT * FROM twin_alerts WHERE cleared = FALSE ORDER BY ts DESC`
  );
  return res.rows;
}

/**
 * Clear all active alerts for a twin (on recovery)
 */
async function clearAlerts(twinId, type = null) {
  let query;
  const params = [new Date().toISOString(), twinId];

  if (type) {
    query = `
      UPDATE twin_alerts
      SET cleared = TRUE, cleared_ts = $1
      WHERE twin_id = $2 AND type = $3 AND cleared = FALSE
      RETURNING *;
    `;
    params.push(type);
  } else {
    query = `
      UPDATE twin_alerts
      SET cleared = TRUE, cleared_ts = $1
      WHERE twin_id = $2 AND cleared = FALSE
      RETURNING *;
    `;
  }

  const res = await pool.query(query, params);
  return res.rows;
}

/**
 * Clear a specific alert by ID
 */
async function clearAlertById(alertId) {
  const res = await pool.query(
    `UPDATE twin_alerts SET cleared = TRUE, cleared_ts = $1 WHERE id = $2 RETURNING *`,
    [new Date().toISOString(), alertId]
  );
  return res.rows[0];
}

module.exports = {
  ALERT_TYPES,
  ALERT_SEVERITIES,
  saveAlert,
  getActiveAlerts,
  getAlertHistory,
  getAllActiveAlerts,
  clearAlerts,
  clearAlertById,
};