const SEVERITY_COLORS = {
  high: "#ef4444",
  medium: "#f59e0b",
  low: "#3b82f6",
};

export default function ActiveKpiAlerts({ alerts = [] }) {
  if (alerts.length === 0) {
    return (
      <div style={panelStyle}>
        <h4 style={{ margin: "0 0 0.5rem 0" }}>Active KPI Alerts</h4>
        <div style={{ color: "#999", fontSize: "0.8rem", padding: "0.5rem 0" }}>No active KPI alerts</div>
      </div>
    );
  }

  return (
    <div style={panelStyle}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
        <h4 style={{ margin: 0 }}>Active KPI Alerts</h4>
        <span style={{ padding: "1px 6px", borderRadius: "8px", fontSize: "0.65rem", fontWeight: "bold", color: "#fff", background: "#ef4444" }}>
          {alerts.length}
        </span>
      </div>
      <div style={{ maxHeight: 180, overflowY: "auto" }}>
        {alerts.slice(0, 20).map((a) => (
          <div
            key={a.id}
            style={{
              padding: "0.3rem 0.5rem",
              marginBottom: "0.2rem",
              borderLeft: `3px solid ${SEVERITY_COLORS[a.severity] || "#6b7280"}`,
              background: a.severity === "high" ? "#fef2f2" : "#f9fafb",
              borderRadius: "0 4px 4px 0",
              fontSize: "0.72rem",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <strong style={{ fontSize: "0.7rem" }}>{a.twin_id}</strong>
              <span
                style={{
                  padding: "0 4px",
                  borderRadius: "3px",
                  fontSize: "0.55rem",
                  fontWeight: "bold",
                  color: "#fff",
                  background: SEVERITY_COLORS[a.severity] || "#6b7280",
                  textTransform: "uppercase",
                }}
              >
                {a.severity}
              </span>
            </div>
            <div style={{ color: "#666", marginTop: "0.1rem" }}>{a.message}</div>
            <div style={{ color: "#999", fontSize: "0.6rem", marginTop: "0.05rem" }}>
              {new Date(a.ts).toLocaleString()}
            </div>
          </div>
        ))}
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