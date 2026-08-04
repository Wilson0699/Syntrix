import { useEffect, useState } from "react";
import { udm } from "../services/udm";

export default function VersionTimeline({ entity, id }) {
  const [versions, setVersions] = useState([]);

  useEffect(() => {
    if (!entity || !id) return;

    udm.getVersions(entity, id).then((data) => setVersions(Array.isArray(data) ? data : [])).catch(() => setVersions([]));
  }, [entity, id]);

  return (
    <div style={{ marginTop: "1rem" }}>
      <h3>Version History</h3>
      {versions.map((version) => (
        <div key={`${version.id}-${version.version}`} style={{ padding: "0.5rem 0", borderBottom: "1px solid #eee" }}>
          <strong>v{version.version}</strong> — {version.lifecycle_level || "unknown"}
        </div>
      ))}
    </div>
  );
}
