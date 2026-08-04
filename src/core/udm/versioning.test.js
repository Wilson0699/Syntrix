const test = require("node:test");
const assert = require("node:assert/strict");

const {
  UDM_VERSIONING_FIELDS,
  UDM_LIFECYCLE_LEVELS,
  UDM_VERSIONING_STRATEGY,
  UDM_VERSIONING_API_PATTERN,
  UDM_VERSIONING_STORAGE_MODEL
} = require("./versioning");

test("exports the canonical UDM versioning fields", () => {
  assert.ok(UDM_VERSIONING_FIELDS.includes("version"));
  assert.ok(UDM_VERSIONING_FIELDS.includes("lifecycle_level"));
  assert.ok(UDM_VERSIONING_FIELDS.includes("valid_from"));
  assert.ok(UDM_VERSIONING_FIELDS.includes("valid_to"));
  assert.ok(UDM_VERSIONING_FIELDS.includes("is_latest"));
});

test("defines lifecycle levels and append-only versioning behavior", () => {
  assert.deepEqual(UDM_LIFECYCLE_LEVELS, [
    "conceptual",
    "engineering",
    "physical",
    "operational"
  ]);
  assert.equal(UDM_VERSIONING_STRATEGY.mode, "append-only");
  assert.equal(UDM_VERSIONING_STRATEGY.onChange, "insert-new-version");
  assert.equal(UDM_VERSIONING_STRATEGY.latestLookup, "is_latest = true");
});

test("captures the universal UDM API and storage versioning pattern", () => {
  assert.deepEqual(UDM_VERSIONING_API_PATTERN, [
    "POST /udm/{entity}",
    "PUT /udm/{entity}/{id}",
    "GET /udm/{entity}/{id}",
    "GET /udm/{entity}/{id}/versions"
  ]);
  assert.equal(UDM_VERSIONING_STORAGE_MODEL.primaryKey, "id, version");
  assert.ok(UDM_VERSIONING_STORAGE_MODEL.indexes.includes("is_latest"));
});
