const automationModel = require("../models/twinAutomation.model");

// ── GET /automation/rules ─────────────────────────────────────────────────
// List all automation rules (optionally filter by twin)
exports.listRules = async (req, res) => {
  const { twin_id } = req.query;
  try {
    const rules = twin_id
      ? await automationModel.findRulesForTwin(twin_id, false)
      : await automationModel.listAllRules();
    res.json(rules);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// ── GET /automation/rules/:id ─────────────────────────────────────────────
// Get a single rule by ID
exports.getRule = async (req, res) => {
  const { id } = req.params;
  try {
    const rule = await automationModel.findRuleById(id);
    if (!rule) return res.status(404).json({ error: "Rule not found" });
    res.json(rule);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// ── POST /automation/rules ────────────────────────────────────────────────
// Create a new automation rule
exports.createRule = async (req, res) => {
  const { twin_id, name, description, trigger_type, trigger_match, action_type, action_payload, cooldown_seconds } = req.body;
  try {
    const rule = await automationModel.createRule({
      twinId: twin_id,
      name,
      description,
      triggerType: trigger_type,
      triggerMatch: trigger_match,
      actionType: action_type,
      actionPayload: action_payload,
      cooldownSeconds: cooldown_seconds || 30,
    });
    res.status(201).json(rule);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// ── PUT /automation/rules/:id ─────────────────────────────────────────────
// Update an existing rule
exports.updateRule = async (req, res) => {
  const { id } = req.params;
  try {
    const rule = await automationModel.updateRule(id, req.body);
    if (!rule) return res.status(404).json({ error: "Rule not found" });
    res.json(rule);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// ── DELETE /automation/rules/:id ──────────────────────────────────────────
// Delete a rule
exports.deleteRule = async (req, res) => {
  const { id } = req.params;
  try {
    const rule = await automationModel.deleteRule(id);
    if (!rule) return res.status(404).json({ error: "Rule not found" });
    res.json({ deleted: true, rule });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// ── POST /automation/rules/:id/toggle ─────────────────────────────────────
// Enable or disable a rule
exports.toggleRule = async (req, res) => {
  const { id } = req.params;
  const { enabled } = req.body;
  try {
    const rule = await automationModel.toggleRule(id, enabled);
    if (!rule) return res.status(404).json({ error: "Rule not found" });
    res.json(rule);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// ── GET /automation/log/:twinId ───────────────────────────────────────────
// Get automation execution log for a twin
exports.getAutomationLog = async (req, res) => {
  const { twinId } = req.params;
  try {
    const log = await automationModel.getAutomationLog(twinId);
    res.json(log);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};