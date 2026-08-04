/**
 * Event Routing Bootstrap — wires Redis subscriptions to the event router
 *
 * Called once when the Twin Engine service starts. Subscribes to all
 * known event topics and routes them through the central dispatcher.
 */

const { EventBus } = require("../infra/eventBus");
const { routeEvent } = require("../domain/eventRouter");

const TOPICS = [
  "twin.lifecycle.changed",
  "twin.kpi.updated",
  "twin.alert.raised",
  "twin.alert.cleared",
];

/**
 * Start event routing — subscribe to all topics
 */
async function startEventRouting() {
  console.log("[bootstrap] Starting event routing...");

  for (const topic of TOPICS) {
    await EventBus.subscribe(topic, (payload) => {
      routeEvent(topic, payload);
    });
  }

  console.log(`[bootstrap] Event routing active for ${TOPICS.length} topics`);
}

module.exports = { startEventRouting };