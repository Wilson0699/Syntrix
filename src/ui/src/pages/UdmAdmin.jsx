import { useState } from "react";
import UdmModelList from "../components/admin/udm/UdmModelList";
import UdmModelDetail from "../components/admin/udm/UdmModelDetail";
import UdmGraphView from "../components/admin/udm/UdmGraphView";
import UdmSearchBar from "../components/admin/udm/UdmSearchBar";

export default function UdmAdmin() {
  const [selectedModel, setSelectedModel] = useState(null); // { type, id, name }
  const [view, setView] = useState("list"); // "list" | "graph"

  const handleSelect = (type, id, name) => {
    setSelectedModel({ type, id, name });
  };

  const handleGraphSelect = (type, id, name) => {
    setSelectedModel({ type, id: id || type, name: name || type });
    setView("list");
  };

  const handleSearchSelect = (type, id, name) => {
    setSelectedModel({ type, id: id || type, name: name || type });
  };

  return (
    <div
      className="udm-admin"
      style={{
        display: "flex",
        gap: "1.5rem",
        height: "calc(100vh - 100px)",
      }}
    >
      {/* Left panel — Search + Model List */}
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
        <UdmSearchBar onSelectResult={handleSearchSelect} />
        <UdmModelList
          onSelect={handleSelect}
          selectedName={selectedModel ? `${selectedModel.type}:${selectedModel.id}` : null}
        />
        <div style={{ marginTop: "0.5rem" }}>
          <button
            onClick={() => setView(view === "list" ? "graph" : "list")}
            style={{
              width: "100%",
              padding: "6px 12px",
              fontSize: "0.75rem",
              background: view === "graph" ? "#6366f1" : "#f3f4f6",
              color: view === "graph" ? "#fff" : "#333",
              border: "1px solid #d1d5db",
              borderRadius: "4px",
              cursor: "pointer",
            }}
          >
            {view === "list" ? "Show D3 Force Graph" : "Show Model List"}
          </button>
        </div>
      </div>

      {/* Right panel */}
      <div style={{ flex: 1, overflow: "auto", padding: "0 0.5rem" }}>
        {view === "graph" ? (
          <UdmGraphView onSelectModel={handleGraphSelect} />
        ) : (
          <UdmModelDetail
            modelType={selectedModel?.type}
            modelId={selectedModel?.id}
            modelName={selectedModel?.name}
          />
        )}
      </div>
    </div>
  );
}
