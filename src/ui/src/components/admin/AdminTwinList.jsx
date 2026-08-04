import { useEffect, useState } from "react";
import { listTwinsByState } from "../../services/twin";
import { getAllActiveAlerts } from "../../services/twin";
import LifecycleBadge from "../LifecycleBadge";

const LIFECYCLE_COLORS = {
  created: "#6b7280",
  initialized: "#3b82f6",
  active: "#22c55e",
  degraded: "#f59e0b",
  offline: "#ef4444",
  archived: "#8b5cf6",
};

export default function AdminTwinList({ onSelect, selectedId, refreshTrigger }) {
  const [twins, setTwins] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [stateFilter, setStateFilter] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchData = () => {
    setLoading(true);
    Promise.all([
      listTwinsByState(stateFilter || undefined),
      getAllActiveAlerts().catch(() => []),
    ])
      .then(([twinData, alertData]) => {
        setTwins(twinData || []);
        setAlerts(alertData || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
  }, [stateFilter, refreshTrigger]);

  // Count active alerts per twin
  const alertCountByTwin = {};
  alerts.forEach((a) => {
    alertCountByTwin[a.twin_id] = (alertCountByTwin[a.twin_id] || 0) + 1;
  });

  return (
    <div className="admin-twin-list">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "0.75rem",
        }}
      >
        <h3 style={{ margin: 0 }}>Twins ({twins.length})</h3>
        <button
          onClick={fetchData}
          style={{
            padding: "4px 10px",
            fontSize: "0.75rem",
            background: "#3b82f6",
            color: "#fff",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          Refresh
        </button>
      </div>

      {/* State filter pills */}
      <div
        style={{
          display: "flex",
          gap: "0.25rem",
          flexWrap: "wrap",
          marginBottom: "0.5rem",
        }}
      >
        {["", "active", "degraded", "offline", "archived", "initialized"].map(
          (s) => (
            <button
              key={s}
              onClick={() => setStateFilter(s)}
              style={{
                padding: "2px 8px",
                fontSize: "0.7rem",
                background:
                  stateFilter === s
                    ? s
                      ? LIFECYCLE_COLORS[s]
                      : "#333"
                    : "#e5e7eb",
                color: stateFilter === s ? "#fff" : "#333",
                border: "1px solid #ccc",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              {s || "all"}
            </button>
          )
        )}
      </div>

      {loading && <div style={{ color: "#999", fontSize: "0.85rem" }}>Loading...</div>}

      <div style={{ maxHeight: "calc(100vh - 300px)", overflowY: "auto" }}>
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            fontSize: "0.8rem",
          }}
        >
          <thead>
            <tr style={{ background: "#f3f4f6" }}>
              <th style={thStyle}>Twin</th>
              <th style={thStyle}>State</th>
              <th style={thStyle}>Health</th>
              <th style={thStyle}>Alerts</th>
              <th style={thStyle}>Last Telemetry</th>
            </tr>
          </thead>
          <tbody>
            {twins.map((t) => {
              const kpis =
                typeof t.kpis === "object" && t.kpis !== null ? t.kpis : {};
              const healthScore = kpis.health_score;
              const healthColor =
                healthScore >= 0.7
                  ? "#22c55e"
                  : healthScore >= 0.4
                    ? "#f59e0b"
                    : healthScore != null
                      ? "#ef4444"
                      : "#999";
              const alertCount = alertCountByTwin[t.asset_id] || 0;
              const lastTel = t.last_telemetry_at || t.metadata?.last_telemetry_at;

              return (
                <tr
                  key={t.asset_id || t.id}
                  onClick={() => onSelect(t.asset_id || t.id)}
                  style={{
                    cursor: "pointer",
                    background:
                      selectedId === (t.asset_id || t.id)
                        ? "#eff6ff"
                        : "transparent",
                    borderBottom: "1px solid #f3f4f6",
                  }}
                >
                  <td style={tdStyle}>
                    <strong>{t.asset_id || t.id}</strong>
                  </td>
                  <td style={tdStyle}>
                    <LifecycleBadge state={t.lifecycle_state || "created"} size="small" />
                  </td>
                  <td style={tdStyle}>
                    {healthScore != null ? (
                      <span style={{ color: healthColor, fontWeight: "bold" }}>
                        {(healthScore * 100).toFixed(0)}%
                      </span>
                    ) : (
                      <span style={{ color: "#999" }}>—</span>
                    )}
                  </td>
                  <td style={tdStyle}>
                    {alertCount > 0 ? (
                      <span
                        style={{
                          display: "inline-block",
                          padding: "1px 6px",
                          borderRadius: "8px",
                          fontSize: "0.65rem",
                          fontWeight: "bold",
                          color: "#fff",
                          background: "#ef4444",
                        }}
                      >
                        {alertCount}
                      </span>
                    ) : (
                      <span style={{ color: "#999" }}>0</span>
                    )}
                  </td>
                  <td style={tdStyle}>
                    {lastTel ? (
                      <span style={{ fontSize: "0.7rem", color: "#666" }}>
                        {new Date(lastTel).toLocaleString()}
                      </span>
                    ) : (
                      <span style={{ color: "#999", fontSize: "0.7rem" }}>—</span>
                    )}
                  </td>
                </tr>
              );
            })}
            {twins.length === 0 && !loading && (
              <tr>
                <td colSpan={5} style={{ textAlign: "center", color: "#999", padding: "1rem" }}>
                  No twins found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const thStyle = {
  padding: "0.4rem 0.5rem",
  textAlign: "left",
  fontSize: "0.7rem",
  textTransform: "uppercase",
  color: "#666",
  position: "sticky",
  top: 0,
  background: "#f3f4f6",
};

const tdStyle = {
  padding: "0.35rem 0.5rem",
  fontSize: "0.8rem",
};