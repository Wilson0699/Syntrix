function colorForHealth(h) {
  if (h == null) return "#e5e7eb";
  if (h >= 80) return "#22c55e";
  if (h >= 50) return "#f59e0b";
  return "#ef4444";
}

function anomalyGlow(anomalyLevel) {
  switch (anomalyLevel) {
    case "critical":
      return { boxShadow: "0 0 8px 2px rgba(239, 68, 68, 0.7)", border: "2px solid #ef4444" };
    case "compound":
      return { boxShadow: "0 0 8px 2px rgba(168, 85, 247, 0.7)", border: "2px solid #a855f7" };
    case "correlated":
      return { boxShadow: "0 0 8px 2px rgba(59, 130, 246, 0.7)", border: "2px solid #3b82f6" };
    case "moderate":
      return { border: "2px solid #f59e0b" };
    default:
      return {};
  }
}

const ANOMALY_DOT = {
  critical: { bg: "#ef4444", label: "!" },
  compound: { bg: "#a855f7", label: "~" },
  correlated: { bg: "#3b82f6", label: "+" },
  moderate: { bg: "#f59e0b", label: "!" },
};

export default function FleetHealthHeatmap({ twins = [], onSelectTwin }) {
  return (
    <div style={panelStyle}>
      <h4 style={{ margin: "0 0 0.75rem 0" }}>Fleet Health Heatmap ({twins.length} twins)</h4>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(48px, 1fr))",
          gap: "0.35rem",
        }}
      >
        {twins.slice(0, 48).map((twin) => {
          const h = twin.kpis?.health_score;
          const anomalyLevel = twin.anomaly_level;
          const glow = anomalyGlow(anomalyLevel);
          const dot = ANOMALY_DOT[anomalyLevel];
          return (
            <div
              key={twin.id}
              onClick={() => onSelectTwin && onSelectTwin(twin.id)}
              title={`${twin.id} (health: ${h != null ? Math.round(h) : "?"}, anomaly: ${anomalyLevel || "none"})`}
              style={{
                position: "relative",
                padding: "0.25rem",
                borderRadius: "4px",
                background: colorForHealth(h),
                cursor: "pointer",
                textAlign: "center",
                color: h != null && h < 50 ? "#fff" : "#333",
                fontSize: "0.55rem",
                fontWeight: "bold",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                ...glow,
              }}
            >
              {twin.id?.length > 6 ? twin.id.slice(0, 6) + ".." : twin.id || "?"}
              {dot && (
                <span
                  style={{
                    position: "absolute",
                    top: -3,
                    right: -3,
                    width: 14,
                    height: 14,
                    borderRadius: "50%",
                    background: dot.bg,
                    color: "#fff",
                    fontSize: "0.45rem",
                    fontWeight: "bold",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    lineHeight: 1,
                  }}
                >
                  {dot.label}
                </span>
              )}
            </div>
          );
        })}
        {twins.length === 0 && (
          <div style={{ color: "#999", fontSize: "0.8rem", gridColumn: "1/-1", padding: "1rem", textAlign: "center" }}>
            No twin data available
          </div>
        )}
      </div>

      {/* Legend */}
      <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.5rem", fontSize: "0.6rem", color: "#666", flexWrap: "wrap" }}>
        <span><span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: "#ef4444", marginRight: "0.2rem" }}/> Critical</span>
        <span><span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: "#a855f7", marginRight: "0.2rem" }}/> Compound</span>
        <span><span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: "#3b82f6", marginRight: "0.2rem" }}/> Correlated</span>
        <span><span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: "#f59e0b", marginRight: "0.2rem" }}/> Moderate</span>
      </div>
    </div>
  );
}

const panelStyle = {
  padding: "0.75rem",
  border: "1px solid #e5e7eb",
  borderRadius: "8px",
  background: "#fff",
};
