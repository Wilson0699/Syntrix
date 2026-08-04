import { useEffect, useState } from "react";

const RULE_TRIGGER_LABELS = {
  alert: "Alert",
  lifecycle: "Lifecycle",
  kpi: "KPI",
};

const RULE_ACTION_LABELS = {
  notify: "Notify",
  set_state: "Set State",
  update_udm: "Update UDM",
  run_script: "Run Script",
};

export default function AutomationRules({ twinId, refreshTrigger }) {
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchRules = () => {
    if (!twinId) return;
    setLoading(true);
    fetch(`http://localhost:7001/automation/rules?twin_id=${twinId}`)
      .then((r) => r.json())
      .then(setRules)
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchRules();
  }, [twinId, refreshTrigger]);

  const handleToggle = async (ruleId, enabled) => {
    try {
      await fetch(`http://localhost:7001/automation/rules/${ruleId}/toggle`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled }),
      });
      fetchRules();
    } catch (err) {
      console.error("Failed to toggle rule:", err);
    }
  };

  const handleDelete = async (ruleId) => {
    try {
      await fetch(`http://localhost:7001/automation/rules/${ruleId}`, {
        method: "DELETE",
      });
      fetchRules();
    } catch (err) {
      console.error("Failed to delete rule:", err);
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
        <h4 style={{ margin: 0 }}>Automation Rules ({rules.length})</h4>
      </div>

      {loading && <div style={{ color: "#999", fontSize: "0.75rem" }}>Loading...</div>}

      {rules.length === 0 && !loading && (
        <div style={{ color: "#999", fontSize: "0.78rem", padding: "0.5rem 0" }}>
          No automation rules configured
        </div>
      )}

      {rules.map((rule) => {
        const actionPayload =
          typeof rule.action_payload === "string"
            ? JSON.parse(rule.action_payload)
            : rule.action_payload || {};

        return (
          <div
            key={rule.id}
            style={{
              padding: "0.5rem",
              marginBottom: "0.4rem",
              border: "1px solid #f3f4f6",
              borderRadius: "6px",
              fontSize: "0.78rem",
              opacity: rule.enabled ? 1 : 0.5,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <strong>{rule.name || "Unnamed Rule"}</strong>
                <span
                  style={{
                    marginLeft: "0.4rem",
                    padding: "1px 5px",
                    borderRadius: "4px",
                    fontSize: "0.6rem",
                    fontWeight: "bold",
                    color: "#fff",
                    background: rule.enabled ? "#22c55e" : "#9ca3af",
                  }}
                >
                  {rule.enabled ? "ON" : "OFF"}
                </span>
              </div>
              <div style={{ display: "flex", gap: "0.25rem" }}>
                <button
                  onClick={() => handleToggle(rule.id, !rule.enabled)}
                  style={{
                    padding: "2px 6px",
                    fontSize: "0.65rem",
                    background: rule.enabled ? "#f59e0b" : "#22c55e",
                    color: "#fff",
                    border: "none",
                    borderRadius: "3px",
                    cursor: "pointer",
                  }}
                >
                  {rule.enabled ? "Disable" : "Enable"}
                </button>
                <button
                  onClick={() => handleDelete(rule.id)}
                  style={{
                    padding: "2px 6px",
                    fontSize: "0.65rem",
                    background: "#ef4444",
                    color: "#fff",
                    border: "none",
                    borderRadius: "3px",
                    cursor: "pointer",
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
            <div style={{ color: "#666", marginTop: "0.25rem" }}>
              When{" "}
              <strong>{RULE_TRIGGER_LABELS[rule.trigger_type] || rule.trigger_type}</strong> ={" "}
              {rule.trigger_match} →{" "}
              <strong>{RULE_ACTION_LABELS[rule.action_type] || rule.action_type}</strong>
              {actionPayload.state && ` → ${actionPayload.state}`}
            </div>
            <div style={{ color: "#999", fontSize: "0.65rem", marginTop: "0.15rem" }}>
              Cooldown: {rule.cooldown_seconds}s
            </div>
          </div>
        );
      })}
    </div>
  );
}