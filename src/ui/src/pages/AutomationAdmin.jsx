import { useState, useEffect } from "react";
import AutomationRuleEditor from "../components/admin/automation/AutomationRuleEditor";
import SimulationPanel from "../components/admin/automation/SimulationPanel";
import {
  listOrchestrations,
  toggleOrchestration,
  deleteOrchestration,
  createOrchestration,
  updateOrchestration,
} from "../services/twin";

const API_URL = "http://localhost:7001";

export default function AutomationAdmin() {
  const [rules, setRules] = useState([]);
  const [selectedRule, setSelectedRule] = useState(null);
  const [editing, setEditing] = useState(false);
  const [view, setView] = useState("list"); // "list" | "editor" | "simulate"
  const [loading, setLoading] = useState(false);

  const fetchRules = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/automation/rules`);
      const data = await res.json();
      setRules(data || []);
    } catch (err) {
      console.error("Failed to fetch rules:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRules();
  }, []);

  const handleSave = async (ruleData) => {
    try {
      if (ruleData.id) {
        // Update existing rule
        await fetch(`${API_URL}/automation/rules/${ruleData.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(ruleData),
        });
      } else {
        // Create new rule
        await fetch(`${API_URL}/automation/rules`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(ruleData),
        });
      }
      fetchRules();
      setEditing(false);
      setSelectedRule(null);
      setView("list");
    } catch (err) {
      console.error("Failed to save rule:", err);
    }
  };

  const handleDelete = async (ruleId) => {
    try {
      await fetch(`${API_URL}/automation/rules/${ruleId}`, {
        method: "DELETE",
      });
      fetchRules();
      setEditing(false);
      setSelectedRule(null);
      setView("list");
    } catch (err) {
      console.error("Failed to delete rule:", err);
    }
  };

  const handleToggle = async (ruleId, enabled) => {
    try {
      await fetch(`${API_URL}/automation/rules/${ruleId}/toggle`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled }),
      });
      fetchRules();
    } catch (err) {
      console.error("Failed to toggle rule:", err);
    }
  };

  return (
    <div
      className="automation-admin"
      style={{ display: "flex", gap: "1.5rem", height: "calc(100vh - 100px)" }}
    >
      {/* Left panel: Rule List */}
      <div
        style={{
          width: 380,
          flexShrink: 0,
          padding: "1rem",
          border: "1px solid #e5e7eb",
          borderRadius: "8px",
          background: "#fff",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div style={{ display: "flex", gap: "0.25rem", marginBottom: "0.75rem" }}>
          <button
            onClick={() => { setView("list"); setEditing(false); setSelectedRule(null); }}
            style={tabBtnStyle(view === "list")}
          >
            Rules ({rules.length})
          </button>
          <button
            onClick={() => { setView("editor"); setEditing(true); setSelectedRule(null); }}
            style={{ ...tabBtnStyle(view === "editor"), background: view === "editor" ? "#22c55e" : "#f3f4f6", color: view === "editor" ? "#fff" : "#333" }}
          >
            + New Rule
          </button>
          <button
            onClick={() => setView("simulate")}
            style={tabBtnStyle(view === "simulate")}
          >
            Simulate
          </button>
        </div>

        <div style={{ marginBottom: "0.5rem" }}>
          <button onClick={fetchRules} style={{ padding: "4px 10px", fontSize: "0.7rem", background: "#3b82f6", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer" }}>
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>

        {/* Rule list */}
        <div style={{ flex: 1, overflow: "auto" }}>
          {rules.length === 0 && !loading && (
            <div style={{ color: "#999", fontSize: "0.8rem", padding: "1rem", textAlign: "center" }}>
              No automation rules yet. Create one to get started.
            </div>
          )}
          {rules.map((rule) => {
            const actionPayload = typeof rule.action_payload === "string"
              ? JSON.parse(rule.action_payload)
              : rule.action_payload || {};

            return (
              <div
                key={rule.id}
                onClick={() => { setSelectedRule(rule); setEditing(true); setView("editor"); }}
                style={{
                  padding: "0.5rem",
                  marginBottom: "0.35rem",
                  border: `1px solid ${selectedRule?.id === rule.id ? "#3b82f6" : "#e5e7eb"}`,
                  borderRadius: "6px",
                  background: selectedRule?.id === rule.id ? "#eff6ff" : "#fff",
                  cursor: "pointer",
                  fontSize: "0.75rem",
                  opacity: rule.enabled ? 1 : 0.5,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <strong>{rule.name || "Unnamed"}</strong>
                  <span
                    style={{
                      padding: "1px 5px",
                      borderRadius: "4px",
                      fontSize: "0.55rem",
                      fontWeight: "bold",
                      color: "#fff",
                      background: rule.enabled ? "#22c55e" : "#9ca3af",
                    }}
                  >
                    {rule.enabled ? "ON" : "OFF"}
                  </span>
                </div>
                <div style={{ color: "#666", fontSize: "0.65rem", marginTop: "0.2rem" }}>
                  {rule.trigger_type}: {rule.trigger_match} → {rule.action_type}
                  {actionPayload.state && ` → ${actionPayload.state}`}
                </div>
                <div style={{ display: "flex", gap: "0.25rem", marginTop: "0.25rem" }}>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleToggle(rule.id, !rule.enabled); }}
                    style={miniBtn(rule.enabled ? "#f59e0b" : "#22c55e")}
                  >
                    {rule.enabled ? "Disable" : "Enable"}
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDelete(rule.id); }}
                    style={miniBtn("#ef4444")}
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right panel */}
      <div style={{ flex: 1, overflow: "auto", padding: "0 0.5rem" }}>
        {view === "editor" && (
          <AutomationRuleEditor
            rule={editing ? selectedRule : null}
            onSave={handleSave}
            onDelete={handleDelete}
            onClose={() => { setEditing(false); setSelectedRule(null); setView("list"); }}
          />
        )}
        {view === "simulate" && (
          <SimulationPanel rule={selectedRule} />
        )}
        {view === "list" && !editing && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 400, color: "#999", fontSize: "1.1rem", border: "2px dashed #e5e7eb", borderRadius: "8px" }}>
            Select a rule to edit, or create a new one
          </div>
        )}
      </div>
    </div>
  );
}

const tabBtnStyle = (active) => ({
  flex: 1,
  padding: "6px 12px",
  fontSize: "0.7rem",
  background: active ? "#3b82f6" : "#f3f4f6",
  color: active ? "#fff" : "#333",
  border: "1px solid #ccc",
  borderRadius: "4px",
  cursor: "pointer",
  fontWeight: active ? "bold" : "normal",
});

const miniBtn = (bg) => ({
  padding: "2px 6px",
  fontSize: "0.55rem",
  background: bg,
  color: "#fff",
  border: "none",
  borderRadius: "3px",
  cursor: "pointer",
});