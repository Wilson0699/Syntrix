import { useState } from "react";

const ACTION_TYPES = [
  { type: "notify", label: "Notify", fields: [{ key: "message", label: "Message", default: "" }] },
  { type: "set_state", label: "Set State", fields: [{ key: "state", label: "Target State", default: "active" }] },
  { type: "run_script", label: "Run Script", fields: [{ key: "script", label: "Script Command", default: "" }] },
  { type: "update_udm", label: "Update UDM", fields: [] },
  { type: "wait_for_kpi", label: "Wait for KPI", fields: [
    { key: "key", label: "KPI Key", default: "health_score" },
    { key: "threshold", label: "Threshold", default: "80" },
  ]},
];

export default function NodeInspector({ step, onUpdate, onDelete, onClose }) {
  const [actionType, setActionType] = useState(step?.action?.type || "notify");
  const [twinId, setTwinId] = useState(step?.twin_id || "");
  const [payload, setPayload] = useState(step?.action?.payload || {});
  const [nextSteps, setNextSteps] = useState((step?.next || []).join(", "));

  if (!step) {
    return (
      <div style={panelStyle}>
        <div style={{ color: "#999", fontSize: "0.8rem", textAlign: "center", padding: "1rem" }}>
          Select a step to inspect
        </div>
      </div>
    );
  }

  const currentFields = ACTION_TYPES.find((t) => t.type === actionType)?.fields || [];

  const handleSave = () => {
    if (onUpdate) {
      onUpdate(step.id, {
        ...step,
        twin_id: twinId,
        action: { type: actionType, payload },
        next: nextSteps.split(",").map((s) => s.trim()).filter(Boolean),
      });
    }
  };

  return (
    <div style={panelStyle}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
        <h4 style={{ margin: 0 }}>Step Inspector</h4>
        <button onClick={onClose} style={closeBtnStyle}>✕</button>
      </div>

      <div style={{ marginBottom: "0.5rem" }}>
        <label style={labelStyle}>Step ID</label>
        <div style={{ fontSize: "0.7rem", color: "#666", padding: "4px 0" }}>{step.id}</div>
      </div>

      <div style={{ marginBottom: "0.5rem" }}>
        <label style={labelStyle}>Action Type</label>
        <select value={actionType} onChange={(e) => { setActionType(e.target.value); setPayload({}); }} style={inputStyle}>
          {ACTION_TYPES.map((t) => <option key={t.type} value={t.type}>{t.label}</option>)}
        </select>
      </div>

      <div style={{ marginBottom: "0.5rem" }}>
        <label style={labelStyle}>Twin ID</label>
        <input value={twinId} onChange={(e) => setTwinId(e.target.value)} style={inputStyle} placeholder="e.g. pump-01" />
      </div>

      {currentFields.map((f) => (
        <div key={f.key} style={{ marginBottom: "0.5rem" }}>
          <label style={labelStyle}>{f.label}</label>
          <input
            value={payload[f.key] || ""}
            onChange={(e) => setPayload({ ...payload, [f.key]: e.target.value })}
            style={inputStyle}
            placeholder={f.default}
          />
        </div>
      ))}

      <div style={{ marginBottom: "0.75rem" }}>
        <label style={labelStyle}>Next Steps (comma-separated IDs)</label>
        <input value={nextSteps} onChange={(e) => setNextSteps(e.target.value)} style={inputStyle} placeholder="step-2, step-3" />
      </div>

      <div style={{ display: "flex", gap: "0.3rem" }}>
        <button onClick={handleSave} style={saveBtnStyle}>Save</button>
        {onDelete && (
          <button onClick={() => onDelete(step.id)} style={deleteBtnStyle}>Delete</button>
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

const labelStyle = { display: "block", fontSize: "0.65rem", color: "#666", marginBottom: "2px" };
const inputStyle = { padding: "5px 8px", fontSize: "0.72rem", border: "1px solid #d1d5db", borderRadius: "4px", width: "100%", boxSizing: "border-box" };
const closeBtnStyle = { padding: "2px 6px", fontSize: "0.6rem", background: "transparent", color: "#666", border: "none", cursor: "pointer" };
const saveBtnStyle = { padding: "5px 12px", fontSize: "0.7rem", background: "#3b82f6", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer", flex: 1 };
const deleteBtnStyle = { padding: "5px 12px", fontSize: "0.7rem", background: "#ef4444", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer" };