/**
 * Lifecycle Event Handler
 *
 * Reacts to twin.lifecycle.changed events:
 * - Logs the event to the lifecycle history (already done in compute pipeline)
 * - Broadcasts to UI via WebSocket
 * - Checks if an alert should be raised (e.g. transition to degraded/offline)
 */

const { EventBus } = require("../../infra/eventBus");
const { UiPush } = require("../../infra/uiPush");

/**
 * Handle a lifecycle change event
 *
 * @param {object} event - { twin_id, from_state, to_state, kpis }
 */
async function handleLifecycleChange(event) {
  const { twin_id, from_state, to_state, kpis } = event;

  console.log(`[handler] Lifecycle: ${twin_id} ${from_state} → ${to_state}`);

  // Broadcast to UI via WebSocket
  await UiPush.broadcast("twin.lifecycle.changed", {
    twin_id,
    from_state,
    to_state,
    kpis,
    timestamp: new Date().toISOString(),
  });

  // Raise alerts for state degradations
  if (to_state === "degraded") {
    await EventBus.publish("twin.alert.raised", {
      twin_id,
      type: "lifecycle_degraded",
      severity: "warning",
      message: `Twin ${twin_id} entered degraded state`,
      from_state,
      to_state,
      kpis,
    });
  }

  if (to_state === "offline") {
    await EventBus.publish("twin.alert.raised", {
      twin_id,
      type: "twin_offline",
      severity: "critical",
      message: `Twin ${twin_id} is offline — no telemetry received`,
      from_state,
      to_state,
      kpis,
    });
  }

  // Clear previous alerts on recovery
  if (to_state === "active" && (from_state === "degraded" || from_state === "offline")) {
    await EventBus.publish("twin.alert.cleared", {
      twin_id,
      type: from_state === "degraded" ? "lifecycle_degraded" : "twin_offline",
      severity: "info",
      message: `Twin ${twin_id} recovered to active state`,
      from_state,
      to_state,
    });
  }
}

module.exports = { handleLifecycleChange };