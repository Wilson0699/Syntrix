import { useEffect, useState } from "react";

const RELATIONSHIPS_JSON = {
  facility: { contains: "asset" },
  asset: { contains: "asset", exposes: "signal", has: ["behavior", "state"] },
  process: { references: "asset" },
  layout: { contains: "asset" },
  signal: { mapsTo: "telemetry" },
};

const RELATIONSHIP_COLORS = {
  contains: "#22c55e",
  exposes: "#3b82f6",
  has: "#f59e0b",
  references: "#8b5cf6",
  mapsTo: "#ec4899",
};

export default function UdmRelationshipsEditor({ modelType }) {
  const [relationships, setRelationships] = useState([]);

  useEffect(() => {
    const rels = RELATIONSHIPS_JSON[modelType];
    if (!rels) {
      setRelationships([]);
      return;
    }
    const parsed = Object.entries(rels).map(([type, target]) => ({
      relationship: type,
      target: Array.isArray(target) ? target.join(", ") : target,
    }));
    setRelationships(parsed);
  }, [modelType]);

  if (relationships.length === 0) {
    return (
      <div>
        <h4 style={{ margin: "0 0 0.5rem 0" }}>Relationships</h4>
        <div style={{ color: "#999", fontSize: "0.8rem", padding: "0.5rem 0" }}>
          No relationships defined for this model type
        </div>
      </div>
    );
  }

  return (
    <div>
      <h4 style={{ margin: "0 0 0.5rem 0" }}>Relationships ({relationships.length})</h4>
      <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
        {relationships.map((rel, i) => (
          <div
            key={i}
            style={{
              padding: "0.5rem",
              border: "1px solid #f3f4f6",
              borderRadius: "6px",
              fontSize: "0.8rem",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
            }}
          >
            <span
              style={{
                display: "inline-block",
                padding: "2px 8px",
                borderRadius: "4px",
                fontSize: "0.65rem",
                fontWeight: "bold",
                color: "#fff",
                background: RELATIONSHIP_COLORS[rel.relationship] || "#6b7280",
                textTransform: "uppercase",
              }}
            >
              {rel.relationship}
            </span>
            <span>{modelType}</span>
            <span style={{ color: "#999" }}>──</span>
            <strong>{rel.target}</strong>
            <span style={{ color: "#999", fontSize: "0.7rem" }}>
              ({rel.relationship === "contains" ? "1:N" : rel.relationship === "references" ? "M:N" : "1:N"})
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}