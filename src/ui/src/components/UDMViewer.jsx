import { useEffect, useState } from "react";
import { udm } from "../services/udm";
import VersionTimeline from "./VersionTimeline";

export default function UDMViewer({ entity, id }) {
  const [latest, setLatest] = useState(null);

  useEffect(() => {
    if (!entity || !id) return;

    udm.getLatest(entity, id).then((data) => setLatest(data)).catch(() => setLatest(null));
  }, [entity, id]);

  if (!latest) return <div style={{ padding: "1rem" }}>Loading...</div>;

  return (
    <div style={{ padding: "1rem", flex: 1 }}>
      <h2>{entity.toUpperCase()}</h2>
      <pre style={{ background: "#f7f7f7", padding: "1rem", overflowX: "auto" }}>
        {JSON.stringify(latest, null, 2)}
      </pre>
      <VersionTimeline entity={entity} id={id} />
    </div>
  );
}
