const alertModel = require("../models/twinAlert.model");

// ── GET /twins/:id/alerts ────────────────────────────────────────────────
// Get all alerts for a twin (active + history)
exports.getTwinAlerts = async (req, res) => {
  const { id } = req.params;
  try {
    const active = await alertModel.getActiveAlerts(id);
    const history = await alertModel.getAlertHistory(id);
    res.json({ twin_id: id, active, history });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// ── GET /twins/:id/alerts/active ─────────────────────────────────────────
// Get only active (uncleared) alerts for a twin
exports.getActiveAlerts = async (req, res) => {
  const { id } = req.params;
  try {
    const alerts = await alertModel.getActiveAlerts(id);
    res.json(alerts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// ── GET /alerts/active ───────────────────────────────────────────────────
// Get all active alerts across all twins
exports.getAllActiveAlerts = async (req, res) => {
  try {
    const alerts = await alertModel.getAllActiveAlerts();
    res.json(alerts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// ── POST /twins/:id/alerts/clear ─────────────────────────────────────────
// Clear all active alerts for a twin (admin action)
exports.clearTwinAlerts = async (req, res) => {
  const { id } = req.params;
  const { type } = req.body;
  try {
    const cleared = await alertModel.clearAlerts(id, type || null);
    res.json({ cleared: cleared.length, alerts: cleared });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// ── POST /alerts/:alertId/clear ──────────────────────────────────────────
// Clear a specific alert by ID
exports.clearAlertById = async (req, res) => {
  const { alertId } = req.params;
  try {
    const alert = await alertModel.clearAlertById(alertId);
    if (!alert) return res.status(404).json({ error: "Alert not found" });
    res.json(alert);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};