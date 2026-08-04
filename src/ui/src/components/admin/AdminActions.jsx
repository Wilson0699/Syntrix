import { useState } from "react";
import { transitionLifecycle } from "../../services/twin";

const ACTION_STYLES = {
  active: { bg: "#22c55e", label: "Set Active" },
  degraded: { bg: "#f59e0b", label: "Set Degraded" },
  offline: { bg: "#ef4444", label: "Set Offline" },
  archived: { bg: "#8b5cf6", label: "Archive Twin" },
  initialized: { bg: "#3b82f6", label: "Initialize" },
};

export default function AdminActions({ twinId, currentState, onActionComplete }) {
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const states = ["initialized", "active", "degraded", "offline", "archived"];

  const handleTransition = async (targetState) => {
    setLoading(true);
    setMsg(`Transitioning to ${targetState}...`);
    try {
      const result = await transitionLifecycle(twinId, targetState);
      setMsg(`✓ ${targetState} (success)`);
      if (onActionComplete) onActionComplete();
    } catch (err) {
      setMsg(`✗ Error: ${err.message || "Unknown error"}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCompute = async () => {
    setLoading(true);
    setMsg("Triggering compute...");
    try {
      const res = await fetch(`http://localhost:7001/compute/${twinId}`, { method: "POST" });
      await res.json();
      setMsg(`✓ Compute complete`);
      if (onActionComplete) onActionComplete();
    } catch (err) {
      setMsg(`✗ Error: ${err.message}`);
    } finally {
      setLoading(false);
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
      <h4 style={{ margin: "0 0 0.75rem 0" }}>Admin Actions</h4>

      <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", marginBottom: "0.5rem" }}>
        {states.map((s) => {
          const style = ACTION_STYLES[s];
          if (!style) return null;
          const isCurrent = currentState === s;
          return (
            <button
              key={s}
              onClick={() => handleTransition(s)}
              disabled={isCurrent || loading}
              style={{
                padding: "5px 12px",
                fontSize: "0.75rem",
                background: isCurrent ? "#d1d5db" : style.bg,
                color: isCurrent ? "#666" : "#fff",
                border: "none",
                borderRadius: "4px",
                cursor: isCurrent ? "default" : "pointer",
                opacity: isCurrent ? 0.6 : 1,
              }}
            >
              {style.label}
            </button>
          );
        })}
      </div>

      <div style={{ display: "flex", gap: "0.4rem" }}>
        <button
          onClick={handleCompute}
          disabled={loading}
          style={{
            padding: "5px 12px",
            fontSize: "0.75rem",
            background: "#6366f1",
            color: "#fff",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          Trigger Compute
        </button>
      </div>

      {msg && (
        <p style={{ fontSize: "0.75rem", color: "#666", marginTop: "0.5rem", marginBottom: 0 }}>
          {msg}
        </p>
      )}
    </div>
  );
}