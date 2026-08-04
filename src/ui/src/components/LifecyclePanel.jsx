import { useEffect, useState } from "react";
import LifecycleBadge, { LIFECYCLE_COLORS } from "./LifecycleBadge";
import { getLifecycle, getLifecycleEvents, transitionLifecycle } from "../services/twin";

export default function LifecyclePanel({ assetId, compact = false }) {
  const [lifecycle, setLifecycle] = useState(null);
  const [events, setEvents] = useState([]);
  const [transitionMsg, setTransitionMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchData = () => {
    if (!assetId) return;
    setLoading(true);
    Promise.all([
      getLifecycle(assetId).catch(() => null),
      getLifecycleEvents(assetId).catch(() => []),
    ])
      .then(([lc, ev]) => {
        setLifecycle(lc);
        setEvents(ev || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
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

  const currentState = lifecycle?.lifecycle_state || "created";

  if (compact) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
        <LifecycleBadge state={currentState} size="small" />
        {lifecycle?.last_telemetry_at && (
          <span style={{ fontSize: "0.7rem", color: "#999" }}>
            Last: {new Date(lifecycle.last_telemetry_at).toLocaleString()}
          </span>
        )}
      </div>
    );
  }

  return (
    <div style={panelStyle}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
        <h4 style={{ margin: 0 }}>Lifecycle</h4>
        {lifecycle?.last_telemetry_at && (
          <span style={{ fontSize: "0.7rem", color: "#999" }}>
            Last telemetry: {new Date(lifecycle.last_telemetry_at).toLocaleString()}
          </span>
        )}
      </div>

      {loading && <div style={{ color: "#999", fontSize: "0.8rem" }}>Loading...</div>}

      {lifecycle && (
        <>
          {/* Current state badge */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.75rem" }}>
            <LifecycleBadge state={currentState} size="large" />
            {lifecycle.updated_at && (
              <span style={{ fontSize: "0.75rem", color: "#666" }}>
                Updated: {new Date(lifecycle.updated_at).toLocaleString()}
              </span>
            )}
          </div>

          {/* Transition info */}
          <div style={{ marginBottom: "0.75rem", padding: "0.4rem 0.5rem", background: "#f9fafb", borderRadius: "4px", fontSize: "0.78rem" }}>
            <div><strong>Current:</strong> {currentState}</div>
            {lifecycle.lifecycle_state && (
              <div><strong>State:</strong> {lifecycle.lifecycle_state}</div>
            )}
            {lifecycle.last_telemetry_at && (
              <div><strong>Last Telemetry:</strong> {new Date(lifecycle.last_telemetry_at).toLocaleString()}</div>
            )}
          </div>

          {/* Admin transition buttons */}
          <div style={{ marginBottom: "0.75rem" }}>
            <h5 style={{ margin: "0 0 0.3rem 0", fontSize: "0.75rem", color: "#666" }}>Admin Actions</h5>
            {transitionMsg && (
              <p style={{ fontSize: "0.75rem", color: "#666", margin: "0 0 0.3rem 0" }}>{transitionMsg}</p>
            )}
            <div style={{ display: "flex", gap: "0.3rem", flexWrap: "wrap" }}>
              {["initialized", "active", "degraded", "offline", "archived"].map((s) => {
                const isCurrent = currentState === s;
                return (
                  <button
                    key={s}
                    onClick={() => handleTransition(s)}
                    disabled={isCurrent}
                    style={{
                      padding: "4px 10px",
                      fontSize: "0.7rem",
                      background: isCurrent ? "#d1d5db" : LIFECYCLE_COLORS[s],
                      color: "#fff",
                      border: "none",
                      borderRadius: "4px",
                      cursor: isCurrent ? "default" : "pointer",
                      opacity: isCurrent ? 0.5 : 1,
                      textTransform: "capitalize",
                    }}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Timeline */}
          <div>
            <h5 style={{ margin: "0 0 0.3rem 0", fontSize: "0.75rem", color: "#666" }}>
              History ({events.length})
            </h5>
            {events.length === 0 && (
              <div style={{ color: "#999", fontSize: "0.75rem" }}>No transitions yet</div>
            )}
            <div style={{ maxHeight: 180, overflowY: "auto" }}>
              {events.slice(0, 15).map((e, i) => (
                <div
                  key={e.id || i}
                  style={{
                    padding: "0.3rem 0.5rem",
                    marginBottom: "0.15rem",
                    borderLeft: `3px solid ${LIFECYCLE_COLORS[e.to_state] || "#6b7280"}`,
                    fontSize: "0.72rem",
                    background: "#f9fafb",
                    borderRadius: "0 3px 3px 0",
                  }}
                >
                  <span style={{ color: LIFECYCLE_COLORS[e.from_state] || "#6b7280" }}>{e.from_state}</span>
                  {" → "}
                  <span style={{ color: LIFECYCLE_COLORS[e.to_state] || "#6b7280", fontWeight: "bold" }}>{e.to_state}</span>
                  <span style={{ color: "#999", marginLeft: "0.3rem" }}>({e.reason})</span>
                  <div style={{ color: "#999", fontSize: "0.65rem" }}>
                    {new Date(e.created_at || e.ts).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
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