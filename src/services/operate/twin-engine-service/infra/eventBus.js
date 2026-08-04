/**
 * Event Bus — Redis-backed pub/sub for event routing
 *
 * Topics:
 *   twin.lifecycle.changed  → UI, alerts, audit
 *   twin.kpi.updated        → UI charts, dashboards
 *   twin.alert.raised       → alerts service, UI
 *   twin.alert.cleared      → alerts service, UI
 *   twin.compute.done       → monitoring
 */

const redis = require("redis");

const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";

let pubClient = null;
let subClient = null;

/**
 * Initialize Redis connections
 */
async function initRedis() {
  if (!pubClient) {
    pubClient = redis.createClient({ url: REDIS_URL });
    pubClient.on("error", (err) => console.error("[eventbus] Redis pub error:", err.message));
    await pubClient.connect();
  }
  if (!subClient) {
    subClient = redis.createClient({ url: REDIS_URL });
    subClient.on("error", (err) => console.error("[eventbus] Redis sub error:", err.message));
    await subClient.connect();
  }
}

const EventBus = {
  /**
   * Publish a message to a topic
   * @param {string} topic - Event topic name
   * @param {object} payload - Event data
   */
  async publish(topic, payload) {
    const event = {
      topic,
      payload,
      timestamp: new Date().toISOString(),
    };

    try {
      await initRedis();
      await pubClient.publish(topic, JSON.stringify(payload));
      console.log(`[eventbus] Published: ${topic}`);
    } catch (err) {
      // Fallback: log to console if Redis is unavailable
      console.log(`[eventbus] (console) ${topic}`, JSON.stringify(payload, null, 0));
    }

    return event;
  },

  /**
   * Subscribe to a topic and handle messages
   * @param {string} topic - Topic to subscribe to
   * @param {function} handler - Handler function (receives parsed payload)
   */
  async subscribe(topic, handler) {
    try {
      await initRedis();
      await subClient.subscribe(topic, (message) => {
        try {
          const payload = JSON.parse(message);
          handler(payload);
        } catch (err) {
          console.error(`[eventbus] Handler error on ${topic}:`, err.message);
        }
      });
      console.log(`[eventbus] Subscribed: ${topic}`);
    } catch (err) {
      console.error(`[eventbus] Subscribe failed for ${topic}:`, err.message);
    }
  },

  /**
   * Disconnect Redis clients
   */
  async disconnect() {
    if (pubClient) {
      await pubClient.quit();
      pubClient = null;
    }
    if (subClient) {
      await subClient.quit();
      subClient = null;
    }
    console.log("[eventbus] Disconnected");
  },
};

module.exports = { EventBus };
