/**
 * Automation Engine — evaluates events against automation rules
 * and executes matching actions.
 *
 * This is the core logic that makes Syntrix autonomous. It listens
 * to routed events (alert.raised, lifecycle.changed, kpi.updated)
 * and checks if any enabled rules match the event.
 *
 * Safety features:
 *   - Cooldown: prevents the same rule from firing too frequently
 *   - Transition validation: set_state actions use canTransition()
 *   - Error handling: failed actions are logged, not crashed
 */

const automationModel = require("../models/twinAutomation.model");
const { executeAction } = require("./automationActions");

// In-memory cooldown tracker: { ruleId: lastTriggeredTimestamp }
const cooldownTracker = {};

/**
 * Process an event through the automation engine
 *
 * @param {string} topic - The event topic (e.g. "twin.alert.raised")
 * @param {object} payload - The event payload
 */
async function processAutomationEvent(topic, payload) {
  const twinId = payload.twin_id;
  if (!twinId) return;

  // Find all enabled rules for this twin
  const rules = await automationModel.findRulesForTwin(twinId, true);

  for (const rule of rules) {
    try {
      await evaluateRule(rule, topic, payload);
    } catch (err) {
      console.error(`[automation] Rule ${rule.id} evaluation error:`, err.message);
    }
  }
}

/**
 * Evaluate a single rule against an event
 */
async function evaluateRule(rule, topic, payload) {
  // ── Cooldown check ──────────────────────────────────────────────────
  const lastTriggered = cooldownTracker[rule.id] || 0;
  const cooldownMs = (rule.cooldown_seconds || 30) * 1000;

  if (Date.now() - lastTriggered < cooldownMs) {
    return; // Still in cooldown — skip
  }

  // ── Trigger matching ────────────────────────────────────────────────
  let matched = false;

  if (rule.trigger_type === "alert" && topic === "twin.alert.raised") {
    const alertType = payload.alert?.type;
    if (alertType === rule.trigger_match) {
      matched = true;
    }
  }

  if (rule.trigger_type === "lifecycle" && topic === "twin.lifecycle.changed") {
    if (payload.to_state === rule.trigger_match) {
      matched = true;
    }
  }

  if (rule.trigger_type === "kpi" && topic === "twin.kpi.updated") {
    if (rule.trigger_match === "health_low" && payload.kpis?.health_score < 0.3) {
      matched = true;
    }
    if (rule.trigger_match === "health_critical" && payload.kpis?.health_score < 0.2) {
      matched = true;
    }
  }

  if (!matched) return;

  // ── Execute action ──────────────────────────────────────────────────
  const actionResult = await executeAction(rule.action_type, {
    ...rule.action_payload,
  }, {
    twin_id: payload.twin_id,
    topic,
    rule_id: rule.id,
  });

  // ── Log execution ───────────────────────────────────────────────────
  await automationModel.logExecution({
    ruleId: rule.id,
    twinId: payload.twin_id,
    triggerEvent: topic,
    actionType: rule.action_type,
    actionPayload: rule.action_payload,
    result: actionResult.result,
    errorMessage: actionResult.error || null,
  });

  // ── Update cooldown ─────────────────────────────────────────────────
  cooldownTracker[rule.id] = Date.now();

  console.log(
    `[automation] Rule "${rule.name || rule.id}" triggered: ${rule.trigger_type}:${rule.trigger_match} → ${rule.action_type} (${actionResult.result})`
  );
}

module.exports = { processAutomationEvent };