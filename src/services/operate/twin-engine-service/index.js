const http = require("http");
const express = require("express");
const twinController = require("./controllers/twin.controller");
const twinLifecycleController = require("./controllers/twinLifecycle.controller");
const twinAlertController = require("./controllers/twinAlert.controller");
const twinAutomationController = require("./controllers/twinAutomation.controller");
const twinOrchestrationController = require("./controllers/twinOrchestration.controller");
const twinKpiAlertRuleController = require("./controllers/twinKpiAlertRule.controller");
const dashboardController = require("./controllers/dashboard.controller");
const { runTwinComputeV2 } = require("./services/twinComputeV2");
const { startScheduler } = require("./services/scheduler");
const { startWsServer } = require("./infra/wsServer");
const { startEventRouting } = require("./bootstrap/eventRouting");

const app = express();
const server = http.createServer(app);

app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "twin-engine ok" });
});

// ── Twin State Routes ────────────────────────────────────────────────────
app.get("/twin/:assetId", twinController.getTwinState);
app.get("/twin/:assetId/history", twinController.getTwinHistory);
app.get("/twin/:assetId/kpis", twinController.getKpiHistory);

// ── Twin Lifecycle Routes ────────────────────────────────────────────────
app.get("/twins", twinLifecycleController.listTwinsByState);
app.get("/twins/:id/lifecycle", twinLifecycleController.getLifecycle);
app.get("/twins/:id/lifecycle/events", twinLifecycleController.getLifecycleEvents);
app.post("/twins/:id/lifecycle/transition", twinLifecycleController.transitionLifecycle);

// ── Twin Alert Routes ────────────────────────────────────────────────────
app.get("/alerts/active", twinAlertController.getAllActiveAlerts);
app.get("/twins/:id/alerts", twinAlertController.getTwinAlerts);
app.get("/twins/:id/alerts/active", twinAlertController.getActiveAlerts);
app.post("/twins/:id/alerts/clear", twinAlertController.clearTwinAlerts);
app.post("/alerts/:alertId/clear", twinAlertController.clearAlertById);

// ── Automation Routes ────────────────────────────────────────────────────
app.get("/automation/rules", twinAutomationController.listRules);
app.get("/automation/rules/:id", twinAutomationController.getRule);
app.post("/automation/rules", twinAutomationController.createRule);
app.put("/automation/rules/:id", twinAutomationController.updateRule);
app.delete("/automation/rules/:id", twinAutomationController.deleteRule);
app.post("/automation/rules/:id/toggle", twinAutomationController.toggleRule);
app.get("/automation/log/:twinId", twinAutomationController.getAutomationLog);

// ── Orchestration Routes ─────────────────────────────────────────────────
app.get("/orchestrations", twinOrchestrationController.list);
app.get("/orchestrations/runs/recent", twinOrchestrationController.getRecentRuns);
app.get("/orchestrations/:id", twinOrchestrationController.get);
app.post("/orchestrations", twinOrchestrationController.create);
app.put("/orchestrations/:id", twinOrchestrationController.update);
app.delete("/orchestrations/:id", twinOrchestrationController.remove);
app.post("/orchestrations/:id/toggle", twinOrchestrationController.toggle);
app.post("/orchestrations/:id/execute", twinOrchestrationController.execute);
app.get("/orchestrations/:id/runs", twinOrchestrationController.getRuns);

// ── KPI Alert Rules Routes ───────────────────────────────────────────────
app.get("/kpi-alert-rules", twinKpiAlertRuleController.list);
app.get("/kpi-alert-rules/:id", twinKpiAlertRuleController.get);
app.post("/kpi-alert-rules", twinKpiAlertRuleController.create);
app.put("/kpi-alert-rules/:id", twinKpiAlertRuleController.update);
app.delete("/kpi-alert-rules/:id", twinKpiAlertRuleController.remove);
app.post("/kpi-alert-rules/:id/toggle", twinKpiAlertRuleController.toggle);

// ── Dashboard Routes ─────────────────────────────────────────────────────
app.get("/dashboard/kpi", dashboardController.getKpiDashboard);

// ── Twin Compute v2 Routes ───────────────────────────────────────────────
// Trigger compute on demand for a specific twin
app.post("/compute/:assetId", async (req, res) => {
  try {
    const result = await runTwinComputeV2(req.params.assetId);
    if (!result) return res.status(404).json({ error: "Twin not found" });
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Trigger compute for all active twins
app.post("/compute", async (req, res) => {
  try {
    const { runScheduledCompute } = require("./services/scheduler");
    await runScheduledCompute();
    res.json({ status: "compute cycle triggered" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Ingestion hook — called by ingestion-service after new telemetry arrives
app.post("/ingestion-hook/:assetId", async (req, res) => {
  try {
    const result = await runTwinComputeV2(req.params.assetId);
    if (!result) return res.status(404).json({ error: "Twin not found" });
    res.json({ status: "compute triggered from ingestion", twin: result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 7001;
server.listen(PORT, () => {
  console.log(`Twin Engine service running on port ${PORT}`);

  // Start WebSocket server for real-time UI updates
  startWsServer(server);

  // Start Redis-backed event routing
  startEventRouting().catch((err) =>
    console.error("[boot] Event routing failed:", err.message)
  );

  // Start the compute scheduler on boot
  startScheduler();
});
