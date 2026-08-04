const express = require("express");
const router = express.Router();
const udm = require("../controllers/udm.controller");
const udmSearch = require("../controllers/udmSearch.controller");
const udmGraph = require("../controllers/udmGraph.controller");
const udmValidation = require("../controllers/udmValidation.controller");

router.post("/facility", udm.createFacility);
router.put("/facility/:id", udm.updateFacility);
router.get("/facility/:id", udm.getFacilityLatest);
router.get("/facility/:id/versions", udm.getFacilityVersions);

router.post("/asset", udm.createAsset);
router.put("/asset/:id", udm.updateAsset);
router.get("/asset/:id", udm.getAssetLatest);
router.get("/asset/:id/versions", udm.getAssetVersions);

router.post("/process", udm.createProcess);
router.put("/process/:id", udm.updateProcess);
router.get("/process/:id", udm.getProcessLatest);
router.get("/process/:id/versions", udm.getProcessVersions);

router.post("/layout", udm.createLayout);
router.put("/layout/:id", udm.updateLayout);
router.get("/layout/:id", udm.getLayoutLatest);
router.get("/layout/:id/versions", udm.getLayoutVersions);

router.post("/signal", udm.createSignal);
router.put("/signal/:id", udm.updateSignal);
router.get("/signal/:id", udm.getSignalLatest);
router.get("/signal/:id/versions", udm.getSignalVersions);

router.post("/behavior", udm.createBehavior);
router.put("/behavior/:id", udm.updateBehavior);
router.get("/behavior/:id", udm.getBehaviorLatest);
router.get("/behavior/:id/versions", udm.getBehaviorVersions);

router.post("/state", udm.createState);
router.put("/state/:id", udm.updateState);
router.get("/state/:id", udm.getStateLatest);
router.get("/state/:id/versions", udm.getStateVersions);

// ── Search ────────────────────────────────────────────────────────────────
router.get("/search", udmSearch.searchUdm);

// ── Graph Queries ─────────────────────────────────────────────────────────
router.get("/graph", udmGraph.getFullGraph);
router.get("/graph/:modelId/neighbors", udmGraph.getNeighbors);
router.get("/graph/path", udmGraph.getPath);
router.get("/graph/:modelId/dependencies", udmGraph.getDependencies);

// ── Validation ────────────────────────────────────────────────────────────
router.post("/validate", udmValidation.validate);
router.get("/validation/rules", udmValidation.getRules);
router.get("/validation/rules/:entityType", udmValidation.getRulesForEntity);

module.exports = router;
