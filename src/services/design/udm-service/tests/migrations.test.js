const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");

const migrationDir = path.join(__dirname, "..", "migrations");
const migrationFiles = fs.readdirSync(migrationDir).sort();

const expected = [
  "001_facility.sql",
  "002_asset.sql",
  "003_process.sql",
  "004_layout.sql",
  "005_signal.sql",
  "006_behavior.sql",
  "007_state.sql"
];

test("registers the full UDM migration pack", () => {
  assert.deepEqual(migrationFiles, expected);
});
