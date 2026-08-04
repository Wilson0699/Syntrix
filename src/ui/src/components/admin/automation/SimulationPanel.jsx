import { useState } from "react";

export default function SimulationPanel({ rule, onSimulate }) {
  const [kpiValues, setKpiValues] = useState({
    health_score: 50,
    risk_score: 30,
    failure_prob: 0.2,
    trend: "stable",
  });
  const [lifecycleState, setLifecycleState] = useState("active");
  const [anomalyLevel, setAnomalyLevel] = useState("none");
  const [result, setResult] = useState(null);

  const handleSimulate = () => {
    if (!rule) return;

    // Simple simulation logic
    const triggerType = rule.trigger_type;
    const triggerMatch = rule.trigger_match;
    let triggered = false;
    let reason = "";

    if (triggerType === "kpi") {
      const value = kpiValues[triggerMatch];
      if (value !== undefined) {
        // Check if value crosses threshold (simplified)
        const threshold = parseFloat(rule.trigger_match_value || 40);
        if (value < threshold) {
          triggered = true;
          reason = `${triggerMatch} = ${value} < ${threshold}`;
        }
      }
    } else if (triggerType === "lifecycle") {
      if (lifecycleState === triggerMatch) {
        triggered = true;
        reason = `lifecycle = ${lifecycleState}`;
      }
    } else if (triggerType === "alert") {
      if (anomalyLevel !== "none") {
        triggered = true;
        reason = `anomaly = ${anomalyLevel}`;
      }
    }

    setResult({
      triggered,
      reason: triggered ? reason : "No condition matched",
      action: triggered ? rule.action_type : null,
      actionPayload: triggered ? rule.action_payload : null,
    });
  };

  return (
    <div style={panelStyle}>
      <h4 style={{ margin: "0 0 0.5rem 0", fontSize: "0.8rem" }}>Rule Simulation</h4>

      <div style={{ marginBottom: "0.5rem" }}>
        <label style={labelStyle}>Health Score</label>
        <input
          type="range"
          min="0"
          max="100"
          value={kpiValues.health_score}
          onChange={(e) => setKpiValues({ ...kpiValues, health_score: parseInt(e.target.value) })}
          style={{ width: "100%" }}
        />
        <div style={{ fontSize: "0.65rem", color: "#666", textAlign: "right" }}>{kpiValues.health_score}</div>
      </div>

      <div style={{ marginBottom: "0.5rem" }}>
        <label style={labelStyle}>Risk Score</label>
        <input
          type="range"
          min="0"
          max="100"
          value={kpiValues.risk_score}
          onChange={(e) => setKpiValues({ ...kpiValues, risk_score: parseInt(e.target.value) })}
          style={{ width: "100%" }}
        />
        <div style={{ fontSize: "0.65rem", color: "#666", textAlign: "right" }}>{kpiValues.risk_score}</div>
      </div>

      <div style={{ marginBottom: "0.5rem" }}>
        <label style={labelStyle}>Lifecycle State</label>
        <select value={lifecycleState} onChange={(e) => setLifecycleState(e.target.value)} style={inputStyle}>
          {["created", "initialized", "active", "degraded", "offline", "archived"].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div style={{ marginBottom: "0.5rem" }}>
        <label style={labelStyle}>Anomaly Level</label>
        <select value={anomalyLevel} onChange={(e) => setAnomalyLevel(e.target.value)} style={inputStyle}>
          <option value="none">None</option>
          <option value="moderate">Moderate</option>
          <option value="critical">Critical</option>
          <option value="compound">Compound</option>
        </select>
      </div>

      <button onClick={handleSimulate} style={simBtnStyle}>
        Simulate Rule
      </button>

      {result && (
        <div
          style={{
            marginTop: "0.5rem",
            padding: "0.5rem",
            borderRadius: "4px",
            fontSize: "0.72rem",
            background: result.triggered ? "#f0fdf4" : "#f9fafb",
            border: `1px solid ${result.triggered ? "#22c55e" : "#e5e7eb"}`,
          }}
        >
          <div style={{ fontWeight: "bold", color: result.triggered ? "#22c55e" : "#666" }}>
            {result.triggered ? "TRIGGERED" : "NOT TRIGGERED"}
          </div>
          <div style={{ color: "#666", marginTop: "0.15rem" }}>{result.reason}</div>
          {result.triggered && (
            <div style={{ color: "#3b82f6", marginTop: "0.15rem" }}>
              Action: {result.action} {result.actionPayload ? JSON.stringify(result.actionPayload) : ""}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const panelStyle = {
  padding: "0.75rem",
  border: "1px solid #e5e7eb",
  borderRadius: "8px",
  background: "#fff",
};

const labelStyle = { display: "block", fontSize: "0.6rem", color: "#666", marginBottom: "2px" };
const inputStyle = { padding: "4px 6px", fontSize: "0.7rem", border: "1px solid #d1d5db", borderRadius: "3px", width: "100%", boxSizing: "border-box" };
const simBtnStyle = {
  padding: "6px 14px",
  fontSize: "0.7rem",
  background: "#6366f1",
  color: "#fff",
  border: "none",
  borderRadius: "4px",
  cursor: "pointer",
  width: "100%",
};