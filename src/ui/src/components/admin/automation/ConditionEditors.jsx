export function KpiConditionEditor({ metric, operator, threshold, onChange }) {
  return (
    <div style={conditionStyle}>
      <div style={{ fontSize: "0.65rem", color: "#666", marginBottom: "0.2rem" }}>KPI Condition</div>
      <div style={{ display: "flex", gap: "0.3rem", alignItems: "center" }}>
        <select value={metric || "health_score"} onChange={(e) => onChange({ metric: e.target.value })} style={smallSelect}>
          <option value="health_score">Health Score</option>
          <option value="risk_score">Risk Score</option>
          <option value="failure_prob">Failure Prob</option>
          <option value="trend">Trend</option>
        </select>
        <select value={operator || "<"} onChange={(e) => onChange({ operator: e.target.value })} style={smallSelect}>
          <option value="<">{'<'}</option>
          <option value=">">{'>'}</option>
          <option value="=">=</option>
          <option value="<=">{'<='}</option>
          <option value=">=">{'>='}</option>
        </select>
        <input
          value={threshold || ""}
          onChange={(e) => onChange({ threshold: e.target.value })}
          style={smallInput}
          placeholder="40"
        />
      </div>
    </div>
  );
}

export function LifecycleConditionEditor({ from, to, onChange }) {
  const states = ["created", "initialized", "active", "degraded", "offline", "archived"];
  return (
    <div style={conditionStyle}>
      <div style={{ fontSize: "0.65rem", color: "#666", marginBottom: "0.2rem" }}>Lifecycle Condition</div>
      <div style={{ display: "flex", gap: "0.3rem", alignItems: "center" }}>
        <select value={from || ""} onChange={(e) => onChange({ from: e.target.value })} style={smallSelect}>
          <option value="">Any from</option>
          {states.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <span style={{ fontSize: "0.7rem", color: "#999" }}>{'->'}</span>
        <select value={to || ""} onChange={(e) => onChange({ to: e.target.value })} style={smallSelect}>
          <option value="">Any to</option>
          {states.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
    </div>
  );
}

export function AnomalyConditionEditor({ metric, level, onChange }) {
  return (
    <div style={conditionStyle}>
      <div style={{ fontSize: "0.65rem", color: "#666", marginBottom: "0.2rem" }}>Anomaly Condition</div>
      <div style={{ display: "flex", gap: "0.3rem", alignItems: "center" }}>
        <select value={metric || "health_score"} onChange={(e) => onChange({ metric: e.target.value })} style={smallSelect}>
          <option value="health_score">Health Score</option>
          <option value="risk_score">Risk Score</option>
          <option value="failure_prob">Failure Prob</option>
          <option value="any">Any Metric</option>
        </select>
        <select value={level || "critical"} onChange={(e) => onChange({ level: e.target.value })} style={smallSelect}>
          <option value="critical">Critical</option>
          <option value="moderate">Moderate</option>
          <option value="compound">Compound</option>
          <option value="correlated">Correlated</option>
        </select>
      </div>
    </div>
  );
}

const conditionStyle = {
  padding: "0.5rem",
  marginBottom: "0.4rem",
  border: "1px solid #e5e7eb",
  borderRadius: "6px",
  background: "#f9fafb",
};

const smallSelect = {
  padding: "4px 6px",
  fontSize: "0.7rem",
  border: "1px solid #d1d5db",
  borderRadius: "3px",
  flex: 1,
};

const smallInput = {
  padding: "4px 6px",
  fontSize: "0.7rem",
  border: "1px solid #d1d5db",
  borderRadius: "3px",
  width: 60,
};