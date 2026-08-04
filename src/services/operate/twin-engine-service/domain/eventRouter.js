/**
 * Event Router — central dispatcher for all platform events
 *
 * Routes incoming events to the appropriate handler based on topic.
 * Called by the Redis subscription handler for each event.
 */

const { handleLifecycleChange } = require("./handlers/lifecycleHandler");
const { handleKpiUpdate } = require("./handlers/kpiHandler");
const { handleAlertRaised, handleAlertCleared } = require("./handlers/alertHandler");
const { processAutomationEvent } = require("./automationEngine");
const { executeOrchestration } = require("./orchestrationEngine");
const orchModel = require("../models/twinOrchestration.model");

const TOPIC_HANDLERS = {
  "twin.lifecycle.changed": handleLifecycleChange,
  "twin.kpi.updated": handleKpiUpdate,
  "twin.alert.raised": handleAlertRaised,
  "twin.alert.cleared": handleAlertCleared,
};

const AUTOMATION_TOPICS = new Set([
  "twin.lifecycle.changed",
  "twin.kpi.updated",
  "twin.alert.raised",
]);

/**
 * Route an event to its handler and automation engine
 *
 * @param {string} topic - The event topic
 * @param {object} payload - The event payload
 */
async function routeEvent(topic, payload) {
  // 1. Run automation engine first (reacts to events)
  if (AUTOMATION_TOPICS.has(topic)) {
    try {
      await processAutomationEvent(topic, payload);
    } catch (err) {
      console.error(`[router] Automation error for ${topic}:`, err.message);
    }
  }

  // 1b. Run orchestrations that match this event
  try {
    const orchestrations = await orchModel.findOrchestrationsByTrigger(topic, payload);
    for (const orch of orchestrations) {
      executeOrchestration(orch, { twin_id: payload.twin_id, topic, payload });
    }
  } catch (err) {
    console.error(`[router] Orchestration error for ${topic}:`, err.message);
  }

  // 2. Run registered handlers
  const handler = TOPIC_HANDLERS[topic];
  if (!handler) {
    console.log(`[router] No handler for topic: ${topic}`);
    return;
  }

  try {
    await handler(payload);
  } catch (err) {
    console.error(`[router] Handler error for ${topic}:`, err.message);
  }
}

module.exports = { routeEvent };
