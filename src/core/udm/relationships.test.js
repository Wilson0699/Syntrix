const test = require("node:test");
const assert = require("node:assert/strict");

const {
  UDM_VERSION,
  UDM_RELATIONSHIP_GRAPH,
  RELATIONSHIP_DEFINITIONS
} = require("./relationships");

test("exports the canonical UDM relationship graph for v1.0", () => {
  assert.equal(UDM_VERSION, "v1.0");
  assert.ok(UDM_RELATIONSHIP_GRAPH.facility.assets);
  assert.ok(UDM_RELATIONSHIP_GRAPH.asset.subAssets);
  assert.ok(UDM_RELATIONSHIP_GRAPH.asset.signals);
  assert.ok(UDM_RELATIONSHIP_GRAPH.asset.behavior);
  assert.ok(UDM_RELATIONSHIP_GRAPH.asset.state);
  assert.ok(UDM_RELATIONSHIP_GRAPH.process.assets);
  assert.ok(UDM_RELATIONSHIP_GRAPH.layout.assets);
  assert.ok(UDM_RELATIONSHIP_GRAPH.signal.telemetry);
});

test("captures the many-to-many relationships for process and layout", () => {
  const processRelation = RELATIONSHIP_DEFINITIONS.find(
    (entry) => entry.source === "process" && entry.target === "asset"
  );
  const layoutRelation = RELATIONSHIP_DEFINITIONS.find(
    (entry) => entry.source === "layout" && entry.target === "asset"
  );

  assert.ok(processRelation);
  assert.equal(processRelation.cardinality, "many-to-many");
  assert.ok(layoutRelation);
  assert.equal(layoutRelation.cardinality, "many-to-many");
});
