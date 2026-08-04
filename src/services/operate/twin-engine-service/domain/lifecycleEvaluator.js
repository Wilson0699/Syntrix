/**
 * Lifecycle Evaluator — determines the next lifecycle state
 * based on telemetry, KPIs, and current state.
 *
 * Uses the transition rules from twinLifecycle.model for validation.
 */

const { canTransition } = require("../models/twinLifecycle.model");

/**
 * Evaluate the next lifecycle state for a twin
 *
 * @param {object} twin - Current twin state (must have lifecycle_state)
 * @param {object} telemetry - Telemetry data (must have lastTimestamp)
 * @param {object} kpis - Computed KPIs (must have health_score)
 * @returns {string} The evaluated lifecycle state
 */
function evaluateLifecycle(twin, telemetry, kpis) {
  const current = twin.lifecycle_state || "created";
  const now = new Date();
  const last = telemetry.lastTimestamp;

  // created → initialized: when UDM binding + config is saved (manual/API)
  // This is handled by the transition endpoint, not auto-evaluated

  // initialized → active: on first telemetry
  if (current === "initialized" && last) {
    if (canTransition(current, "active")) return "active";
  }

  if (current === "active") {
    const minutesSinceTelemetry = last
      ? (now.getTime() - new Date(last).getTime()) / 60000
      : Infinity;

    if (minutesSinceTelemetry > 30 && canTransition(current, "offline")) {
      return "offline";
    }

    const healthScore = kpis.health_score ?? 100; // 0–100 scale
    if (healthScore < 40 && canTransition(current, "degraded")) {
      return "degraded";
    }
  }

  // degraded/offline → active: when telemetry resumes and health improves
  if ((current === "degraded" || current === "offline") && last) {
    const minutesSinceTelemetry =
      (now.getTime() - new Date(last).getTime()) / 60000;

    // Only auto-recover if telemetry is recent (< 5 min) and health is good
    if (minutesSinceTelemetry < 5 && (kpis.health_score ?? 0) >= 60) {
      if (canTransition(current, "active")) return "active";
    }
  }

  return current;
}

module.exports = { evaluateLifecycle };