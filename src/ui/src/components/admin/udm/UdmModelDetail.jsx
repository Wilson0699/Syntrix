import { useEffect, useState } from "react";
import { udm } from "../../../services/udm";
import UdmFieldsEditor from "./UdmFieldsEditor";
import UdmRelationshipsEditor from "./UdmRelationshipsEditor";
import UdmVersionPanel from "./UdmVersionPanel";
import UdmValidationEditor from "./UdmValidationEditor";

const ENTITY_COLORS = {
  facility: "#3b82f6",
  asset: "#22c55e",
  process: "#f59e0b",
  layout: "#8b5cf6",
  signal: "#ef4444",
  behavior: "#ec4899",
  state: "#6366f1",
};

const TABS = ["Fields", "Relationships", "Versions", "Validation"];

export default function UdmModelDetail({ modelType, modelId, modelName }) {
  const [model, setModel] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("Fields");
  const [error, setError] = useState(null);

  const fetchModel = async () => {
    if (!modelType || !modelId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await udm.getLatest(modelType, modelId);
      setModel(data);
    } catch (err) {
      setError(err.message || "Failed to load model");
      setModel(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchModel();
  }, [modelType, modelId]);

  if (!modelType || !modelId) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: 400,
          color: "#999",
          fontSize: "1.1rem",
          border: "2px dashed #e5e7eb",
          borderRadius: "8px",
        }}
      >
        Select a UDM model from the list
      </div>
    );
  }

  const fields = model
    ? Object.keys(model).filter(
        (k) =>
          !["id", "version", "lifecycle_level", "is_latest", "valid_from", "valid_to"].includes(k)
      )
    : [];

  return (
    <div className="udm-model-detail">
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.75rem",
          marginBottom: "1rem",
        }}
      >
        <span
          style={{
            display: "inline-block",
            width: 12,
            height: 12,
            borderRadius: "50%",
            background: ENTITY_COLORS[modelType] || "#6b7280",
          }}
        />
        <div>
          <h2 style={{ margin: 0 }}>
            {modelName || modelId}
            <span
              style={{
                marginLeft: "0.5rem",
                fontSize: "0.8rem",
                fontWeight: "normal",
                color: "#666",
                textTransform: "capitalize",
              }}
            >
              ({modelType})
            </span>
          </h2>
          {model && (
            <span style={{ color: "#666", fontSize: "0.8rem" }}>
              v{model.version} | {model.lifecycle_level || "conceptual"}
              {model.is_latest && (
                <span style={{ color: "#22c55e", marginLeft: "0.3rem" }}>● latest</span>
              )}
            </span>
          )}
        </div>
        <button
          onClick={fetchModel}
          style={{
            padding: "4px 10px",
            fontSize: "0.75rem",
            background: "#3b82f6",
            color: "#fff",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
            marginLeft: "auto",
          }}
        >
          Refresh
        </button>
      </div>

      {loading && <div style={{ padding: "1rem", color: "#999" }}>Loading model...</div>}
      {error && (
        <div
          style={{
            padding: "0.75rem",
            background: "#fef2f2",
            color: "#991b1b",
            borderRadius: "6px",
            fontSize: "0.85rem",
            marginBottom: "1rem",
          }}
        >
          {error}
        </div>
      )}

      {model && (
        <>
          {/* Tabs */}
          <div style={{ display: "flex", gap: "0.25rem", marginBottom: "1rem", borderBottom: "1px solid #e5e7eb" }}>
            {TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  padding: "6px 16px",
                  fontSize: "0.8rem",
                  fontWeight: activeTab === tab ? "bold" : "normal",
                  color: activeTab === tab ? "#3b82f6" : "#666",
                  background: "transparent",
                  border: "none",
                  borderBottom: activeTab === tab ? "2px solid #3b82f6" : "2px solid transparent",
                  cursor: "pointer",
                }}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div style={{ minHeight: 200 }}>
            {activeTab === "Fields" && (
              <div style={panelStyle}>
                <UdmFieldsEditor fields={fields} model={model} />
              </div>
            )}
            {activeTab === "Relationships" && (
              <div style={panelStyle}>
                <UdmRelationshipsEditor modelType={modelType} />
              </div>
            )}
            {activeTab === "Versions" && (
              <div style={panelStyle}>
                <UdmVersionPanel modelType={modelType} modelId={modelId} />
              </div>
            )}
            {activeTab === "Validation" && (
              <div style={panelStyle}>
                <UdmValidationEditor modelType={modelType} />
              </div>
            )}
          </div>

          {/* Raw JSON */}
          <details style={{ marginTop: "1rem" }}>
            <summary style={{ fontSize: "0.8rem", color: "#666", cursor: "pointer" }}>
              Raw Model Data
            </summary>
            <pre
              style={{
                marginTop: "0.5rem",
                padding: "0.75rem",
                background: "#f9fafb",
                borderRadius: "6px",
                fontSize: "0.72rem",
                overflow: "auto",
                maxHeight: 300,
              }}
            >
              {JSON.stringify(model, null, 2)}
            </pre>
          </details>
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