const ACTION_TEMPLATES = [
  { type: "notify", label: "Notify Operator", payload: { message: "Automation rule triggered" } },
  { type: "set_state", label: "Set Lifecycle State", payload: { state: "degraded" } },
  { type: "run_script", label: "Run Maintenance Script", payload: { script: "maintenance.sh" } },
  { type: "update_udm", label: "Update UDM Field", payload: {} },
];

export default function ActionEditor({ actionType, payload, onChange }) {
  const currentType = actionType || "notify";
  const currentPayload = payload || {};

  const handleTypeChange = (type) => {
    const tpl = ACTION_TEMPLATES.find((t) => t.type === type);
    onChange({ actionType: type, payload: tpl?.payload || {} });
  };

  const handlePayloadChange = (key, value) => {
    onChange({ actionType: currentType, payload: { ...currentPayload, [key]: value } });
  };

  return (
    <div style={panelStyle}>
      <div style={{ fontSize: "0.65rem", color: "#666", marginBottom: "0.3rem" }}>Action</div>

      {/* Template cards */}
      <div style={{ display: "flex", gap: "0.3rem", flexWrap: "wrap", marginBottom: "0.5rem" }}>
        {ACTION_TEMPLATES.map((tpl) => (
          <div
            key={tpl.type}
            onClick={() => handleTypeChange(tpl.type)}
            style={{
              padding: "0.3rem 0.5rem",
              borderRadius: "4px",
              fontSize: "0.65rem",
              cursor: "pointer",
              background: currentType === tpl.type ? "#3b82f6" : "#f3f4f6",
              color: currentType === tpl.type ? "#fff" : "#333",
              border: "1px solid #d1d5db",
            }}
          >
            {tpl.label}
          </div>
        ))}
      </div>

      {/* Payload fields based on action type */}
      {currentType === "notify" && (
        <div>
          <label style={labelStyle}>Message</label>
          <input
            value={currentPayload.message || ""}
            onChange={(e) => handlePayloadChange("message", e.target.value)}
            style={inputStyle}
            placeholder="Notification message"
          />
        </div>
      )}

      {currentType === "set_state" && (
        <div>
          <label style={labelStyle}>Target State</label>
          <select
            value={currentPayload.state || "active"}
            onChange={(e) => handlePayloadChange("state", e.target.value)}
            style={inputStyle}
          >
            <option value="active">Active</option>
            <option value="degraded">Degraded</option>
            <option value="offline">Offline</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      )}

      {currentType === "run_script" && (
        <div>
          <label style={labelStyle}>Script Command</label>
          <input
            value={currentPayload.script || ""}
            onChange={(e) => handlePayloadChange("script", e.target.value)}
            style={inputStyle}
            placeholder="e.g. maintenance.sh"
          />
        </div>
      )}

      {currentType === "update_udm" && (
        <div>
          <label style={labelStyle}>UDM Field</label>
          <input
            value={currentPayload.field || ""}
            onChange={(e) => handlePayloadChange("field", e.target.value)}
            style={inputStyle}
            placeholder="Field name"
          />
          <label style={{ ...labelStyle, marginTop: "0.3rem" }}>Value</label>
          <input
            value={currentPayload.value || ""}
            onChange={(e) => handlePayloadChange("value", e.target.value)}
            style={inputStyle}
            placeholder="Field value"
          />
        </div>
      )}
    </div>
  );
}

const panelStyle = {
  padding: "0.5rem",
  marginBottom: "0.4rem",
  border: "1px solid #e5e7eb",
  borderRadius: "6px",
  background: "#f9fafb",
};

const labelStyle = { display: "block", fontSize: "0.6rem", color: "#666", marginBottom: "2px" };
const inputStyle = { padding: "4px 6px", fontSize: "0.7rem", border: "1px solid #d1d5db", borderRadius: "3px", width: "100%", boxSizing: "border-box" };