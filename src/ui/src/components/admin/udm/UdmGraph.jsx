import { useEffect, useState } from "react";
import { udm } from "../../../services/udm";

const ENTITY_COLORS = {
  facility: "#3b82f6",
  asset: "#22c55e",
  process: "#f59e0b",
  layout: "#8b5cf6",
  signal: "#ef4444",
  behavior: "#ec4899",
  state: "#6366f1",
  telemetry: "#14b8a6",
};

const ENTITY_NAMES = ["facility", "asset", "process", "layout", "signal", "behavior", "state", "telemetry"];

function computePositions() {
  const positions = {};
  const cols = 3;
  const spacingX = 160;
  const spacingY = 100;
  const startX = 80;
  const startY = 40;

  ENTITY_NAMES.forEach((name, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    positions[name] = {
      x: startX + col * spacingX,
      y: startY + row * spacingY,
    };
  });

  return positions;
}

export default function UdmGraph({ onSelectModel }) {
  const [positions, setPositions] = useState({});
  const [selectedNode, setSelectedNode] = useState(null);
  const [neighbors, setNeighbors] = useState(null);
  const [dependencies, setDependencies] = useState(null);
  const [pathResult, setPathResult] = useState(null);
  const [pathFrom, setPathFrom] = useState("");
  const [pathTo, setPathTo] = useState("");
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState("graph"); // "graph" | "neighbors" | "dependencies" | "path"

  useEffect(() => {
    setPositions(computePositions());
  }, []);

  const handleNodeClick = async (type) => {
    setSelectedNode(type);
    setTab("neighbors");

    try {
      setLoading(true);
      const [neighborData, depData] = await Promise.all([
        udm.getNeighbors(type),
        udm.getDependencies(type),
      ]);
      setNeighbors(neighborData);
      setDependencies(depData);
    } catch (err) {
      setNeighbors(null);
      setDependencies(null);
    } finally {
      setLoading(false);
    }
  };

  const handlePathSearch = async () => {
    if (!pathFrom || !pathTo) return;
    try {
      setLoading(true);
      const result = await udm.getPath(pathFrom, pathTo);
      setPathResult(result);
    } catch (err) {
      setPathResult({ error: err.message || "No path found" });
    } finally {
      setLoading(false);
    }
  };

  const handleSelectModel = (type) => {
    if (onSelectModel) onSelectModel(type, "", type);
  };

  const pathSet = pathResult?.path ? new Set(pathResult.path) : new Set();
  const pathEdges = pathResult?.edges || [];

  const nodeRadius = 30;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      {/* Graph Visualization */}
      <div style={containerStyle}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
          <h4 style={{ margin: 0 }}>UDM Relationship Graph</h4>
          <div style={{ display: "flex", gap: "0.25rem" }}>
            {["graph", "neighbors", "dependencies", "path"].map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                style={{
                  padding: "3px 10px",
                  fontSize: "0.65rem",
                  background: tab === t ? "#3b82f6" : "#f3f4f6",
                  color: tab === t ? "#fff" : "#333",
                  border: "1px solid #ccc",
                  borderRadius: "4px",
                  cursor: "pointer",
                  textTransform: "capitalize",
                }}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div style={{ position: "relative", width: "100%", height: 360 }}>
          <svg width="100%" height="100%" viewBox="0 0 520 340">
            {/* Draw edges */}
            {RELATIONSHIP_LABELS.map((rel, i) => {
              const from = positions[rel.from];
              const to = positions[rel.to];
              if (!from || !to) return null;

              const isHighlighted = pathEdges.some(
                (e) => e.from === rel.from && e.to === rel.to
              );

              return (
                <g key={i}>
                  <line
                    x1={from.x}
                    y1={from.y}
                    x2={to.x}
                    y2={to.y}
                    stroke={isHighlighted ? "#f59e0b" : rel.color}
                    strokeWidth={isHighlighted ? 4 : 2}
                    strokeOpacity={isHighlighted ? 1 : 0.5}
                    strokeDasharray={rel.from === rel.to ? "4,4" : "none"}
                  />
                  <text
                    x={(from.x + to.x) / 2}
                    y={(from.y + to.y) / 2 - 8}
                    textAnchor="middle"
                    fontSize={isHighlighted ? 11 : 9}
                    fill={isHighlighted ? "#f59e0b" : rel.color}
                    fontWeight={isHighlighted ? "bold" : "bold"}
                  >
                    {rel.label}
                  </text>
                </g>
              );
            })}

            {/* Draw nodes */}
            {ENTITY_NAMES.map((name) => {
              const pos = positions[name];
              if (!pos) return null;

              const isSelected = selectedNode === name;
              const isOnPath = pathSet.has(name);
              const isNeighbor = neighbors?.neighbor_types?.includes(name);
              const glowColor = isOnPath ? "#f59e0b" : isSelected ? "#3b82f6" : null;

              return (
                <g
                  key={name}
                  onClick={() => handleNodeClick(name)}
                  style={{ cursor: "pointer" }}
                >
                  {glowColor && (
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={nodeRadius + 6}
                      fill="none"
                      stroke={glowColor}
                      strokeWidth={3}
                      strokeOpacity={0.6}
                    />
                  )}
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={nodeRadius}
                    fill={ENTITY_COLORS[name] || "#6b7280"}
                    fillOpacity={isNeighbor ? 1 : 0.85}
                    stroke="#fff"
                    strokeWidth={2}
                  />
                  <text
                    x={pos.x}
                    y={pos.y}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="#fff"
                    fontSize={10}
                    fontWeight="bold"
                  >
                    {name}
                  </text>
                  {name === "telemetry" && (
                    <text
                      x={pos.x}
                      y={pos.y}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill="#fff"
                      fontSize={6}
                      dy={12}
                    >
                      (external)
                    </text>
                  )}
                </g>
              );
            })}
          </svg>

          {/* Legend */}
          <div style={legendStyle}>
            <strong>Legend:</strong>
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginTop: 2 }}>
              <span><span style={{ color: "#22c55e" }}>-</span> contains</span>
              <span><span style={{ color: "#3b82f6" }}>-</span> exposes</span>
              <span><span style={{ color: "#f59e0b" }}>-</span> has/references</span>
              <span><span style={{ color: "#ec4899" }}>-</span> mapsTo</span>
            </div>
          </div>
        </div>
      </div>

      {/* Panel content based on tab */}
      {tab === "neighbors" && selectedNode && (
        <div style={panelStyle}>
          <h4 style={{ margin: "0 0 0.5rem 0" }}>
            Neighbors: <span style={{ color: ENTITY_COLORS[selectedNode] }}>{selectedNode}</span>
          </h4>
          {loading && <div style={{ color: "#999", fontSize: "0.8rem" }}>Loading...</div>}
          {neighbors && (
            <div>
              <div style={{ fontSize: "0.8rem", color: "#666", marginBottom: "0.5rem" }}>
                {neighbors.neighbor_count} direct neighbor type{neighbors.neighbor_count !== 1 ? "s" : ""}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.3rem" }}>
                {neighbors.relationships?.map((r, i) => (
                  <div
                    key={i}
                    onClick={() => handleSelectModel(r.target)}
                    style={{
                      padding: "0.3rem 0.5rem",
                      background: "#f9fafb",
                      border: "1px solid #e5e7eb",
                      borderRadius: "6px",
                      fontSize: "0.75rem",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.3rem",
                    }}
                  >
                    <span
                      style={{
                        display: "inline-block",
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        background: ENTITY_COLORS[r.target] || "#6b7280",
                      }}
                    />
                    <strong>{r.target}</strong>
                    <span style={{ color: "#666" }}>({r.relationship})</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === "dependencies" && selectedNode && (
        <div style={panelStyle}>
          <h4 style={{ margin: "0 0 0.5rem 0" }}>
            Dependencies: <span style={{ color: ENTITY_COLORS[selectedNode] }}>{selectedNode}</span>
          </h4>
          {loading && <div style={{ color: "#999", fontSize: "0.8rem" }}>Loading...</div>}
          {dependencies && (
            <div>
              <div style={{ fontSize: "0.8rem", color: "#666", marginBottom: "0.5rem" }}>
                {dependencies.impact_analysis}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                {dependencies.dependencies?.map((d, i) => (
                  <div
                    key={i}
                    onClick={() => handleSelectModel(d.model)}
                    style={{
                      padding: "0.3rem 0.5rem",
                      background: "#f9fafb",
                      border: "1px solid #e5e7eb",
                      borderRadius: "4px",
                      fontSize: "0.75rem",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.3rem",
                    }}
                  >
                    <span
                      style={{
                        display: "inline-block",
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        background: ENTITY_COLORS[d.model] || "#6b7280",
                      }}
                    />
                    <strong>{d.model}</strong>
                    <span style={{ color: "#666" }}>(depth {d.depth}, {d.relationship})</span>
                  </div>
                ))}
                {dependencies.dependencies?.length === 0 && (
                  <div style={{ color: "#999", fontSize: "0.8rem" }}>No transitive dependencies</div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === "path" && (
        <div style={panelStyle}>
          <h4 style={{ margin: "0 0 0.5rem 0" }}>Path Finder</h4>
          <div style={{ display: "flex", gap: "0.4rem", marginBottom: "0.5rem" }}>
            <select
              value={pathFrom}
              onChange={(e) => setPathFrom(e.target.value)}
              style={selectStyle}
            >
              <option value="">From...</option>
              {ENTITY_NAMES.map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
            <select
              value={pathTo}
              onChange={(e) => setPathTo(e.target.value)}
              style={selectStyle}
            >
              <option value="">To...</option>
              {ENTITY_NAMES.map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
            <button
              onClick={handlePathSearch}
              disabled={!pathFrom || !pathTo || loading}
              style={{
                padding: "6px 12px",
                fontSize: "0.75rem",
                background: "#6366f1",
                color: "#fff",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              Find Path
            </button>
          </div>

          {loading && <div style={{ color: "#999", fontSize: "0.8rem" }}>Searching...</div>}

          {pathResult?.error && (
            <div style={{ color: "#ef4444", fontSize: "0.8rem" }}>{pathResult.error}</div>
          )}

          {pathResult?.path && !pathResult.error && (
            <div>
              <div style={{ fontSize: "0.8rem", color: "#666", marginBottom: "0.4rem" }}>
                Shortest path: {pathResult.path_length} hop{pathResult.path_length !== 1 ? "s" : ""}
              </div>
              <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "0.25rem" }}>
                {pathResult.path.map((step, i) => (
                  <span key={i} style={{ display: "flex", alignItems: "center", gap: "0.2rem" }}>
                    <span
                      style={{
                        padding: "2px 8px",
                        borderRadius: "12px",
                        fontSize: "0.75rem",
                        fontWeight: "bold",
                        color: "#fff",
                        background: ENTITY_COLORS[step] || "#6b7280",
                      }}
                    >
                      {step}
                    </span>
                    {i < pathResult.path.length - 1 && (
                      <span style={{ color: "#f59e0b", fontSize: "0.7rem" }}>
                        {pathResult.edges?.[i]?.relationship || "→"}
                      </span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const RELATIONSHIP_LABELS = [
  { from: "facility", to: "asset", label: "contains", color: "#22c55e" },
  { from: "asset", to: "asset", label: "contains", color: "#22c55e" },
  { from: "asset", to: "signal", label: "exposes", color: "#3b82f6" },
  { from: "asset", to: "behavior", label: "has", color: "#f59e0b" },
  { from: "asset", to: "state", label: "has", color: "#f59e0b" },
  { from: "process", to: "asset", label: "references", color: "#f59e0b" },
  { from: "layout", to: "asset", label: "contains", color: "#22c55e" },
  { from: "signal", to: "telemetry", label: "mapsTo", color: "#ec4899" },
];

const containerStyle = {
  padding: "0.75rem",
  border: "1px solid #e5e7eb",
  borderRadius: "8px",
  background: "#fff",
  overflow: "hidden",
};

const panelStyle = {
  padding: "0.75rem",
  border: "1px solid #e5e7eb",
  borderRadius: "8px",
  background: "#fff",
};

const legendStyle = {
  position: "absolute",
  bottom: 8,
  right: 8,
  padding: "4px 8px",
  background: "#fff",
  border: "1px solid #e5e7eb",
  borderRadius: "4px",
  fontSize: "0.6rem",
};

const selectStyle = {
  padding: "5px 8px",
  fontSize: "0.75rem",
  border: "1px solid #d1d5db",
  borderRadius: "4px",
  flex: 1,
};