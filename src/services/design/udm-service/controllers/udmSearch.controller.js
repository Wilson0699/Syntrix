const udmModel = require("../models/udm.model");

/**
 * GET /udm/search?q=...
 *
 * Unified search across all UDM entities.
 * Returns five buckets: models, fields, relationships, versions
 */
exports.searchUdm = async (req, res) => {
  const q = req.query.q?.trim();
  if (!q) {
    return res.json({ models: [], fields: [], relationships: [], versions: [] });
  }

  try {
    const [models, fields, relationships, versions] = await Promise.all([
      udmModel.searchModels(q),
      udmModel.searchFields(q),
      udmModel.searchRelationships(q),
      udmModel.searchVersions(q),
    ]);

    res.json({ models, fields, relationships, versions });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Search failed", details: err.message });
  }
};