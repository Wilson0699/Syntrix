import { useEffect, useState } from "react";
import { getTwinAlerts, clearTwinAlerts } from "../../services/twin";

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
  kpi_health_critical: "KPI Critical",
  kpi_health_warning: "KPI Warning",
  lifecycle_degraded: "Lifecycle Degraded",
  twin_offline: "Twin Offline",
};

export default function AlertPanel({ twinId, refreshTrigger }) {
  const [alerts, setAlerts] = useState({ active: [], history: [] });
  const [loading, setLoading] = useState(false);

  const fetchAlerts = () => {
    if (!twinId) return;
    setLoading(true);
    getTwinAlerts(twinId)
      .then(setAlerts)
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchAlerts();
  }, [twinId, refreshTrigger]);

  const handleClear = async () => {
    try {
      await clearTwinAlerts(twinId);
      fetchAlerts();
    } catch (err) {
      console.error("Failed to clear alerts:", err);
    }
  };

  return (
    <div
      style={{
        padding: "0.75rem",
        border: "1px solid #e5e7eb",
        borderRadius: "8px",
        background: "#fff",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "0.5rem",
        }}
      >
        <h4 style={{ margin: 0 }}>
          Alerts
          {alerts.active?.length > 0 && (
            <span
              style={{
                marginLeft: "0.5rem",
                padding: "1px 6px",
                borderRadius: "8px",
                fontSize: "0.65rem",
                fontWeight: "bold",
                color: "#fff",
                background: "#ef4444",
              }}
            >
              {alerts.active.length}
            </span>
          )}
        </h4>
        {alerts.active?.length > 0 && (
          <button
            onClick={handleClear}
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
        )}
      </div>

      {loading && <div style={{ color: "#999", fontSize: "0.75rem" }}>Loading...</div>}

      {/* Active alerts */}
      {alerts.active?.length > 0 && (
        <div style={{ marginBottom: "0.75rem" }}>
          {alerts.active.map((a) => (
            <div
              key={a.id}
              style={{
                padding: "0.35rem 0.5rem",
                marginBottom: "0.25rem",
                borderLeft: `3px solid ${ALERT_COLORS[a.severity] || "#6b7280"}`,
                background: "#fef2f2",
                borderRadius: "0 4px 4px 0",
                fontSize: "0.78rem",
              }}
            >
              <span
                style={{
                  display: "inline-block",
                  padding: "0 5px",
                  borderRadius: "3px",
                  fontSize: "0.6rem",
                  fontWeight: "bold",
                  color: "#fff",
                  background: ALERT_COLORS[a.severity] || "#6b7280",
                  marginRight: "0.4rem",
                  textTransform: "uppercase",
                }}
              >
                {a.severity}
              </span>
              <strong>{ALERT_LABELS[a.type] || a.type}</strong>
              <span style={{ color: "#666", marginLeft: "0.3rem" }}>{a.message}</span>
              <div style={{ color: "#999", fontSize: "0.65rem", marginTop: "0.1rem" }}>
                {new Date(a.ts).toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      )}

      {alerts.active?.length === 0 && (
        <div style={{ color: "#999", fontSize: "0.78rem", padding: "0.5rem 0" }}>
          No active alerts
        </div>
      )}

      {/* Alert history (last 5) */}
      {alerts.history?.filter((a) => a.cleared).length > 0 && (
        <details>
          <summary style={{ fontSize: "0.75rem", color: "#666", cursor: "pointer" }}>
            History ({alerts.history.filter((a) => a.cleared).length})
          </summary>
          <div style={{ marginTop: "0.4rem" }}>
            {alerts.history
              .filter((a) => a.cleared)
              .slice(0, 10)
              .map((a) => (
                <div
                  key={a.id}
                  style={{
                    padding: "0.25rem 0.5rem",
                    fontSize: "0.72rem",
                    color: "#666",
                    borderLeft: "3px solid #22c55e",
                    marginBottom: "0.15rem",
                  }}
                >
                  <span style={{ color: "#22c55e", fontWeight: "bold" }}>CLEARED</span>{" "}
                  {ALERT_LABELS[a.type] || a.type} — {a.message}
                  <div style={{ color: "#999", fontSize: "0.6rem" }}>
                    {new Date(a.ts).toLocaleString()}
                  </div>
                </div>
              ))}
          </div>
        </details>
      )}
    </div>
  );
}