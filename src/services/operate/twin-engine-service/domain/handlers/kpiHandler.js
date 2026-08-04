/**
 * KPI Update Handler
 *
 * Reacts to twin.kpi.updated events:
 * - Broadcasts KPI data to UI via WebSocket
 * - (Future) Stores KPI history in TimescaleDB
 * - (Future) Triggers threshold-based alerts
 */

const { UiPush } = require("../../infra/uiPush");
const { EventBus } = require("../../infra/eventBus");

/**
 * Handle a KPI update event
 *
 * @param {object} event - { twin_id, kpis, lifecycle_state }
 */
async function handleKpiUpdate(event) {
  const { twin_id, kpis, lifecycle_state } = event;

  console.log(`[handler] KPI update: ${twin_id} health=${kpis.health_score}`);

  // Broadcast to UI via WebSocket
  await UiPush.broadcast("twin.kpi.updated", {
    twin_id,
    kpis,
    lifecycle_state,
    timestamp: new Date().toISOString(),
  });

  // Raise alert if health score drops below critical threshold
  if (kpis.health_score != null && kpis.health_score < 0.2) {
    await EventBus.publish("twin.alert.raised", {
      twin_id,
      type: "kpi_health_critical",
      severity: "critical",
      message: `Twin ${twin_id} health score is critically low: ${kpis.health_score}`,
      kpis,
      lifecycle_state,
    });
  }

  // Raise warning if health score is low but not critical
  if (kpis.health_score != null && kpis.health_score >= 0.2 && kpis.health_score < 0.4) {
    await EventBus.publish("twin.alert.raised", {
      twin_id,
      type: "kpi_health_warning",
      severity: "warning",
      message: `Twin ${twin_id} health score is low: ${kpis.health_score}`,
      kpis,
      lifecycle_state,
    });
  }
}

module.exports = { handleKpiUpdate };