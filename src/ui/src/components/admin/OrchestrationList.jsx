import { useEffect, useState } from "react";
import { listOrchestrations, toggleOrchestration, deleteOrchestration, executeOrchestration } from "../../services/twin";

const TRIGGER_LABELS = { alert: "Alert", schedule: "Schedule", manual: "Manual" };
const STATUS_COLORS = {
  never: "#6b7280",
  completed: "#22c55e",
  completed_with_errors: "#f59e0b",
  failed: "#ef4444",
  running: "#3b82f6",
};

export default function OrchestrationList({ onSelect, selectedId, refreshTrigger }) {
  const [orchestrations, setOrchestrations] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchData = () => {
    setLoading(true);
    listOrchestrations()
      .then(setOrchestrations)
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
  }, [refreshTrigger]);

  const handleToggle = async (id, enabled) => {
    await toggleOrchestration(id, enabled);
    fetchData();
  };

  const handleDelete = async (id) => {
    await deleteOrchestration(id);
    fetchData();
  };

  const handleExecute = async (id) => {
    await executeOrchestration(id);
    fetchData();
  };

  return (
    <div className="orchestration-list">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
        <h3 style={{ margin: 0 }}>Orchestrations ({orchestrations.length})</h3>
        <button onClick={fetchData} style={btnStyle}>Refresh</button>
      </div>

      {loading && <div style={{ color: "#999", fontSize: "0.85rem" }}>Loading...</div>}

      <div style={{ maxHeight: "calc(100vh - 300px)", overflowY: "auto" }}>
        {orchestrations.map((o) => {
          const steps = typeof o.steps === "string" ? JSON.parse(o.steps) : o.steps || [];
          return (
            <div
              key={o.id}
              onClick={() => onSelect(o.id)}
              style={{
                padding: "0.6rem",
                marginBottom: "0.4rem",
                border: `1px solid ${selectedId === o.id ? "#3b82f6" : "#e5e7eb"}`,
                borderRadius: "6px",
                background: selectedId === o.id ? "#eff6ff" : "#fff",
                cursor: "pointer",
                fontSize: "0.8rem",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <strong>{o.name}</strong>
                  <span style={{
                    marginLeft: "0.4rem",
                    padding: "1px 5px",
                    borderRadius: "4px",
                    fontSize: "0.6rem",
                    fontWeight: "bold",
                    color: "#fff",
                    background: o.enabled ? "#22c55e" : "#9ca3af",
                  }}>
                    {o.enabled ? "ON" : "OFF"}
                  </span>
                </div>
                <div style={{ display: "flex", gap: "0.25rem" }}>
                  <button onClick={(e) => { e.stopPropagation(); handleExecute(o.id); }} style={actionBtnStyle("#6366f1")}>
                    Run
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); handleToggle(o.id, !o.enabled); }} style={actionBtnStyle(o.enabled ? "#f59e0b" : "#22c55e")}>
                    {o.enabled ? "Disable" : "Enable"}
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); handleDelete(o.id); }} style={actionBtnStyle("#ef4444")}>
                    Del
                  </button>
                </div>
              </div>
              <div style={{ color: "#666", marginTop: "0.25rem", fontSize: "0.75rem" }}>
                <span>{TRIGGER_LABELS[o.trigger_type] || o.trigger_type}</span>
                {o.trigger_match && <span> / {o.trigger_match}</span>}
                <span style={{ margin: "0 0.5rem" }}>|</span>
                <span>{steps.length} step{steps.length !== 1 ? "s" : ""}</span>
                <span style={{ margin: "0 0.5rem" }}>|</span>
                <span>Cooldown: {o.cooldown_seconds}s</span>
              </div>
              <div style={{ marginTop: "0.2rem", fontSize: "0.72rem" }}>
                Last run:{" "}
                <span style={{ color: STATUS_COLORS[o.last_run_status] || "#6b7280", fontWeight: "bold" }}>
                  {o.last_run_status || "never"}
                </span>
                {o.last_run_at && (
                  <span style={{ color: "#999", marginLeft: "0.3rem" }}>
                    ({new Date(o.last_run_at).toLocaleString()})
                  </span>
                )}
              </div>
            </div>
          );
        })}
        {orchestrations.length === 0 && !loading && (
          <div style={{ color: "#999", fontSize: "0.85rem", padding: "1rem", textAlign: "center" }}>
            No orchestrations configured
          </div>
        )}
      </div>
    </div>
  );
}

const btnStyle = {
  padding: "4px 10px", fontSize: "0.75rem", background: "#3b82f6", color: "#fff",
  border: "none", borderRadius: "4px", cursor: "pointer",
};

const actionBtnStyle = (bg) => ({
  padding: "2px 6px", fontSize: "0.6rem", background: bg, color: "#fff",
  border: "none", borderRadius: "3px", cursor: "pointer",
});