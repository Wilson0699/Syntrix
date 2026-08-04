const twin = require("../models/twin.model");

exports.getTwinState = async (req, res) => {
  const { assetId } = req.params;
  try {
    const state = await twin.getLatestState(assetId);
    if (!state) return res.status(404).json({ error: "Twin state not found" });
    res.json(state);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

exports.getTwinHistory = async (req, res) => {
  const { assetId } = req.params;
  try {
    const history = await twin.getStateHistory(assetId);
    res.json(history);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

exports.getKpiHistory = async (req, res) => {
  const { assetId } = req.params;
  const limit = parseInt(req.query.limit) || 100;
  try {
    const history = await twin.getKpiHistory(assetId, limit);
    // Parse the JSON kpis field for charting convenience
    const parsed = history.map((row) => ({
      ts: row.ts,
      ...(typeof row.kpis === "object" ? row.kpis : {}),
      status: row.status,
      lifecycle_state: row.lifecycle_state,
    }));
    res.json(parsed.reverse()); // chronological order
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};
