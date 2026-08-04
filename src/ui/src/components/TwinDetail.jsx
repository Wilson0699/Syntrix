import { useEffect, useState } from "react";
import { getTwinState, getTwinHistory, getLifecycle, transitionLifecycle, getTwinAlerts, clearTwinAlerts } from "../services/twin";
import LifecycleBadge from "./LifecycleBadge";
import LifecyclePanel from "./LifecyclePanel";
import KpiPanel from "./KpiPanel";

const LIFECYCLE_COLORS = {
  created: "#6b7280",
  initialized: "#3b82f6",
  active: "#22c55e",
  degraded: "#f59e0b",
  offline: "#ef4444",
  archived: "#8b5cf6",
};

const ALERT_COLORS = {
  high: "#ef4444",
  medium: "#f59e0b",
  low: "#3b82f6",
};

const ALERT_LABELS = {
  health_low: "Health Low",
  offline: "Offline",
  degraded: "Degraded",
  recovered: "Recovered",
  custom_rule: "Custom Rule",
};

export default function TwinDetail({ assetId }) {
  const [state, setState] = useState(null);
  const [history, setHistory] = useState([]);
  const [lifecycle, setLifecycle] = useState(null);
  const [alerts, setAlerts] = useState({ active: [], history: [] });
  const [transitionMsg, setTransitionMsg] = useState("");

  const fetchData = () => {
    getTwinState(assetId).then(setState);
    getTwinHistory(assetId).then(setHistory);
    getLifecycle(assetId).then(setLifecycle).catch(() => {});
    getTwinAlerts(assetId).then(setAlerts).catch(() => {});
  };

  useEffect(() => {
    fetchData();
  }, [assetId]);

  const handleTransition = async (targetState) => {
    setTransitionMsg(`Transitioning to ${targetState}...`);
    try {
      await transitionLifecycle(assetId, targetState);
      setTransitionMsg(`→ ${targetState} (success)`);
      fetchData();
    } catch (err) {
      setTransitionMsg(`Error: ${err.message}`);
    }
  };

  const handleClearAlerts = async () => {
    try {
      await clearTwinAlerts(assetId);
      fetchData();
    } catch (err) {
      console.error("Failed to clear alerts:", err);
    }
  };

  if (!state) return <div>Loading twin...</div>;

  const lc = lifecycle?.lifecycle_state || state.lifecycle_state || "created";

  return (
    <div className="twin-detail" style={{ marginBottom: "1.5rem" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
        <h2 style={{ margin: 0 }}>{state.asset_id}</h2>
        <LifecycleBadge state={lc} size="medium" />
      </div>

      <h4>Status: {state.status}</h4>

      {/* ── Active Alerts Banner ─────────────────────────────────────── */}
      {alerts.active?.length > 0 && (
        <div
          style={{
            marginTop: "0.5rem",
            padding: "0.5rem",
            borderRadius: "6px",
            background: "#fef2f2",
            border: "1px solid #fecaca",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <strong style={{ color: "#991b1b" }}>
              ⚠ {alerts.active.length} Active Alert{alerts.active.length > 1 ? "s" : ""}
            </strong>
            <button
              onClick={handleClearAlerts}
              style={{
                padding: "2px 8px",
                fontSize: "0.7rem",
                background: "#ef4444",
                color: "#fff",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              Clear All
            </button>
          </div>
          {alerts.active.map((a) => (
            <div
              key={a.id}
              style={{
                marginTop: "0.25rem",
                padding: "0.25rem 0.5rem",
                borderLeft: `3px solid ${ALERT_COLORS[a.severity] || "#6b7280"}`,
                fontSize: "0.85rem",
              }}
            >
              <span
                style={{
                  display: "inline-block",
                  padding: "0 6px",
                  borderRadius: "4px",
                  fontSize: "0.65rem",
                  fontWeight: "bold",
                  color: "#fff",
                  background: ALERT_COLORS[a.severity] || "#6b7280",
                  marginRight: "0.5rem",
                  textTransform: "uppercase",
                }}
              >
                {a.severity}
              </span>
              <strong>{ALERT_LABELS[a.type] || a.type}</strong> — {a.message}
              <span style={{ color: "#999", marginLeft: "0.5rem", fontSize: "0.75rem" }}>
                {new Date(a.ts).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      )}

      <h4>Values</h4>
      <pre style={{ background: "#f3f4f6", padding: "0.5rem", borderRadius: "4px" }}>
        {JSON.stringify(state.values, null, 2)}
      </pre>

      {/* KPI Indicators */}
      <div style={{ marginTop: "0.75rem" }}>
        <KpiPanel kpis={state.kpis} />
      </div>

      <h4>KPIs</h4>
      <pre style={{ background: "#f3f4f6", padding: "0.5rem", borderRadius: "4px" }}>
        {JSON.stringify(state.kpis, null, 2)}
      </pre>

      {/* Lifecycle Panel */}
      <div style={{ marginTop: "1rem" }}>
        <LifecyclePanel assetId={assetId} />
      </div>

      {/* Alert History */}
      {alerts.history?.length > 0 && (
        <div style={{ marginTop: "1.5rem" }}>
          <h3>Alert History</h3>
          <ul style={{ listStyle: "none", padding: 0 }}>
            {alerts.history.map((a) => (
              <li
                key={a.id}
                style={{
                  padding: "0.25rem 0",
                  borderLeft: `3px solid ${a.cleared ? "#22c55e" : ALERT_COLORS[a.severity] || "#6b7280"}`,
                  paddingLeft: "0.75rem",
                  marginBottom: "0.25rem",
                  fontSize: "0.85rem",
                }}
              >
                <span
                  style={{
                    display: "inline-block",
                    padding: "0 6px",
                    borderRadius: "4px",
                    fontSize: "0.65rem",
                    fontWeight: "bold",
                    color: "#fff",
                    background: a.cleared ? "#22c55e" : ALERT_COLORS[a.severity] || "#6b7280",
                    marginRight: "0.5rem",
                    textTransform: "uppercase",
                  }}
                >
                  {a.cleared ? "cleared" : a.severity}
                </span>
                <strong>{ALERT_LABELS[a.type] || a.type}</strong> — {a.message}
                <span style={{ color: "#999", marginLeft: "0.5rem", fontSize: "0.75rem" }}>
                  {new Date(a.ts).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* State history */}
      <div style={{ marginTop: "1.5rem" }}>
        <h3>State History</h3>
        <ul>
          {history.map((h) => (
            <li key={h.id}>
              {new Date(h.ts).toLocaleString()} — {h.status}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const btnStyle = (color) => ({
  padding: "4px 12px",
  fontSize: "0.8rem",
  background: color,
  color: "#fff",
  border: "none",
  borderRadius: "4px",
  cursor: "pointer",
});
