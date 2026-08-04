/**
 * UI Push — WebSocket broadcast layer for real-time UI updates
 *
 * Maintains a set of connected WebSocket clients and broadcasts
 * events to all of them. Used by event handlers to push lifecycle
 * changes, KPI updates, and alerts to the dashboard in real time.
 */

let sockets = new Set();

const UiPush = {
  /**
   * Register a WebSocket connection
   * @param {object} ws - WebSocket instance
   */
  register(ws) {
    sockets.add(ws);
    console.log(`[uipush] Client connected (${sockets.size} total)`);

    ws.on("close", () => {
      sockets.delete(ws);
      console.log(`[uipush] Client disconnected (${sockets.size} remaining)`);
    });

    ws.on("error", (err) => {
      console.error(`[uipush] Socket error:`, err.message);
      sockets.delete(ws);
    });
  },

  /**
   * Broadcast a message to all connected WebSocket clients
   * @param {string} topic - Event topic
   * @param {object} payload - Event data
   */
  async broadcast(topic, payload) {
    const message = JSON.stringify({ topic, payload });
    let sent = 0;

    for (const ws of sockets) {
      try {
        ws.send(message);
        sent++;
      } catch (err) {
        console.error(`[uipush] Send error:`, err.message);
        sockets.delete(ws);
      }
    }

    if (sent > 0) {
      console.log(`[uipush] Broadcast ${topic} to ${sent} client(s)`);
    }
  },

  /**
   * Get the number of connected clients
   * @returns {number}
   */
  get clientCount() {
    return sockets.size;
  },
};

module.exports = { UiPush };