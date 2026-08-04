/**
 * Automation Actions — defines what automation rules can DO
 *
 * Supported actions:
 *   notify       → broadcast to UI via WebSocket
 *   update_udm   → update UDM configuration
 *   run_script   → execute external maintenance scripts
 *   set_state    → force a lifecycle transition (with validation)
 */

const twinModel = require("../models/twin.model");
const lifecycleModel = require("../models/twinLifecycle.model");
const { UiPush } = require("../infra/uiPush");
const { canTransition } = require("../models/twinLifecycle.model");

/**
 * Execute an automation action
 *
 * @param {object} action - { type, payload }
 * @param {object} event  - The original trigger event with twin_id, etc.
 * @returns {object} { result, error? }
 */
async function executeAction(action, event) {
  const { type, payload } = action;
  const twinId = event.twin_id;

  switch (type) {
    case "notify":
      return handleNotify(twinId, payload);

    case "set_state":
      return handleSetState(twinId, payload, event);

    case "update_udm":
      return handleUpdateUdm(twinId, payload);

    case "run_script":
      return handleRunScript(twinId, payload, event);

    default:
      return { result: "error", error: `Unknown action type: ${type}` };
  }
}

// ── Action Handlers ─────────────────────────────────────────────────────

/**
 * NOTIFY — broadcast a message to the UI
 */
async function handleNotify(twinId, payload) {
  const message = payload?.message || `Automation notification for twin ${twinId}`;

  await UiPush.broadcast("automation.notify", {
    twin_id: twinId,
    message,
    timestamp: new Date().toISOString(),
  });

  console.log(`[automation] Notify ${twinId}: ${message}`);
  return { result: "executed" };
}

/**
 * SET STATE — force a lifecycle transition with validation
 */
async function handleSetState(twinId, payload, event) {
  const targetState = payload?.state;
  if (!targetState) {
    return { result: "error", error: "set_state requires a 'state' in payload" };
  }

  // Get current twin state
  const currentState = await twinModel.getLatestState(twinId);
  if (!currentState) {
    return { result: "error", error: "Twin not found" };
  }

  const currentLifecycle = currentState.lifecycle_state || "created";

  // Validate transition
  if (!canTransition(currentLifecycle, targetState)) {
    return {
      result: "error",
      error: `Invalid lifecycle transition: ${currentLifecycle} → ${targetState}`,
    };
  }

  // Record lifecycle event
  await lifecycleModel.insertLifecycleEvent({
    twinId,
    fromState: currentLifecycle,
    toState: targetState,
    reason: "automation",
  });

  // Insert new state
  await twinModel.insertState({
    id: require("crypto").randomUUID(),
    asset_id: twinId,
    ts: new Date().toISOString(),
    values: currentState.values || {},
    kpis: currentState.kpis || {},
    status: targetState === "offline" ? "offline" : targetState === "degraded" ? "degraded" : "ok",
    metadata: {
      ...(currentState.metadata || {}),
      lifecycle_state: targetState,
      automation_trigger: event?.topic || "unknown",
    },
  });

  console.log(`[automation] Set state ${twinId}: ${currentLifecycle} → ${targetState}`);
  return { result: "executed" };
}

/**
 * UPDATE UDM — update UDM configuration for a twin
 */
async function handleUpdateUdm(twinId, payload) {
  // Future: call UDM service API to update configuration
  console.log(`[automation] UDM update ${twinId}:`, payload);
  return { result: "executed" };
}

/**
 * RUN SCRIPT — execute an external script
 */
async function handleRunScript(twinId, payload, event) {
  const script = payload?.script;
  if (!script) {
    return { result: "error", error: "run_script requires a 'script' in payload" };
  }

  // Execute the script as a child process
  const { exec } = require("child_process");
  const command = typeof script === "string" ? script : script.command;

  return new Promise((resolve) => {
    exec(command, { timeout: 30000 }, (error, stdout, stderr) => {
      if (error) {
        console.error(`[automation] Script error for ${twinId}:`, error.message);
        resolve({ result: "error", error: error.message, stderr });
      } else {
        console.log(`[automation] Script executed for ${twinId}:`, stdout.slice(0, 200));
        resolve({ result: "executed", stdout: stdout.slice(0, 1000) });
      }
    });
  });
}

module.exports = { executeAction };