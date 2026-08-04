import { useState } from "react";

const RULE_TEMPLATES = [
  { field: "name", rule: "required", description: "Name is required" },
  { field: "name", rule: "max_length:255", description: "Name max 255 chars" },
  { field: "lifecycle_level", rule: "enum:conceptual,engineering,physical,operational", description: "Must be a valid lifecycle level" },
  { field: "version", rule: "min:1", description: "Version must be >= 1" },
];

export default function UdmValidationEditor({ modelType }) {
  const [rules] = useState(RULE_TEMPLATES);
  const [customRules, setCustomRules] = useState([]);
  const [newRule, setNewRule] = useState({ field: "", rule: "", description: "" });

  const addCustomRule = () => {
    if (!newRule.field || !newRule.rule) return;
    setCustomRules([...customRules, { ...newRule, id: Date.now() }]);
    setNewRule({ field: "", rule: "", description: "" });
  };

  const removeCustomRule = (id) => {
    setCustomRules(customRules.filter((r) => r.id !== id));
  };

  return (
    <div>
      <h4 style={{ margin: "0 0 0.5rem 0" }}>
        Validation Rules ({rules.length + customRules.length})
      </h4>

      {/* Built-in rules */}
      <div style={{ marginBottom: "0.75rem" }}>
        <h5 style={{ margin: "0 0 0.3rem 0", fontSize: "0.78rem", color: "#666" }}>Default Rules</h5>
        {rules.map((r, i) => (
          <div
            key={i}
            style={{
              padding: "0.3rem 0.5rem",
              marginBottom: "0.2rem",
              fontSize: "0.75rem",
              background: "#f9fafb",
              borderRadius: "4px",
              border: "1px solid #f3f4f6",
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <div>
              <code style={{ color: "#3b82f6", fontWeight: "bold" }}>{r.field}</code>
              <span style={{ color: "#666", marginLeft: "0.3rem" }}>{r.rule}</span>
            </div>
            <span style={{ color: "#999", fontSize: "0.65rem" }}>{r.description}</span>
          </div>
        ))}
      </div>

      {/* Custom rules */}
      <div style={{ marginBottom: "0.75rem" }}>
        <h5 style={{ margin: "0 0 0.3rem 0", fontSize: "0.78rem", color: "#666" }}>
          Custom Rules ({customRules.length})
        </h5>
        {customRules.length === 0 && (
          <div style={{ color: "#999", fontSize: "0.7rem", padding: "0.25rem 0" }}>
            No custom rules defined
          </div>
        )}
        {customRules.map((r) => (
          <div
            key={r.id}
            style={{
              padding: "0.3rem 0.5rem",
              marginBottom: "0.2rem",
              fontSize: "0.75rem",
              background: "#fef2f2",
              borderRadius: "4px",
              border: "1px solid #fecaca",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <code style={{ color: "#dc2626", fontWeight: "bold" }}>{r.field}</code>
              <span style={{ color: "#666", marginLeft: "0.3rem" }}>{r.rule}</span>
              <span style={{ color: "#999", marginLeft: "0.3rem", fontSize: "0.65rem" }}>{r.description}</span>
            </div>
            <button
              onClick={() => removeCustomRule(r.id)}
              style={{
                padding: "1px 5px",
                fontSize: "0.6rem",
                background: "#ef4444",
                color: "#fff",
                border: "none",
                borderRadius: "3px",
                cursor: "pointer",
              }}
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      {/* Add custom rule form */}
      <div
        style={{
          padding: "0.5rem",
          border: "1px dashed #d1d5db",
          borderRadius: "4px",
        }}
      >
        <h5 style={{ margin: "0 0 0.3rem 0", fontSize: "0.78rem", color: "#666" }}>Add Custom Rule</h5>
        <div style={{ display: "flex", gap: "0.3rem", flexWrap: "wrap" }}>
          <input
            type="text"
            placeholder="Field name"
            value={newRule.field}
            onChange={(e) => setNewRule({ ...newRule, field: e.target.value })}
            style={inputStyle}
          />
          <input
            type="text"
            placeholder="Rule (e.g. required, min:10)"
            value={newRule.rule}
            onChange={(e) => setNewRule({ ...newRule, rule: e.target.value })}
            style={inputStyle}
          />
          <input
            type="text"
            placeholder="Description"
            value={newRule.description}
            onChange={(e) => setNewRule({ ...newRule, description: e.target.value })}
            style={inputStyle}
          />
          <button
            onClick={addCustomRule}
            style={{
              padding: "4px 10px",
              fontSize: "0.7rem",
              background: "#3b82f6",
              color: "#fff",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
            }}
          >
            Add
          </button>
        </div>
      </div>
    </div>
  );
}

const inputStyle = {
  padding: "4px 6px",
  fontSize: "0.72rem",
  border: "1px solid #d1d5db",
  borderRadius: "3px",
  flex: 1,
  minWidth: 100,
};