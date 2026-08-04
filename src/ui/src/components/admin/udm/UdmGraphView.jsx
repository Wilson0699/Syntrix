import { useEffect, useRef, useState } from "react";
import * as d3 from "d3";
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

export default function UdmGraphView({ onSelectModel }) {
  const svgRef = useRef(null);
  const [graph, setGraph] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [neighbors, setNeighbors] = useState(null);
  const [dependencies, setDependencies] = useState(null);
  const [hoveredEdge, setHoveredEdge] = useState(null);
  const [pathResult, setPathResult] = useState(null);
  const [pathFrom, setPathFrom] = useState("");
  const [pathTo, setPathTo] = useState("");
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState("graph");

  const ENTITY_NAMES = ["facility", "asset", "process", "layout", "signal", "behavior", "state"];

  // Fetch graph data
  useEffect(() => {
    udm.getGraph().then(setGraph).catch(() => {});
  }, []);

  // D3 force simulation
  useEffect(() => {
    if (!graph || !svgRef.current) return;

    const width = svgRef.current.clientWidth || 800;
    const height = 450;
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    svg.attr("width", width).attr("height", height);

    // Define arrow marker
    svg
      .append("defs")
      .selectAll("marker")
      .data(graph.edges)
      .enter()
      .append("marker")
      .attr("id", (d, i) => `arrow-${i}`)
      .attr("viewBox", "0 -5 10 10")
      .attr("refX", 22)
      .attr("refY", 0)
      .attr("markerWidth", 6)
      .attr("markerHeight", 6)
      .attr("orient", "auto")
      .append("path")
      .attr("d", "M0,-5L10,0L0,5")
      .attr("fill", "#999");

    // Tooltip div
    const tooltip = d3
      .select(svgRef.current.parentNode)
      .append("div")
      .style("position", "absolute")
      .style("background", "#fff")
      .style("border", "1px solid #d1d5db")
      .style("borderRadius", "4px")
      .style("padding", "4px 8px")
      .style("fontSize", "0.75rem")
      .style("pointerEvents", "none")
      .style("opacity", 0);

    const pathSet = pathResult?.path ? new Set(pathResult.path) : new Set();
    const pathEdges = pathResult?.edges || [];
    const neighborSet = neighbors?.neighbor_types ? new Set(neighbors.neighbor_types) : new Set();

    // Simulation
    const simulation = d3
      .forceSimulation(graph.nodes.map((n) => ({ ...n })))
      .force(
        "link",
        d3
          .forceLink(graph.edges.map((e) => ({ ...e })))
          .id((d) => d.id)
          .distance(120)
      )
      .force("charge", d3.forceManyBody().strength(-250))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collision", d3.forceCollide(35));

    // Links
    const link = svg
      .append("g")
      .selectAll("line")
      .data(graph.edges)
      .enter()
      .append("line")
      .attr("stroke", (d) => {
        const isPath = pathEdges.some((e) => e.source === d.source && e.target === d.target);
        return isPath ? "#f59e0b" : "#d1d5db";
      })
      .attr("stroke-width", (d) => {
        const isPath = pathEdges.some((e) => e.source === d.source && e.target === d.target);
        return isPath ? 3 : 1.5;
      })
      .attr("stroke-opacity", 0.6)
      .attr("marker-end", (d, i) => `url(#arrow-${i})`)
      .on("mouseenter", (event, d) => {
        setHoveredEdge(d);
        tooltip.transition().duration(200).style("opacity", 1);
        tooltip
          .html(`<strong>${d.relationship}</strong><br/>${d.source} → ${d.target}`)
          .style("left", event.offsetX + 10 + "px")
          .style("top", event.offsetY - 10 + "px");
      })
      .on("mouseleave", () => {
        setHoveredEdge(null);
        tooltip.transition().duration(200).style("opacity", 0);
      });

    // Link labels
    const linkLabel = svg
      .append("g")
      .selectAll("text")
      .data(graph.edges)
      .enter()
      .append("text")
      .text((d) => d.relationship)
      .attr("font-size", 8)
      .attr("fill", "#666")
      .attr("text-anchor", "middle");

    // Nodes
    const node = svg
      .append("g")
      .selectAll("circle")
      .data(graph.nodes)
      .enter()
      .append("circle")
      .attr("r", 16)
      .attr("fill", (d) => ENTITY_COLORS[d.id] || "#6b7280")
      .attr("stroke", (d) => {
        if (pathSet.has(d.id)) return "#f59e0b";
        if (selectedId === d.id) return "#3b82f6";
        if (neighborSet.has(d.id)) return "#60a5fa";
        return "#fff";
      })
      .attr("stroke-width", (d) => {
        if (pathSet.has(d.id) || selectedId === d.id) return 3;
        if (neighborSet.has(d.id)) return 2;
        return 1.5;
      })
      .attr("opacity", (d) => {
        if (!selectedId || selectedId === d.id) return 1;
        if (neighborSet.has(d.id)) return 1;
        return 0.4;
      })
      .style("cursor", "pointer")
      .on("click", async (event, d) => {
        event.stopPropagation();
        setSelectedId(d.id);

        try {
          setLoading(true);
          const [neighborData, depData] = await Promise.all([
            udm.getNeighbors(d.id),
            udm.getDependencies(d.id),
          ]);
          setNeighbors(neighborData);
          setDependencies(depData);
          setTab("neighbors");
        } catch (err) {
          setNeighbors(null);
          setDependencies(null);
        } finally {
          setLoading(false);
        }
      })
      .on("dblclick", (event, d) => {
        event.stopPropagation();
        if (onSelectModel) onSelectModel(d.id, "", d.id);
      })
      .call(
        d3
          .drag()
          .on("start", (event, d) => {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            d.fx = d.x;
            d.fy = d.y;
          })
          .on("drag", (event, d) => {
            d.fx = event.x;
            d.fy = event.y;
          })
          .on("end", (event, d) => {
            if (!event.active) simulation.alphaTarget(0);
            d.fx = null;
            d.fy = null;
          })
      );

    // Node labels
    const label = svg
      .append("g")
      .selectAll("text")
      .data(graph.nodes)
      .enter()
      .append("text")
      .text((d) => d.label || d.id)
      .attr("font-size", 9)
      .attr("font-weight", "bold")
      .attr("fill", "#333")
      .attr("dx", 18)
      .attr("dy", 4)
      .attr("opacity", (d) => {
        if (!selectedId || selectedId === d.id) return 1;
        if (neighborSet.has(d.id)) return 1;
        return 0.4;
      });

    simulation.on("tick", () => {
      link
        .attr("x1", (d) => d.source.x)
        .attr("y1", (d) => d.source.y)
        .attr("x2", (d) => d.target.x)
        .attr("y2", (d) => d.target.y);

      linkLabel
        .attr("x", (d) => (d.source.x + d.target.x) / 2)
        .attr("y", (d) => (d.source.y + d.target.y) / 2 - 10);

      node.attr("cx", (d) => d.x).attr("cy", (d) => d.y);
      label.attr("x", (d) => d.x).attr("y", (d) => d.y);
    });

    return () => {
      simulation.stop();
      tooltip.remove();
    };
  }, [graph, selectedId, neighbors, pathResult]);

  const handlePathSearch = async () => {
    if (!pathFrom || !pathTo) return;
    try {
      setLoading(true);
      const result = await udm.getPath(pathFrom, pathTo);
      setPathResult(result);
      setTab("path");
    } catch (err) {
      setPathResult({ error: err.message || "No path found" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      {/* Tabs */}
      <div style={containerStyle}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
          <h4 style={{ margin: 0 }}>
            UDM Graph
            {selectedId && (
              <span style={{ color: ENTITY_COLORS[selectedId], marginLeft: "0.5rem", fontSize: "0.85rem" }}>
                — {selectedId}
              </span>
            )}
          </h4>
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
        <div ref={svgRef} style={{ width: "100%", height: 450, position: "relative" }} />
        <div style={{ display: "flex", gap: "1rem", fontSize: "0.65rem", color: "#666", marginTop: "0.25rem", flexWrap: "wrap" }}>
          <span>🖱 Click node → neighbors + dependencies</span>
          <span>🖱 Double-click → open model detail</span>
          <span>↕ Drag nodes to rearrange</span>
        </div>
      </div>

      {/* Info panels */}
      {tab === "neighbors" && neighbors && (
        <div style={panelStyle}>
          <h4 style={{ margin: "0 0 0.5rem 0" }}>
            Neighbors of <span style={{ color: ENTITY_COLORS[selectedId] }}>{selectedId}</span>
            <span style={{ fontWeight: "normal", fontSize: "0.8rem", color: "#666", marginLeft: "0.5rem" }}>
              ({neighbors.neighbor_count} direct)
            </span>
          </h4>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.3rem" }}>
            {neighbors.relationships?.map((r, i) => (
              <div
                key={i}
                style={{
                  padding: "0.3rem 0.5rem",
                  background: "#f9fafb",
                  border: "1px solid #e5e7eb",
                  borderRadius: "6px",
                  fontSize: "0.75rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.3rem",
                }}
              >
                <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: ENTITY_COLORS[r.target] || "#6b7280" }} />
                <strong>{r.target}</strong>
                <span style={{ color: "#666" }}>({r.relationship}, {r.direction})</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "dependencies" && dependencies && (
        <div style={panelStyle}>
          <h4 style={{ margin: "0 0 0.5rem 0" }}>
            Dependencies of <span style={{ color: ENTITY_COLORS[selectedId] }}>{selectedId}</span>
          </h4>
          <div style={{ fontSize: "0.8rem", color: "#666", marginBottom: "0.5rem" }}>
            {dependencies.impact_analysis}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
            {dependencies.dependencies?.map((d, i) => (
              <div
                key={i}
                style={{
                  padding: "0.3rem 0.5rem",
                  background: "#f9fafb",
                  border: "1px solid #e5e7eb",
                  borderRadius: "4px",
                  fontSize: "0.75rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.3rem",
                  marginLeft: `${(d.depth - 1) * 1.2}rem`,
                }}
              >
                <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: ENTITY_COLORS[d.model] || "#6b7280" }} />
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

      {tab === "path" && (
        <div style={panelStyle}>
          <h4 style={{ margin: "0 0 0.5rem 0" }}>Path Finder</h4>
          <div style={{ display: "flex", gap: "0.4rem", marginBottom: "0.5rem", flexWrap: "wrap" }}>
            <select value={pathFrom} onChange={(e) => setPathFrom(e.target.value)} style={selectStyle}>
              <option value="">From...</option>
              {ENTITY_NAMES.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
            <select value={pathTo} onChange={(e) => setPathTo(e.target.value)} style={selectStyle}>
              <option value="">To...</option>
              {ENTITY_NAMES.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
            <button onClick={handlePathSearch} disabled={!pathFrom || !pathTo || loading} style={{
              padding: "6px 12px", fontSize: "0.75rem", background: "#6366f1", color: "#fff",
              border: "none", borderRadius: "4px", cursor: "pointer",
            }}>
              Find Path
            </button>
          </div>
          {loading && <div style={{ color: "#999", fontSize: "0.8rem" }}>Searching...</div>}
          {pathResult?.error && <div style={{ color: "#ef4444", fontSize: "0.8rem" }}>{pathResult.error}</div>}
          {pathResult?.path && !pathResult.error && (
            <div>
              <div style={{ fontSize: "0.8rem", color: "#666", marginBottom: "0.4rem" }}>
                Shortest path: {pathResult.path_length} hop{pathResult.path_length !== 1 ? "s" : ""}
              </div>
              <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "0.25rem" }}>
                {pathResult.path.map((step, i) => (
                  <span key={i} style={{ display: "flex", alignItems: "center", gap: "0.2rem" }}>
                    <span style={{ padding: "2px 8px", borderRadius: "12px", fontSize: "0.75rem", fontWeight: "bold", color: "#fff", background: ENTITY_COLORS[step] || "#6b7280" }}>
                      {step}
                    </span>
                    {i < pathResult.path.length - 1 && (
                      <span style={{ color: "#f59e0b", fontSize: "0.7rem" }}>{pathResult.edges?.[i]?.relationship || "→"}</span>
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

const selectStyle = {
  padding: "5px 8px",
  fontSize: "0.75rem",
  border: "1px solid #d1d5db",
  borderRadius: "4px",
  flex: 1,
};