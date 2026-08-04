const UDM_VERSION = "v1.0";

const UDM_RELATIONSHIP_GRAPH = {
  facility: {
    assets: {
      type: "contains",
      target: "asset",
      cardinality: "1-to-many",
      description: "A facility contains many assets."
    }
  },
  asset: {
    subAssets: {
      type: "contains",
      target: "asset",
      cardinality: "1-to-many",
      description: "Assets can be nested using a parent/child hierarchy."
    },
    signals: {
      type: "exposes",
      target: "signal",
      cardinality: "1-to-many",
      description: "Each asset exposes signals for telemetry and control."
    },
    behavior: {
      type: "has",
      target: "behavior",
      cardinality: "1-to-many",
      description: "Each asset has behavior rules."
    },
    state: {
      type: "has",
      target: "state",
      cardinality: "1-to-many",
      description: "Each asset has many states over time."
    }
  },
  process: {
    assets: {
      type: "references",
      target: "asset",
      cardinality: "many-to-many",
      description: "Processes reference the assets participating in a workflow."
    }
  },
  layout: {
    assets: {
      type: "contains",
      target: "asset",
      cardinality: "many-to-many",
      description: "Layout zones contain assets."
    }
  },
  signal: {
    telemetry: {
      type: "mapsTo",
      target: "telemetry",
      cardinality: "1-to-many",
      description: "Telemetry points map to UDM signals."
    }
  }
};

const RELATIONSHIP_DEFINITIONS = [
  {
    source: "facility",
    relationship: "contains",
    target: "asset",
    cardinality: "1-to-many",
    description: "A facility contains many assets."
  },
  {
    source: "asset",
    relationship: "contains",
    target: "asset",
    cardinality: "1-to-many",
    description: "Assets can be nested using a parent/child hierarchy."
  },
  {
    source: "asset",
    relationship: "exposes",
    target: "signal",
    cardinality: "1-to-many",
    description: "Each asset exposes signals."
  },
  {
    source: "asset",
    relationship: "has",
    target: "behavior",
    cardinality: "1-to-many",
    description: "Each asset has behavior rules."
  },
  {
    source: "asset",
    relationship: "has",
    target: "state",
    cardinality: "1-to-many",
    description: "Each asset has many states over time."
  },
  {
    source: "process",
    relationship: "references",
    target: "asset",
    cardinality: "many-to-many",
    description: "Processes reference assets participating in workflow."
  },
  {
    source: "layout",
    relationship: "contains",
    target: "asset",
    cardinality: "many-to-many",
    description: "Layout zones contain assets."
  },
  {
    source: "signal",
    relationship: "mapsTo",
    target: "telemetry",
    cardinality: "1-to-many",
    description: "Telemetry points map to UDM signals."
  }
];

module.exports = {
  UDM_VERSION,
  UDM_RELATIONSHIP_GRAPH,
  RELATIONSHIP_DEFINITIONS
};
