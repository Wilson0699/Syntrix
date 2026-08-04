const orchModel = require("../models/twinOrchestration.model");
const { executeOrchestration } = require("../domain/orchestrationEngine");

// ── CRUD Endpoints ───────────────────────────────────────────────────────

exports.list = async (req, res) => {
  try {
    const orchestrations = await orchModel.listOrchestrations();
    res.json(orchestrations);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

exports.get = async (req, res) => {
  try {
    const orch = await orchModel.findOrchestrationById(req.params.id);
    if (!orch) return res.status(404).json({ error: "Orchestration not found" });
    res.json(orch);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

exports.create = async (req, res) => {
  const { name, description, trigger_type, trigger_match, steps, cooldown_seconds, max_depth } = req.body;
  if (!name) return res.status(400).json({ error: "Name is required" });

  try {
    const orch = await orchModel.createOrchestration({
      name, description, triggerType: trigger_type, triggerMatch: trigger_match,
      steps, cooldownSeconds: cooldown_seconds, maxDepth: max_depth,
    });
    res.status(201).json(orch);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const orch = await orchModel.updateOrchestration(req.params.id, req.body);
    if (!orch) return res.status(404).json({ error: "Orchestration not found" });
    res.json(orch);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const orch = await orchModel.deleteOrchestration(req.params.id);
    if (!orch) return res.status(404).json({ error: "Orchestration not found" });
    res.json({ deleted: true, orchestration: orch });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

exports.toggle = async (req, res) => {
  const { enabled } = req.body;
  try {
    const orch = await orchModel.toggleOrchestration(req.params.id, enabled);
    if (!orch) return res.status(404).json({ error: "Orchestration not found" });
    res.json(orch);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// ── Execution ────────────────────────────────────────────────────────────

exports.execute = async (req, res) => {
  try {
    const orch = await orchModel.findOrchestrationById(req.params.id);
    if (!orch) return res.status(404).json({ error: "Orchestration not found" });

    executeOrchestration(orch, { twin_id: req.body?.twin_id, topic: "manual" });
    res.json({ status: "started", orchestration_id: orch.id, name: orch.name });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// ── Runs ─────────────────────────────────────────────────────────────────

exports.getRuns = async (req, res) => {
  try {
    const runs = await orchModel.getRunsForOrchestration(req.params.id);
    res.json(runs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

exports.getRecentRuns = async (req, res) => {
  try {
    const runs = await orchModel.getRecentRuns(parseInt(req.query.limit) || 50);
    res.json(runs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};