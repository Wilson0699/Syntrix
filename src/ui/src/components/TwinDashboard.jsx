import { useState, useEffect, useCallback } from "react";
import TwinList from "../components/TwinList";
import TwinDetail from "../components/TwinDetail";
import TwinTelemetry from "../components/TwinTelemetry";
import KpiTrendChart from "../components/KpiTrendChart";
import TelemetryStreamChart from "../components/TelemetryStreamChart";
import LifecycleTimelineChart from "../components/LifecycleTimelineChart";
import { getKpiHistory, getTelemetry, getLifecycleEvents } from "../services/twin";

export default function TwinDashboard() {
  const [selectedAssetId, setSelectedAssetId] = useState(null);
  const [kpiData, setKpiData] = useState([]);
  const [telemetryData, setTelemetryData] = useState([]);
  const [lifecycleEvents, setLifecycleEvents] = useState([]);

  // Load chart data when asset is selected
  useEffect(() => {
    if (!selectedAssetId) return;

    getKpiHistory(selectedAssetId, 100).then(setKpiData).catch(() => {});
    getTelemetry(selectedAssetId).then(setTelemetryData).catch(() => {});
    getLifecycleEvents(selectedAssetId).then(setLifecycleEvents).catch(() => {});
  }, [selectedAssetId]);

  // WebSocket live updates
  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const host = window.location.hostname || "localhost";
    const ws = new WebSocket(`${protocol}//${host}:7001`);

    ws.onmessage = (msg) => {
      try {
        const { topic, payload } = JSON.parse(msg.data);

        if (topic === "twin.kpi.updated" && payload.twin_id === selectedAssetId) {
          setKpiData((prev) => {
            const next = [...prev, { ts: new Date().toISOString(), ...payload.kpis }];
            return next.slice(-100); // keep last 100
          });
        }

        if (topic === "twin.lifecycle.changed" && payload.twin_id === selectedAssetId) {
          setLifecycleEvents((prev) => {
            const next = [
              ...prev,
              {
                id: `live-${Date.now()}`,
                created_at: new Date().toISOString(),
                from_state: payload.from_state,
                to_state: payload.to_state,
                reason: "live",
              },
            ];
            return next.slice(-50);
          });
        }
      } catch (err) {
        // ignore parse errors
      }
    };

    ws.onerror = () => {
      // WebSocket not available (e.g. server not running)
    };

    return () => ws.close();
  }, [selectedAssetId]);

  return (
    <div className="twin-dashboard">
      <div style={{ display: "flex", gap: "1rem" }}>
        <div style={{ width: 280, flexShrink: 0 }}>
          <TwinList onSelect={setSelectedAssetId} />
        </div>
        <div style={{ flex: 1 }}>
          {selectedAssetId ? (
            <>
              {/* Chart row */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "1rem",
                  marginBottom: "1rem",
                }}
              >
                <div
                  style={{
                    padding: "0.75rem",
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                    background: "#fff",
                  }}
                >
                  <KpiTrendChart data={kpiData} />
                </div>
                <div
                  style={{
                    padding: "0.75rem",
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                    background: "#fff",
                  }}
                >
                  <TelemetryStreamChart data={telemetryData} />
                </div>
              </div>

              {/* Detail + Timeline row */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "1rem",
                }}
              >
                <div>
                  <TwinDetail assetId={selectedAssetId} />
                </div>
                <div>
                  <div
                    style={{
                      padding: "0.75rem",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                      background: "#fff",
                      marginBottom: "1rem",
                    }}
                  >
                    <LifecycleTimelineChart events={lifecycleEvents} />
                  </div>
                  <TwinTelemetry assetId={selectedAssetId} />
                </div>
              </div>
            </>
          ) : (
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
              Select a twin from the list to view its dashboard
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
