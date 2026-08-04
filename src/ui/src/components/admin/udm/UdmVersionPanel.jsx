import { useEffect, useState } from "react";
import { udm } from "../../../services/udm";

const LIFECYCLE_COLORS = {
  conceptual: "#6b7280",
  engineering: "#3b82f6",
  physical: "#f59e0b",
  operational: "#22c55e",
};

export default function UdmVersionPanel({ modelType, modelId }) {
  const [versions, setVersions] = useState([]);
  const [selectedVersion, setSelectedVersion] = useState(null);
  const [diff, setDiff] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchVersions = async () => {
    if (!modelType || !modelId) return;
    setLoading(true);
    try {
      const data = await udm.getVersions(modelType, modelId);
      setVersions(data || []);
    } catch (err) {
      setVersions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVersions();
  }, [modelType, modelId]);

  const handleDiff = async (v) => {
    setSelectedVersion(v);
    // Fetch the version data and the previous version for diff
    try {
      const current = await udm.getLatest(modelType, modelId);
      const prev = selectedVersion
        ? await udm.getLatest(modelType, modelId) // simplified - in production would fetch specific version
        : null;
      setDiff({
        current: Object.keys(current || {}).filter(
          (k) => !["id", "version", "lifecycle_level", "is_latest", "valid_from", "valid_to"].includes(k)
        ),
        previous: selectedVersion ? [] : [],
      });
    } catch (err) {
      setDiff(null);
    }
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
        <h4 style={{ margin: 0 }}>Versions ({versions.length})</h4>
        <button
          onClick={fetchVersions}
          style={{
            padding: "2px 8px",
            fontSize: "0.7rem",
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

      {loading && <div style={{ color: "#999", fontSize: "0.75rem" }}>Loading versions...</div>}

      {versions.length === 0 && !loading && (
        <div style={{ color: "#999", fontSize: "0.8rem", padding: "0.5rem 0" }}>
          No version history available
        </div>
      )}

      <div style={{ maxHeight: 200, overflowY: "auto" }}>
        {versions.map((v, i) => (
          <div
            key={v.version || i}
            onClick={() => handleDiff(v)}
            style={{
              padding: "0.35rem 0.5rem",
              marginBottom: "0.2rem",
              cursor: "pointer",
              fontSize: "0.78rem",
              borderRadius: "4px",
              background: selectedVersion?.version === v.version ? "#eff6ff" : "#f9fafb",
              border: "1px solid #f3f4f6",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <strong>v{v.version}</strong>
              <span
                style={{
                  marginLeft: "0.4rem",
                  padding: "1px 5px",
                  borderRadius: "4px",
                  fontSize: "0.6rem",
                  fontWeight: "bold",
                  color: "#fff",
                  background: LIFECYCLE_COLORS[v.lifecycle_level] || "#6b7280",
                }}
              >
                {v.lifecycle_level || "conceptual"}
              </span>
              {v.is_latest && (
                <span style={{ marginLeft: "0.3rem", color: "#22c55e", fontSize: "0.65rem" }}>
                  ● latest
                </span>
              )}
            </div>
            <span style={{ color: "#999", fontSize: "0.65rem" }}>
              {v.valid_from ? new Date(v.valid_from).toLocaleDateString() : "—"}
            </span>
          </div>
        ))}
      </div>

      {selectedVersion && diff && (
        <div style={{ marginTop: "0.75rem" }}>
          <h5 style={{ margin: "0 0 0.3rem 0", fontSize: "0.8rem" }}>
            Version {selectedVersion.version} Fields
          </h5>
          <div style={{ fontSize: "0.75rem", color: "#666" }}>
            {diff.current.map((field, i) => (
              <span key={i} style={{ display: "inline-block", padding: "1px 6px", margin: "1px", background: "#f0fdf4", borderRadius: "3px", color: "#166534" }}>
                {field}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}