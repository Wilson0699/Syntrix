import { useState } from "react";
import UDMSidebar from "../components/UDMSidebar";
import UDMViewer from "../components/UDMViewer";

export default function UDMExplorer() {
  const [selected, setSelected] = useState(null);

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <UDMSidebar onSelect={(entity, id) => setSelected({ entity, id })} />
      {selected ? <UDMViewer entity={selected.entity} id={selected.id} /> : <div style={{ padding: "1rem" }}>Select an entity to inspect its latest version and history.</div>}
    </div>
  );
}
