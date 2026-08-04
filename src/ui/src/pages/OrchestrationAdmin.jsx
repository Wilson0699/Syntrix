import { useState } from "react";
import OrchestrationList from "../components/admin/OrchestrationList";
import OrchestrationDetail from "../components/admin/OrchestrationDetail";
import OrchestrationBuilder from "../components/admin/OrchestrationBuilder";

export default function OrchestrationAdmin() {
  const [selectedId, setSelectedId] = useState(null);
  const [view, setView] = useState("list"); // "list" | "create"
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleSelect = (id) => {
    setSelectedId(id);
    setView("list");
  };

  const handleCreated = () => {
    setRefreshTrigger((prev) => prev + 1);
    setView("list");
  };

  return (
    <div
      className="orchestration-admin"
      style={{
        display: "flex",
        gap: "1.5rem",
        height: "calc(100vh - 100px)",
      }}
    >
      {/* Left panel */}
      <div
        style={{
          width: 400,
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
            onClick={() => setView("list")}
            style={{
              flex: 1,
              padding: "6px 12px",
              fontSize: "0.75rem",
              background: view === "list" ? "#3b82f6" : "#f3f4f6",
              color: view === "list" ? "#fff" : "#333",
              border: "1px solid #ccc",
              borderRadius: "4px",
              cursor: "pointer",
              fontWeight: view === "list" ? "bold" : "normal",
            }}
          >
            Orchestrations
          </button>
          <button
            onClick={() => setView("create")}
            style={{
              flex: 1,
              padding: "6px 12px",
              fontSize: "0.75rem",
              background: view === "create" ? "#22c55e" : "#f3f4f6",
              color: view === "create" ? "#fff" : "#333",
              border: "1px solid #ccc",
              borderRadius: "4px",
              cursor: "pointer",
              fontWeight: view === "create" ? "bold" : "normal",
            }}
          >
            + Create
          </button>
        </div>

        {view === "create" ? (
          <OrchestrationBuilder onCreated={handleCreated} />
        ) : (
          <OrchestrationList
            onSelect={handleSelect}
            selectedId={selectedId}
            refreshTrigger={refreshTrigger}
          />
        )}
      </div>

      {/* Right panel */}
      <div style={{ flex: 1, overflow: "auto", padding: "0 0.5rem" }}>
        <OrchestrationDetail orchestrationId={selectedId} refreshTrigger={refreshTrigger} />
      </div>
    </div>
  );
}