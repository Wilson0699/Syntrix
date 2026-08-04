const udmModel = require("../models/udm.model");

async function createEntity(req, res, entityName, defaultLifecycleLevel, createFn) {
  try {
    const payload = {
      ...req.body,
      version: 1,
      lifecycle_level: req.body.lifecycle_level ?? defaultLifecycleLevel,
      is_latest: true
    };

    const entity = await createFn(payload);
    res.json(entity);
  } catch (err) {
    res.status(500).json({ error: `Failed to create ${entityName}`, details: err.message });
  }
}

async function updateEntity(req, res, entityName, defaultLifecycleLevel, getLatestFn, closeVersionFn, createFn) {
  const { id } = req.params;

  try {
    const latest = await getLatestFn(id);
    if (!latest) {
      return res.status(404).json({ error: `${entityName} not found` });
    }

    await closeVersionFn(id, latest.version);

    const payload = {
      ...latest,
      ...req.body,
      id,
      version: latest.version + 1,
      lifecycle_level: req.body.lifecycle_level ?? latest.lifecycle_level ?? defaultLifecycleLevel,
      is_latest: true
    };

    const entity = await createFn(payload);
    return res.json(entity);
  } catch (err) {
    return res.status(500).json({ error: `Failed to update ${entityName}`, details: err.message });
  }
}

async function getLatestEntity(req, res, entityName, getLatestFn) {
  const { id } = req.params;

  try {
    const entity = await getLatestFn(id);
    if (!entity) {
      return res.status(404).json({ error: `${entityName} not found` });
    }

    return res.json(entity);
  } catch (err) {
    return res.status(500).json({ error: `Failed to fetch ${entityName}`, details: err.message });
  }
}

async function getEntityVersions(req, res, entityName, getVersionsFn) {
  const { id } = req.params;

  try {
    const versions = await getVersionsFn(id);
    return res.json(versions);
  } catch (err) {
    return res.status(500).json({ error: `Failed to fetch ${entityName} versions`, details: err.message });
  }
}

exports.createFacility = async (req, res) => {
  return createEntity(req, res, "facility", "conceptual", (payload) => udmModel.insertFacility(payload));
};

exports.updateFacility = async (req, res) => {
  return updateEntity(
    req,
    res,
    "facility",
    "conceptual",
    (id) => udmModel.getLatestFacility(id),
    (id, version) => udmModel.closeFacilityVersion(id, version),
    (payload) => udmModel.insertFacility(payload)
  );
};

exports.getFacilityLatest = async (req, res) => {
  return getLatestEntity(req, res, "facility", (id) => udmModel.getLatestFacility(id));
};

exports.getFacilityVersions = async (req, res) => {
  return getEntityVersions(req, res, "facility", (id) => udmModel.getFacilityVersions(id));
};

exports.createAsset = async (req, res) => {
  return createEntity(req, res, "asset", "conceptual", (payload) => udmModel.insertAsset(payload));
};

exports.updateAsset = async (req, res) => {
  return updateEntity(
    req,
    res,
    "asset",
    "conceptual",
    (id) => udmModel.getLatestAsset(id),
    (id, version) => udmModel.closeAssetVersion(id, version),
    (payload) => udmModel.insertAsset(payload)
  );
};

exports.getAssetLatest = async (req, res) => {
  return getLatestEntity(req, res, "asset", (id) => udmModel.getLatestAsset(id));
};

exports.getAssetVersions = async (req, res) => {
  return getEntityVersions(req, res, "asset", (id) => udmModel.getAssetVersions(id));
};

exports.createProcess = async (req, res) => {
  return createEntity(req, res, "process", "conceptual", (payload) => udmModel.insertProcess(payload));
};

exports.updateProcess = async (req, res) => {
  return updateEntity(
    req,
    res,
    "process",
    "conceptual",
    (id) => udmModel.getLatestProcess(id),
    (id, version) => udmModel.closeProcessVersion(id, version),
    (payload) => udmModel.insertProcess(payload)
  );
};

exports.getProcessLatest = async (req, res) => {
  return getLatestEntity(req, res, "process", (id) => udmModel.getLatestProcess(id));
};

exports.getProcessVersions = async (req, res) => {
  return getEntityVersions(req, res, "process", (id) => udmModel.getProcessVersions(id));
};

exports.createLayout = async (req, res) => {
  return createEntity(req, res, "layout", "conceptual", (payload) => udmModel.insertLayout(payload));
};

exports.updateLayout = async (req, res) => {
  return updateEntity(
    req,
    res,
    "layout",
    "conceptual",
    (id) => udmModel.getLatestLayout(id),
    (id, version) => udmModel.closeLayoutVersion(id, version),
    (payload) => udmModel.insertLayout(payload)
  );
};

exports.getLayoutLatest = async (req, res) => {
  return getLatestEntity(req, res, "layout", (id) => udmModel.getLatestLayout(id));
};

exports.getLayoutVersions = async (req, res) => {
  return getEntityVersions(req, res, "layout", (id) => udmModel.getLayoutVersions(id));
};

exports.createSignal = async (req, res) => {
  return createEntity(req, res, "signal", "conceptual", (payload) => udmModel.insertSignal(payload));
};

exports.updateSignal = async (req, res) => {
  return updateEntity(
    req,
    res,
    "signal",
    "conceptual",
    (id) => udmModel.getLatestSignal(id),
    (id, version) => udmModel.closeSignalVersion(id, version),
    (payload) => udmModel.insertSignal(payload)
  );
};

exports.getSignalLatest = async (req, res) => {
  return getLatestEntity(req, res, "signal", (id) => udmModel.getLatestSignal(id));
};

exports.getSignalVersions = async (req, res) => {
  return getEntityVersions(req, res, "signal", (id) => udmModel.getSignalVersions(id));
};

exports.createBehavior = async (req, res) => {
  return createEntity(req, res, "behavior", "conceptual", (payload) => udmModel.insertBehavior(payload));
};

exports.updateBehavior = async (req, res) => {
  return updateEntity(
    req,
    res,
    "behavior",
    "conceptual",
    (id) => udmModel.getLatestBehavior(id),
    (id, version) => udmModel.closeBehaviorVersion(id, version),
    (payload) => udmModel.insertBehavior(payload)
  );
};

exports.getBehaviorLatest = async (req, res) => {
  return getLatestEntity(req, res, "behavior", (id) => udmModel.getLatestBehavior(id));
};

exports.getBehaviorVersions = async (req, res) => {
  return getEntityVersions(req, res, "behavior", (id) => udmModel.getBehaviorVersions(id));
};

exports.createState = async (req, res) => {
  return createEntity(req, res, "state", "operational", (payload) => udmModel.insertState(payload));
};

exports.updateState = async (req, res) => {
  return updateEntity(
    req,
    res,
    "state",
    "operational",
    (id) => udmModel.getLatestState(id),
    (id, version) => udmModel.closeStateVersion(id, version),
    (payload) => udmModel.insertState(payload)
  );
};

exports.getStateLatest = async (req, res) => {
  return getLatestEntity(req, res, "state", (id) => udmModel.getLatestState(id));
};

exports.getStateVersions = async (req, res) => {
  return getEntityVersions(req, res, "state", (id) => udmModel.getStateVersions(id));
};
