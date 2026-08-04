const test = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");

const udmRoutes = require("../routes/udm");

function collectRoutePaths(router, prefix = "") {
  const routes = [];

  for (const layer of router.stack || []) {
    if (layer.route) {
      const methods = Object.keys(layer.route.methods).filter(Boolean).join(",");
      routes.push(`${methods} ${prefix}${layer.route.path}`);
    } else if (layer.name === "router" && layer.handle && layer.handle.stack) {
      const childPrefix = prefix + (layer.regexp && layer.regexp.source.includes("\\/udm") ? "" : "");
      routes.push(...collectRoutePaths(layer.handle, prefix));
    }
  }

  return routes;
}

test("registers REST routes for all UDM entities", () => {
  const app = express();
  app.use("/udm", udmRoutes);

  const routes = collectRoutePaths(app._router, "/udm");

  assert.ok(routes.some((route) => route.includes("/facility")));
  assert.ok(routes.some((route) => route.includes("/asset")));
  assert.ok(routes.some((route) => route.includes("/process")));
  assert.ok(routes.some((route) => route.includes("/layout")));
  assert.ok(routes.some((route) => route.includes("/signal")));
  assert.ok(routes.some((route) => route.includes("/behavior")));
  assert.ok(routes.some((route) => route.includes("/state")));
});
