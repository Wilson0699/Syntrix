import { useState } from "react";
import { createOrchestration } from "../../services/twin";

const STEP_TYPES = [
  { type: "notify", label: "Notify", payloadFields: [{ key: "message", label: "Message", default: "Orchestration notification" }] },
  { type: "set_state", label: "Set State", payloadFields: [{ key: "state", label: "Target State", default: "active" }] },
  { type: "run_script", label: "Run Script", payloadFields: [{ key: "script", label: "Script Command", default: "echo 'maintenance'" }] },
  { type: "update_udm", label: "Update UDM", payloadFields: [] },
];

export default function OrchestrationBuilder({ onCreated }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [triggerType, setTriggerType] = useState("manual");
  const [triggerMatch, setTriggerMatch] = useState("");
  const [cooldown, setCooldown] = useState(30);
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState("");

  const addStep = () => {
    setSteps([...steps, {
      id: `step-${Date.now()}`,
      twin_id: "",
      action: { type: "notify", payload: { message: "Orchestration notification" } },
      next: [],
    }]);
  };

  const removeStep = (idx) => {
    setSteps(steps.filter((_, i) => i !== idx));
  };

  const updateStep = (idx, field, value) => {
    const updated = [...steps];
    updated[idx] = { ...updated[idx], [field]: value };
    setSteps(updated);
  };

  const updateActionType = (idx, type) => {
    const tpl = STEP_TYPES.find((s) => s.type === type);
    const payload = {};
    tpl?.payloadFields.forEach((f) => { payload[f.key] = f.default; });
    const updated = [...steps];
    updated[idx] = { ...updated[idx], action: { type, payload } };
    setSteps(updated);
  };

  const updatePayload = (idx, key, value) => {
    const updated = [...steps];
    updated[idx] = { ...updated[idx], action: { ...updated[idx].action, payload: { ...updated[idx].action.payload, [key]: value } } };
    setSteps(updated);
  };

  const updateNext = (idx, value) => {
    const updated = [...steps];
    updated[idx] = { ...updated[idx], next: value.split(",").map((s) => s.trim()).filter(Boolean) };
    setSteps(updated);
  };

  const handleCreate = async () => {
    if (!name.trim()) { setError("Name is required"); return; }
    if (steps.length === 0) { setError("At least one step is required"); return; }
    setError("");

    try {
      await createOrchestration({
        name: name.trim(),
        description: description.trim() || undefined,
        trigger_type: triggerType,
        trigger_match: triggerMatch.trim() || undefined,
        cooldown_seconds: cooldown,
        max_depth: 20,
        steps,
      });
      // Reset form
      setName(""); setDescription(""); setSteps([]); setTriggerType("manual"); setTriggerMatch(""); setCooldown(30);
      if (onCreated) onCreated();
    } catch (err) {
      setError(err.message || "Failed to create orchestration");
    }
  };

  return (
    <div style={{ padding: "1rem", border: "1px solid #e5e7eb", borderRadius: "8px", background: "#fff" }}>
      <h3 style={{ margin: "0 0 1rem 0" }}>Create Orchestration</h3>

      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "0.75rem" }}>
        <div style={{ flex: 2, minWidth: 200 }}>
          <label style={labelStyle}>Name *</label>
          <input value={name} onChange={(e) => setName(e.target.value)} style={inputStyle} placeholder="e.g. Startup Sequence" />
        </div>
        <div style={{ flex: 1, minWidth: 120 }}>
          <label style={labelStyle}>Trigger</label>
          <select value={triggerType} onChange={(e) => setTriggerType(e.target.value)} style={inputStyle}>
            <option value="manual">Manual</option>
            <option value="alert">Alert</option>
            <option value="schedule">Schedule</option>
          </select>
        </div>
        <div style={{ flex: 1, minWidth: 120 }}>
          <label style={labelStyle}>Trigger Match</label>
          <input value={triggerMatch} onChange={(e) => setTriggerMatch(e.target.value)} style={inputStyle} placeholder="e.g. offline" />
        </div>
        <div style={{ width: 80 }}>
          <label style={labelStyle}>Cooldown (s)</label>
          <input type="number" value={cooldown} onChange={(e) => setCooldown(parseInt(e.target.value) || 30)} style={inputStyle} />
        </div>
      </div>

      <div style={{ marginBottom: "0.5rem" }}>
        <label style={labelStyle}>Description</label>
        <input value={description} onChange={(e) => setDescription(e.target.value)} style={{ ...inputStyle, width: "100%" }} placeholder="Optional description" />
      </div>

      {/* Steps */}
      <div style={{ marginBottom: "0.75rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.4rem" }}>
          <strong style={{ fontSize: "0.85rem" }}>Steps ({steps.length})</strong>
          <button onClick={addStep} style={addBtnStyle}>+ Add Step</button>
        </div>

        {steps.map((step, i) => {
          const tpl = STEP_TYPES.find((s) => s.type === step.action?.type);
          return (
            <div key={step.id} style={{ padding: "0.5rem", marginBottom: "0.4rem", border: "1px solid #e5e7eb", borderRadius: "6px", background: "#f9fafb" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.3rem" }}>
                <strong style={{ fontSize: "0.8rem" }}>Step {i + 1}</strong>
                <button onClick={() => removeStep(i)} style={removeBtnStyle}>Remove</button>
              </div>
              <div style={{ display: "flex", gap: "0.3rem", flexWrap: "wrap" }}>
                <div style={{ flex: 1, minWidth: 100 }}>
                  <select value={step.action?.type || "notify"} onChange={(e) => updateActionType(i, e.target.value)} style={smallInput}>
                    {STEP_TYPES.map((t) => <option key={t.type} value={t.type}>{t.label}</option>)}
                  </select>
                </div>
                <div style={{ flex: 1, minWidth: 100 }}>
                  <input value={step.twin_id} onChange={(e) => updateStep(i, "twin_id", e.target.value)} style={smallInput} placeholder="Twin ID" />
                </div>
                <div style={{ flex: 1, minWidth: 100 }}>
                  <input value={(step.next || []).join(", ")} onChange={(e) => updateNext(i, e.target.value)} style={smallInput} placeholder="Next step IDs" />
                </div>
              </div>
              {tpl?.payloadFields.map((f) => (
                <div key={f.key} style={{ marginTop: "0.25rem" }}>
                  <input
                    value={step.action?.payload?.[f.key] || ""}
                    onChange={(e) => updatePayload(i, f.key, e.target.value)}
                    style={smallInput}
                    placeholder={f.label}
                  />
                </div>
              ))}
            </div>
          );
        })}
      </div>

      {error && <div style={{ color: "#ef4444", fontSize: "0.8rem", marginBottom: "0.5rem" }}>{error}</div>}

      <button onClick={handleCreate} style={createBtnStyle}>Create Orchestration</button>
    </div>
  );
}

const labelStyle = { display: "block", fontSize: "0.65rem", color: "#666", marginBottom: "2px" };
const inputStyle = { padding: "5px 8px", fontSize: "0.75rem", border: "1px solid #d1d5db", borderRadius: "4px", width: "100%", boxSizing: "border-box" };
const smallInput = { padding: "4px 6px", fontSize: "0.72rem", border: "1px solid #d1d5db", borderRadius: "3px", width: "100%", boxSizing: "border-box" };
const addBtnStyle = { padding: "4px 10px", fontSize: "0.7rem", background: "#22c55e", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer" };
const removeBtnStyle = { padding: "2px 6px", fontSize: "0.6rem", background: "#ef4444", color: "#fff", border: "none", borderRadius: "3px", cursor: "pointer" };
const createBtnStyle = { padding: "8px 20px", fontSize: "0.85rem", background: "#3b82f6", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "bold" };