import { useEffect, useState } from "react";
import { getTwinState, getKpiHistory } from "../../services/twin";
import KpiTrendChart from "../KpiTrendChart";
import TelemetryStreamChart from "../TelemetryStreamChart";
import LifecycleTimelineChart from "../LifecycleTimelineChart";
import AdminActions from "./AdminActions";
import AlertPanel from "./AlertPanel";
import AutomationRules from "./AutomationRules";

export default function AdminTwinDetail({ twinId, refreshTrigger }) {
  const [twin, setTwin] = useState(null);
  const [kpiData, setKpiData] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchDetail = () => {
    if (!twinId) return;
    setLoading(true);
    Promise.all([
      getTwinState(twinId).catch(() => null),
      getKpiHistory(twinId, 100).catch(() => []),
    ])
      .then(([state, kpis]) => {
        setTwin(state);
        setKpiData(kpis);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchDetail();
  }, [twinId, refreshTrigger]);

  if (!twinId) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: 400,
          color: "#999",
          fontSize: "1.1rem",
          border: "2px dashed #e5e7eb",
          borderRadius: "8px",
        }}
      >
        Select a twin from the list to view its admin panel
      </div>
    );
  }

  if (loading && !twin) {
    return <div style={{ padding: "2rem", color: "#999" }}>Loading twin data...</div>;
  }

  return (
    <div className="admin-twin-detail">
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "1rem",
        }}
      >
        <div>
          <h2 style={{ margin: 0 }}>{twinId}</h2>
          {twin && (
            <span style={{ color: "#666", fontSize: "0.85rem" }}>
              Status: {twin.status} | Last updated:{" "}
              {twin.ts ? new Date(twin.ts).toLocaleString() : "—"}
            </span>
          )}
        </div>
      </div>

      {/* Charts Row */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "1rem",
          marginBottom: "1rem",
        }}
      >
        <div style={panelStyle}>
          <KpiTrendChart data={kpiData} />
        </div>
        <div style={panelStyle}>
          <TelemetryStreamChart
            data={twin?.values ? Object.entries(twin.values).map(([k, v]) => ({ signal_id: k, value: v.value, ts: twin.ts })) : []}
          />
        </div>
      </div>

      {/* Panels Row */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "1rem",
          marginBottom: "1rem",
        }}
      >
        <div style={panelStyle}>
          <LifecycleTimelineChart assetId={twinId} />
        </div>
        <div style={panelStyle}>
          <AlertPanel twinId={twinId} refreshTrigger={refreshTrigger} />
        </div>
      </div>

      {/* Bottom Row */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "1rem",
        }}
      >
        <div style={panelStyle}>
          <AutomationRules twinId={twinId} refreshTrigger={refreshTrigger} />
        </div>
        <div style={panelStyle}>
          <AdminActions
            twinId={twinId}
            currentState={twin?.lifecycle_state || "created"}
            onActionComplete={fetchDetail}
          />
        </div>
      </div>
    </div>
  );
}

const panelStyle = {
  padding: "0.75rem",
  border: "1px solid #e5e7eb",
  borderRadius: "8px",
  background: "#fff",
};