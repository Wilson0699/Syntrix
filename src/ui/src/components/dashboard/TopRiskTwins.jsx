import TrendIndicator from "../TrendIndicator";

export default function TopRiskTwins({ twins = [], onSelectTwin }) {
  const sorted = [...twins]
    .filter((t) => t.kpis?.risk_score != null)
    .sort((a, b) => (b.kpis?.risk_score || 0) - (a.kpis?.risk_score || 0))
    .slice(0, 10);

  return (
    <div style={panelStyle}>
      <h4 style={{ margin: "0 0 0.5rem 0" }}>Top Risk Twins</h4>
      {sorted.length === 0 && (
        <div style={{ color: "#999", fontSize: "0.8rem", padding: "0.5rem 0" }}>No risk data</div>
      )}
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.75rem" }}>
        <thead>
          <tr style={{ borderBottom: "2px solid #f3f4f6" }}>
            <th style={thStyle}>Twin</th>
            <th style={thStyle}>Health</th>
            <th style={thStyle}>Risk</th>
            <th style={thStyle}>Failure</th>
            <th style={thStyle}>Trend</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((twin) => {
            const k = twin.kpis || {};
            const healthColor = k.health_score >= 80 ? "#22c55e" : k.health_score >= 50 ? "#f59e0b" : "#ef4444";
            const riskColor = k.risk_score > 70 ? "#ef4444" : k.risk_score > 40 ? "#f59e0b" : "#22c55e";
            return (
              <tr
                key={twin.id}
                onClick={() => onSelectTwin && onSelectTwin(twin.id)}
                style={{ cursor: "pointer", borderBottom: "1px solid #f9fafb" }}
              >
                <td style={tdStyle}><strong>{twin.id}</strong></td>
                <td style={{ ...tdStyle, color: healthColor, fontWeight: "bold" }}>
                  {k.health_score != null ? Math.round(k.health_score) : "—"}
                </td>
                <td style={{ ...tdStyle, color: riskColor, fontWeight: "bold" }}>
                  {k.risk_score != null ? k.risk_score.toFixed(1) : "—"}
                </td>
                <td style={tdStyle}>
                  {k.failure_prob != null ? `${(k.failure_prob * 100).toFixed(0)}%` : "—"}
                </td>
                <td style={tdStyle}>
                  <TrendIndicator trend={k.trend} size="small" showLabel={false} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

const panelStyle = {
  padding: "0.75rem",
  border: "1px solid #e5e7eb",
  borderRadius: "8px",
  background: "#fff",
};

const thStyle = {
  padding: "0.35rem 0.4rem",
  textAlign: "left",
  fontSize: "0.65rem",
  textTransform: "uppercase",
  color: "#666",
};

const tdStyle = {
  padding: "0.3rem 0.4rem",
  fontSize: "0.72rem",
};