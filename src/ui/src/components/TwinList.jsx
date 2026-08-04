import { useEffect, useState } from "react";
import { udm } from "../services/udm";
import { listTwinsByState } from "../services/twin";
import LifecycleBadge from "./LifecycleBadge";

const LIFECYCLE_COLORS = {
  created: "#6b7280",
  initialized: "#3b82f6",
  active: "#22c55e",
  degraded: "#f59e0b",
  offline: "#ef4444",
  archived: "#8b5cf6",
};

export default function TwinList({ onSelect }) {
  const [assets, setAssets] = useState([]);
  const [lifecycles, setLifecycles] = useState({});
  const [stateFilter, setStateFilter] = useState("");

  useEffect(() => {
    udm.list("asset").then(setAssets);
  }, []);

  useEffect(() => {
    // Fetch lifecycle state for each asset
    assets.forEach(async (a) => {
      try {
        const res = await listTwinsByState();
        const twin = res.find((t) => t.asset_id === a.id);
        if (twin) {
          setLifecycles((prev) => ({
            ...prev,
            [a.id]: twin.lifecycle_state || "created",
          }));
        }
      } catch {
        // Twin may not exist yet
      }
    });
  }, [assets]);

  const filteredAssets = stateFilter
    ? assets.filter((a) => (lifecycles[a.id] || "created") === stateFilter)
    : assets;

  return (
    <div className="twin-list" style={{ marginBottom: "1rem" }}>
      <h3>Twins</h3>

      {/* State filter */}
      <div style={{ marginBottom: "0.5rem", display: "flex", gap: "0.25rem", flexWrap: "wrap" }}>
        {["", "active", "degraded", "offline", "archived", "created", "initialized"].map((s) => (
          <button
            key={s}
            onClick={() => setStateFilter(s)}
            style={{
              padding: "2px 8px",
              fontSize: "0.75rem",
              background: stateFilter === s ? (s ? LIFECYCLE_COLORS[s] : "#333") : "#e5e7eb",
              color: stateFilter === s ? "#fff" : "#333",
              border: "1px solid #ccc",
              borderRadius: "4px",
              cursor: "pointer",
            }}
          >
            {s || "all"}
          </button>
        ))}
      </div>

      {filteredAssets.map((a) => {
        const lc = lifecycles[a.id] || "created";
        return (
          <button
            key={a.id}
            onClick={() => onSelect(a.id)}
            style={{
              display: "block",
              width: "100%",
              textAlign: "left",
              padding: "0.5rem",
              marginBottom: "0.25rem",
              border: "1px solid #ddd",
              borderRadius: "4px",
              background: "#fff",
              cursor: "pointer",
            }}
          >
            <span
              style={{
                display: "inline-block",
                width: 10,
                height: 10,
                borderRadius: "50%",
                background: LIFECYCLE_COLORS[lc] || "#6b7280",
                marginRight: "0.5rem",
              }}
            />
            {a.name}
            <span style={{ float: "right" }}>
              <LifecycleBadge state={lc} size="small" />
            </span>
          </button>
        );
      })}
    </div>
  );
}
