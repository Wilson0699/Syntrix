import { useEffect, useState } from "react";
import { udm } from "../services/udm";

export default function UDMSidebar({ onSelect }) {
  const [facilities, setFacilities] = useState([]);

  useEffect(() => {
    udm.list("facility").then((data) => setFacilities(Array.isArray(data) ? data : [])).catch(() => setFacilities([]));
  }, []);

  return (
    <div className="sidebar" style={{ borderRight: "1px solid #ddd", padding: "1rem", minWidth: "260px" }}>
      <h3>UDM Explorer</h3>

      {facilities.map((facility) => (
        <div key={facility.id} style={{ marginBottom: "1rem" }}>
          <button
            onClick={() => onSelect("facility", facility.id)}
            style={{ display: "block", width: "100%", textAlign: "left", marginBottom: "0.5rem" }}
          >
            {facility.name || facility.id}
          </button>

          <div style={{ paddingLeft: "1rem" }}>
            <button onClick={() => onSelect("asset", facility.id)} style={{ display: "block", marginBottom: "0.25rem" }}>
              Assets
            </button>
            <button onClick={() => onSelect("process", facility.id)} style={{ display: "block", marginBottom: "0.25rem" }}>
              Processes
            </button>
            <button onClick={() => onSelect("layout", facility.id)} style={{ display: "block" }}>
              Layouts
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
