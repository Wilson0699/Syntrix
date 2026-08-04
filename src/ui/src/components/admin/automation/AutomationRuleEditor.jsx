import { useState, useEffect } from "react";
import { KpiConditionEditor, LifecycleConditionEditor, AnomalyConditionEditor } from "./ConditionEditors";
import ActionEditor from "./ActionEditor";

const TRIGGER_TYPES = [
  { id: "kpi", label: "KPI Threshold" },
  { id: "lifecycle", label: "Lifecycle Transition" },
  { id: "alert", label: "Alert / Anomaly" },
  { id: "schedule", label: "Schedule" },
];

export default function AutomationRuleEditor({ rule, onSave, onDelete, onClose }) {
  const [name, setName] = useState(rule?.name || "");
  const [triggerType, setTriggerType] = useState(rule?.trigger_type || "kpi");
  const [triggerMatch, setTriggerMatch] = useState(rule?.trigger_match || "");
  const [actionType, setActionType] = useState(rule?.action_type || "notify");
  const [actionPayload, setActionPayload] = useState(rule?.action_payload || {});
  const [cooldown, setCooldown] = useState(rule?.cooldown_seconds || 30);
  const [enabled, setEnabled] = useState(rule?.enabled !== false);
  const [conditionState, setConditionState] = useState({});

  const handleConditionChange = (updates) => {
    setConditionState({ ...conditionState, ...updates });
  };

  const handleActionChange = ({ actionType: at, payload }) => {
    setActionType(at);
    setActionPayload(payload);
  };

  const handleSave = () => {
    // Build trigger_match from condition state
    let match = triggerMatch;
    if (triggerType === "kpi") {
      match = `${conditionState.metric || "health_score"} ${conditionState.operator || "<"} ${conditionState.threshold || "40"}`;
    } else if (triggerType === "lifecycle") {
      match = conditionState.to || "degraded";
    } else if (triggerType === "alert") {
      match = conditionState.level || "critical";
    }

    onSave({
      id: rule?.id,
      name: name || "Unnamed Rule",
      trigger_type: triggerType,
      trigger_match: match,
      action_type: actionType,
      action_payload: actionPayload,
      cooldown_seconds: cooldown,
      enabled,
    });
  };

  return (
    <div style={panelStyle}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
        <h4 style={{ margin: 0 }}>{rule?.id ? "Edit Rule" : "New Rule"}</h4>
        <button onClick={onClose} style={closeBtnStyle}>✕</button>
      </div>

      {/* Rule Name */}
      <div style={{ marginBottom: "0.5rem" }}>
        <label style={labelStyle}>Rule Name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} style={inputStyle} placeholder="e.g. Critical Health Alert" />
      </div>

      {/* Trigger Type */}
      <div style={{ marginBottom: "0.5rem" }}>
        <label style={labelStyle}>Trigger Type</label>
        <div style={{ display: "flex", gap: "0.25rem", flexWrap: "wrap" }}>
          {TRIGGER_TYPES.map((t) => (
            <button
              key={t.id}
              onClick={() => setTriggerType(t.id)}
              style={{
                padding: "4px 10px",
                fontSize: "0.65rem",
                background: triggerType === t.id ? "#3b82f6" : "#f3f4f6",
                color: triggerType === t.id ? "#fff" : "#333",
                border: "1px solid #ccc",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Condition Editor */}
      <div style={{ marginBottom: "0.5rem" }}>
        <label style={labelStyle}>Condition</label>
        {triggerType === "kpi" && (
          <KpiConditionEditor
            metric={conditionState.metric}
            operator={conditionState.operator}
            threshold={conditionState.threshold}
            onChange={handleConditionChange}
          />
        )}
        {triggerType === "lifecycle" && (
          <LifecycleConditionEditor
            from={conditionState.from}
            to={conditionState.to}
            onChange={handleConditionChange}
          />
        )}
        {triggerType === "alert" && (
          <AnomalyConditionEditor
            metric={conditionState.metric}
            level={conditionState.level}
            onChange={handleConditionChange}
          />
        )}
        {triggerType === "schedule" && (
          <div style={{ padding: "0.5rem", color: "#999", fontSize: "0.75rem" }}>
            Schedule-based triggers coming soon
          </div>
        )}
      </div>

      {/* Action */}
      <div style={{ marginBottom: "0.5rem" }}>
        <ActionEditor
          actionType={actionType}
          payload={actionPayload}
          onChange={handleActionChange}
        />
      </div>

      {/* Cooldown + Enabled */}
      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.75rem", alignItems: "center" }}>
        <div style={{ flex: 1 }}>
          <label style={labelStyle}>Cooldown (s)</label>
          <input type="number" value={cooldown} onChange={(e) => setCooldown(parseInt(e.target.value) || 30)} style={inputStyle} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.3rem", paddingTop: "1rem" }}>
          <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
          <span style={{ fontSize: "0.7rem" }}>Enabled</span>
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: "flex", gap: "0.3rem" }}>
        <button onClick={handleSave} style={saveBtnStyle}>
          {rule?.id ? "Update Rule" : "Create Rule"}
        </button>
        {rule?.id && onDelete && (
          <button onClick={() => onDelete(rule.id)} style={deleteBtnStyle}>Delete</button>
        )}
      </div>
    </div>
  );
}

const panelStyle = {
  padding: "0.75rem",
  border: "1px solid #e5e7eb",
  borderRadius: "8px",
  background: "#fff",
  fontSize: "0.75rem",
};

const labelStyle = { display: "block", fontSize: "0.6rem", color: "#666", marginBottom: "2px" };
const inputStyle = { padding: "5px 8px", fontSize: "0.7rem", border: "1px solid #d1d5db", borderRadius: "4px", width: "100%", boxSizing: "border-box" };
const closeBtnStyle = { padding: "2px 6px", fontSize: "0.6rem", background: "transparent", color: "#666", border: "none", cursor: "pointer" };
const saveBtnStyle = { padding: "6px 14px", fontSize: "0.7rem", background: "#3b82f6", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer", flex: 1 };
const deleteBtnStyle = { padding: "6px 14px", fontSize: "0.7rem", background: "#ef4444", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer" };