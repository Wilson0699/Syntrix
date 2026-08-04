const { RELATIONSHIP_DEFINITIONS, UDM_RELATIONSHIP_GRAPH } = require("../../../core/udm/relationships");

const ENTITY_TYPES = ["facility", "asset", "process", "layout", "signal", "behavior", "state"];

/**
 * Build an adjacency list from the UDM relationship definitions
 */
function buildGraph() {
  const adj = {};
  ENTITY_TYPES.forEach((t) => (adj[t] = []));

  RELATIONSHIP_DEFINITIONS.forEach((rel) => {
    const source = rel.source;
    const target = rel.target;

    if (!adj[source]) adj[source] = [];
    if (!adj[target]) adj[target] = [];

    adj[source].push({ target: rel.target, relationship: rel.relationship, cardinality: rel.cardinality, direction: "outgoing" });
    if (rel.source !== rel.target) {
      adj[target].push({ target: rel.source, relationship: rel.relationship, cardinality: rel.cardinality, direction: "incoming" });
    }
  });

  return adj;
}

/**
 * GET /udm/graph/:modelId/neighbors
 * Returns all direct neighbors of a given model type
 */
exports.getNeighbors = async (req, res) => {
  const { modelId } = req.params;
  const adj = buildGraph();

  const relationships = adj[modelId] || [];
  const neighborTypes = [...new Set(relationships.map((r) => r.target))];

  res.json({
    model_id: modelId,
    relationships,
    neighbor_types: neighborTypes,
    neighbor_count: neighborTypes.length,
  });
};

/**
 * GET /udm/graph/path?from=...&to=...
 * BFS shortest path between two model types
 */
exports.getPath = async (req, res) => {
  const { from, to } = req.query;

  if (!from || !to) {
    return res.status(400).json({ error: "Both 'from' and 'to' query params are required" });
  }

  if (!ENTITY_TYPES.includes(from) && from !== "telemetry") {
    return res.status(400).json({ error: `Unknown model type: ${from}` });
  }
  if (!ENTITY_TYPES.includes(to) && to !== "telemetry") {
    return res.status(400).json({ error: `Unknown model type: ${to}` });
  }

  const adj = buildGraph();

  // BFS
  const queue = [from];
  const visited = new Set([from]);
  const parent = {};
  const parentRel = {};

  while (queue.length > 0) {
    const current = queue.shift();

    if (current === to) break;

    const neighbors = adj[current] || [];
    for (const n of neighbors) {
      if (!visited.has(n.target)) {
        visited.add(n.target);
        parent[n.target] = current;
        parentRel[n.target] = n.relationship;
        queue.push(n.target);
      }
    }
  }

  if (!visited.has(to)) {
    return res.status(404).json({ error: `No path found from ${from} to ${to}` });
  }

  // Reconstruct path
  const path = [];
  let cur = to;
  while (cur && cur !== from) {
    path.unshift({
      model: cur,
      relationship: parentRel[cur] || null,
    });
    cur = parent[cur];
  }
  path.unshift({ model: from, relationship: null });

  // Full path with edges
  const pathEdges = [];
  for (let i = 0; i < path.length - 1; i++) {
    pathEdges.push({
      from: path[i].model,
      to: path[i + 1].model,
      relationship: path[i + 1].relationship,
    });
  }

  res.json({
    from,
    to,
    path: path.map((p) => p.model),
    path_length: path.length - 1,
    edges: pathEdges,
  });
};

/**
 * GET /udm/graph/:modelId/dependencies
 * Recursively traverse outgoing edges to build dependency subgraph
 */
exports.getDependencies = async (req, res) => {
  const { modelId } = req.params;
  const adj = buildGraph();

  // DFS to collect all transitive dependencies
  const visited = new Set();
  const dependencies = [];
  const stack = [...(adj[modelId] || []).map((n) => ({ ...n, depth: 1 }))];
  visited.add(modelId);

  while (stack.length > 0) {
    const current = stack.shift();
    if (visited.has(current.target)) continue;
    visited.add(current.target);

    dependencies.push({
      model: current.target,
      relationship: current.relationship,
      direction: current.direction,
      depth: current.depth,
    });

    const nextNeighbors = adj[current.target] || [];
    for (const n of nextNeighbors) {
      if (!visited.has(n.target) && n.direction === "outgoing") {
        stack.push({ ...n, depth: current.depth + 1 });
      }
    }
  }

  res.json({
    model_id: modelId,
    dependency_count: dependencies.length,
    dependencies,
    impact_analysis: `Changing or removing ${modelId} affects ${dependencies.length} related model types`,
  });
};

/**
 * GET /udm/graph
 * Full graph representation
 */
exports.getFullGraph = async (req, res) => {
  const adj = buildGraph();

  const nodes = ENTITY_TYPES.map((t) => ({
    id: t,
    label: t,
    type: t,
    neighbors: (adj[t] || []).length,
  }));

  nodes.push({ id: "telemetry", label: "telemetry", type: "external", neighbors: 1 });

  const edges = RELATIONSHIP_DEFINITIONS.map((r) => ({
    source: r.source,
    target: r.target,
    relationship: r.relationship,
    cardinality: r.cardinality,
  }));

  res.json({ nodes, edges });
};