/**
 * Alert Engine — evaluates KPIs + lifecycle state + configurable KPI rules
 * to produce alerts.
 *
 * Runs inside Compute v2 as a dedicated step. Produces zero or more
 * alerts per compute cycle. Alerts are then persisted, routed via
 * EventBus, and pushed to the UI.
 *
 * Alert types:
 *   health_low   → KPI health/risk/failure probability threshold crossed
 *   offline      → twin lifecycle is offline
 *   degraded     → twin lifecycle is degraded
 *   recovered    → twin returned to active from degraded/offline
 *   kpi_alert    → from configurable KPI alert rules (twin_kpi_alert_rules)
 */

const { ALERT_TYPES, ALERT_SEVERITIES } = require("../models/twinAlert.model");
const kpiRuleModel = require("../models/twinKpiAlertRule.model");

/**
 * Evaluate alerts for a twin based on KPIs, lifecycle state, and KPI rules
 *
 * @param {object} twin - Current twin state
 * @param {object} kpis - Computed KPIs
 * @param {string} newLifecycleState - Evaluated lifecycle state
 * @param {string} oldLifecycleState - Previous lifecycle state
 * @returns {Promise<Array<{type: string, severity: string, message: string}>>}
 */
async function evaluateAlerts(twin, kpis, newLifecycleState, oldLifecycleState) {
  const alerts = [];

  // ── Built-in KPI thresholds ─────────────────────────────────────────
  // Health score alerts (0–100 scale)
  if (kpis.health_score != null && kpis.health_score < 30) {
    alerts.push({
      type: ALERT_TYPES.HEALTH_LOW,
      severity: ALERT_SEVERITIES.HIGH,
      message: `Twin health score critically low: ${Math.round(kpis.health_score)}/100`,
    });
  } else if (kpis.health_score != null && kpis.health_score < 50) {
    alerts.push({
      type: ALERT_TYPES.HEALTH_LOW,
      severity: ALERT_SEVERITIES.MEDIUM,
      message: `Twin health score low: ${Math.round(kpis.health_score)}/100`,
    });
  }

  // Risk score alerts
  if (kpis.risk_score != null && kpis.risk_score > 70) {
    alerts.push({
      type: ALERT_TYPES.HEALTH_LOW,
      severity: ALERT_SEVERITIES.HIGH,
      message: `Twin risk score critically high: ${Math.round(kpis.risk_score)}/100`,
    });
  } else if (kpis.risk_score != null && kpis.risk_score > 50) {
    alerts.push({
      type: ALERT_TYPES.HEALTH_LOW,
      severity: ALERT_SEVERITIES.MEDIUM,
      message: `Twin risk score elevated: ${Math.round(kpis.risk_score)}/100`,
    });
  }

  // Worsening trend alert
  if (kpis.trend === "worsening" && kpis.health_score != null && kpis.health_score < 60) {
    alerts.push({
      type: ALERT_TYPES.HEALTH_LOW,
      severity: ALERT_SEVERITIES.MEDIUM,
      message: `Twin health is worsening (trend: ${kpis.trend}, score: ${Math.round(kpis.health_score)}/100)`,
    });
  }

  // Failure probability alert
  if (kpis.failure_prob != null && kpis.failure_prob > 0.5) {
    alerts.push({
      type: ALERT_TYPES.HEALTH_LOW,
      severity: ALERT_SEVERITIES.HIGH,
      message: `Twin failure probability high: ${(kpis.failure_prob * 100).toFixed(0)}%`,
    });
  }

  // ── Lifecycle alerts ────────────────────────────────────────────────
  if (newLifecycleState === "offline") {
    alerts.push({
      type: ALERT_TYPES.OFFLINE,
      severity: ALERT_SEVERITIES.HIGH,
      message: "Twin has gone offline — no telemetry received",
    });
  }

  if (newLifecycleState === "degraded") {
    alerts.push({
      type: ALERT_TYPES.DEGRADED,
      severity: ALERT_SEVERITIES.MEDIUM,
      message: "Twin is in degraded state",
    });
  }

  if (oldLifecycleState && oldLifecycleState !== "active" && newLifecycleState === "active") {
    alerts.push({
      type: ALERT_TYPES.RECOVERED,
      severity: ALERT_SEVERITIES.LOW,
      message: `Twin recovered to active state from ${oldLifecycleState}`,
    });
  }

  // ── Configurable KPI alert rules ────────────────────────────────────
  const twinId = twin?.id || twin?.asset_id;
  if (twinId) {
    try {
      const rules = await kpiRuleModel.findRules(twinId, true); // enabled only
      for (const rule of rules) {
        const value = kpis[rule.metric];
        if (value === undefined || value === null) continue;

        const threshold = isNaN(Number(rule.threshold)) ? rule.threshold : Number(rule.threshold);
        const triggered = compareValues(value, rule.operator, threshold);

        if (triggered) {
          alerts.push({
            type: ALERT_TYPES.CUSTOM_RULE,
            severity: rule.severity,
            message: rule.message || `KPI alert: ${rule.metric} ${rule.operator} ${rule.threshold} (current: ${value})`,
          });
        }
      }
    } catch (err) {
      console.error(`[alert-engine] Error evaluating KPI rules for ${twinId}:`, err.message);
    }
  }

  return alerts;
}

/**
 * Compare a value against a threshold using the given operator
 */
function compareValues(value, operator, threshold) {
  switch (operator) {
    case "<": return value < threshold;
    case ">": return value > threshold;
    case "=":
    case "==": return value === threshold;
    case "!=": return value !== threshold;
    case "<=": return value <= threshold;
    case ">=": return value >= threshold;
    default: return false;
  }
}

module.exports = { evaluateAlerts };
