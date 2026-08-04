const ruleModel = require("../models/twinKpiAlertRule.model");

exports.list = async (req, res) => {
  const { twin_id } = req.query;
  try {
    const rules = twin_id
      ? await ruleModel.findRules(twin_id, false)
      : await ruleModel.listAllRules();
    res.json(rules);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

exports.get = async (req, res) => {
  try {
    const rule = await ruleModel.findRuleById(req.params.id);
    if (!rule) return res.status(404).json({ error: "Rule not found" });
    res.json(rule);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

exports.create = async (req, res) => {
  const { twin_id, name, metric, operator, threshold, severity, message } = req.body;
  if (!name || !metric || !operator || threshold === undefined) {
    return res.status(400).json({ error: "name, metric, operator, threshold are required" });
  }
  try {
    const rule = await ruleModel.createRule({
      twinId: twin_id, name, metric, operator, threshold, severity, message,
    });
    res.status(201).json(rule);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const rule = await ruleModel.updateRule(req.params.id, req.body);
    if (!rule) return res.status(404).json({ error: "Rule not found" });
    res.json(rule);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const rule = await ruleModel.deleteRule(req.params.id);
    if (!rule) return res.status(404).json({ error: "Rule not found" });
    res.json({ deleted: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

exports.toggle = async (req, res) => {
  const { enabled } = req.body;
  try {
    const rule = await ruleModel.toggleRule(req.params.id, enabled);
    if (!rule) return res.status(404).json({ error: "Rule not found" });
    res.json(rule);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};