import { useState } from "react";
import AdminTwinList from "../components/admin/AdminTwinList";
import AdminTwinDetail from "../components/admin/AdminTwinDetail";

export default function AdminDashboard() {
  const [selectedAssetId, setSelectedAssetId] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleSelect = (id) => {
    setSelectedAssetId(id);
  };

  const handleRefresh = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <div
      className="admin-dashboard"
      style={{
        display: "flex",
        gap: "1.5rem",
        height: "calc(100vh - 100px)",
      }}
    >
      {/* Left panel — Twin List */}
      <div
        style={{
          width: 420,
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
        <AdminTwinList
          onSelect={handleSelect}
          selectedId={selectedAssetId}
          refreshTrigger={refreshTrigger}
        />
      </div>

      {/* Right panel — Twin Detail */}
      <div
        style={{
          flex: 1,
          overflow: "auto",
          padding: "0 0.5rem",
        }}
      >
        <AdminTwinDetail
          twinId={selectedAssetId}
          refreshTrigger={refreshTrigger}
        />
      </div>
    </div>
  );
}