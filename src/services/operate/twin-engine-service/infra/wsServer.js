/**
 * WebSocket Server — handles real-time connections for the Twin Dashboard
 *
 * Runs alongside the Express HTTP server. Registers connected clients
 * with the UiPush broadcast system so events flow to the UI in real time.
 */

const { WebSocketServer } = require("ws");
const { UiPush } = require("./uiPush");

let wss = null;

/**
 * Start the WebSocket server alongside the HTTP server
 *
 * @param {object} httpServer - The HTTP server instance
 */
function startWsServer(httpServer) {
  wss = new WebSocketServer({ server: httpServer });        

  console.log("[ws] WebSocket server started");

  wss.on("connection", (ws, req) => {
    console.log(`[ws] Client connected from ${req.socket.remoteAddress}`);

    // Register with UiPush for event broadcasting
    UiPush.register(ws);

    // Send initial connection confirmation
    ws.send(
      JSON.stringify({
        topic: "ws.connected",
        payload: { status: "connected", timestamp: new Date().toISOString() },
      })
    );
  });

  wss.on("error", (err) => {
    console.error("[ws] Server error:", err.message);
  });
}

/**
 * Stop the WebSocket server
 */
function stopWsServer() {
  if (wss) {
    wss.close();
    wss = null;
    console.log("[ws] WebSocket server stopped");
  }
}

module.exports = { startWsServer, stopWsServer };