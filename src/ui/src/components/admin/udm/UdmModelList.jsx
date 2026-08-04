import { useEffect, useState } from "react";
import { udm } from "../../../services/udm";

const ENTITY_TYPES = ["facility", "asset", "process", "layout", "signal", "behavior", "state"];
const ENTITY_COLORS = {
  facility: "#3b82f6",
  asset: "#22c55e",
  process: "#f59e0b",
  layout: "#8b5cf6",
  signal: "#ef4444",
  behavior: "#ec4899",
  state: "#6366f1",
};

export default function UdmModelList({ onSelect, selectedName }) {
  const [models, setModels] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchAllModels = async () => {
    setLoading(true);
    const results = [];
    for (const type of ENTITY_TYPES) {
      try {
        const items = await udm.list(type);
        results.push(
          ...items.map((item) => ({
            id: item.id,
            name: item.name || item.id,
            type,
            version: item.version || 1,
            lifecycle_level: item.lifecycle_level || "conceptual",
            fields: Object.keys(item).filter((k) => !["id", "version", "lifecycle_level", "is_latest", "valid_from", "valid_to"].includes(k)),
            relationships: [],
            updated_at: item.ts || item.updated_at || item.valid_from,
          }))
        );
      } catch (err) {
        // entity may not exist yet
      }
    }
    setModels(results);
    setLoading(false);
  };

  useEffect(() => {
    fetchAllModels();
  }, []);

  const filtered = search
    ? models.filter(
        (m) =>
          m.name.toLowerCase().includes(search.toLowerCase()) ||
          m.type.toLowerCase().includes(search.toLowerCase())
      )
    : models;

  const byType = {};
  filtered.forEach((m) => {
    if (!byType[m.type]) byType[m.type] = [];
    byType[m.type].push(m);
  });

  return (
    <div className="udm-model-list">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "0.75rem",
        }}
      >
        <h3 style={{ margin: 0 }}>UDM Models ({models.length})</h3>
        <button
          onClick={fetchAllModels}
          style={{
            padding: "4px 10px",
            fontSize: "0.75rem",
            background: "#3b82f6",
            color: "#fff",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          Refresh
        </button>
      </div>

      <input
        type="text"
        placeholder="Search models..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{
          width: "100%",
          padding: "6px 8px",
          fontSize: "0.8rem",
          border: "1px solid #d1d5db",
          borderRadius: "4px",
          marginBottom: "0.75rem",
          boxSizing: "border-box",
        }}
      />

      {loading && <div style={{ color: "#999", fontSize: "0.85rem" }}>Loading models...</div>}

      <div style={{ maxHeight: "calc(100vh - 300px)", overflowY: "auto" }}>
        {ENTITY_TYPES.map((type) => {
          const items = byType[type] || [];
          if (items.length === 0 && !search) return null;
          if (items.length === 0) return null;

          return (
            <div key={type} style={{ marginBottom: "0.75rem" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.4rem",
                  marginBottom: "0.3rem",
                  padding: "0.2rem 0",
                }}
              >
                <span
                  style={{
                    display: "inline-block",
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: ENTITY_COLORS[type] || "#6b7280",
                  }}
                />
                <span style={{ fontWeight: "bold", fontSize: "0.8rem", textTransform: "capitalize" }}>
                  {type}
                </span>
                <span style={{ color: "#999", fontSize: "0.7rem" }}>({items.length})</span>
              </div>

              {items.map((m) => (
                <div
                  key={m.id}
                  onClick={() => onSelect(m.type, m.id, m.name)}
                  style={{
                    padding: "0.35rem 0.5rem 0.35rem 1.2rem",
                    marginBottom: "0.15rem",
                    cursor: "pointer",
                    fontSize: "0.8rem",
                    borderRadius: "4px",
                    background: selectedName === `${m.type}:${m.id}` ? "#eff6ff" : "transparent",
                    borderLeft: `3px solid ${ENTITY_COLORS[m.type] || "#6b7280"}`,
                  }}
                >
                  <strong>{m.name}</strong>
                  <span style={{ color: "#999", fontSize: "0.7rem", marginLeft: "0.4rem" }}>
                    v{m.version}
                  </span>
                  <span
                    style={{
                      float: "right",
                      fontSize: "0.65rem",
                      color: "#666",
                    }}
                  >
                    {m.fields.length} fields
                  </span>
                </div>
              ))}
            </div>
          );
        })}

        {filtered.length === 0 && !loading && (
          <div style={{ color: "#999", fontSize: "0.85rem", padding: "1rem", textAlign: "center" }}>
            {search ? "No models match your search" : "No UDM models found"}
          </div>
        )}
      </div>
    </div>
  );
}