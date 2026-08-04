/**
 * Alert Event Handler
 *
 * Reacts to twin.alert.raised and twin.alert.cleared events:
 * - Persists alerts to database (via twinAlert.model)
 * - Broadcasts alerts to UI via WebSocket
 * - (Future) Routes to notification service (email, SMS, Slack)
 */

const alertModel = require("../../models/twinAlert.model");
const { UiPush } = require("../../infra/uiPush");

/**
 * Handle an alert raised event
 *
 * @param {object} event - { twin_id, alert: { type, severity, message, ts } }
 */
async function handleAlertRaised(event) {
  const { twin_id, alert } = event;
  const { type, severity, message, ts } = alert || event;

  console.log(`[handler] Alert RAISED [${severity}] ${twin_id}: ${type} — ${message}`);

  // Persist to database
  try {
    await alertModel.saveAlert({
      twinId: twin_id,
      type,
      severity,
      message,
      ts: ts || new Date().toISOString(),
    });
  } catch (err) {
    console.error(`[handler] Failed to persist alert:`, err.message);
  }

  // Broadcast to UI
  await UiPush.broadcast("twin.alert.raised", {
    twin_id,
    alert: { type, severity, message, ts },
    timestamp: new Date().toISOString(),
    status: "active",
  });

  // Future: send notification (Slack, email, SMS) based on severity
}

/**
 * Handle an alert cleared event
 *
 * @param {object} event - { twin_id, message, ts }
 */
async function handleAlertCleared(event) {
  const { twin_id, message } = event;

  console.log(`[handler] Alert CLEARED ${twin_id} — ${message}`);

  // Clear alerts in database
  try {
    await alertModel.clearAlerts(twin_id);
  } catch (err) {
    console.error(`[handler] Failed to clear alerts:`, err.message);
  }

  // Broadcast to UI
  await UiPush.broadcast("twin.alert.cleared", {
    twin_id,
    message,
    timestamp: new Date().toISOString(),
    status: "cleared",
  });

  // Future: send recovery notification
}

module.exports = { handleAlertRaised, handleAlertCleared };
