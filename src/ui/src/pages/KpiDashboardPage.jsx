import { useEffect, useState } from "react";
import GlobalKpiSummary from "../components/dashboard/GlobalKpiSummary";
import FleetHealthHeatmap from "../components/dashboard/FleetHealthHeatmap";
import TopRiskTwins from "../components/dashboard/TopRiskTwins";
import FleetKpiTrendChart from "../components/dashboard/FleetKpiTrendChart";
import ActiveKpiAlerts from "../components/dashboard/ActiveKpiAlerts";
import { getAllActiveAlerts } from "../services/twin";

const API_URL = "http://localhost:7001";

export default function KpiDashboardPage() {
  const [twins, setTwins] = useState([]);
  const [aggregates, setAggregates] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [trend, setTrend] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/dashboard/kpi`);
      const data = await res.json();
      setTwins(data.twins || []);
      setAggregates(data.aggregates || {});
      setAlerts(data.alerts || []);
      setTrend(data.trend || []);
    } catch (err) {
      console.error("Failed to load KPI dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="kpi-dashboard" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2 style={{ margin: 0 }}>Fleet KPI Dashboard</h2>
        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
          <span style={{ fontSize: "0.75rem", color: "#666" }}>
            {aggregates?.total_twins != null ? `${aggregates.total_twins} twins` : ""}
          </span>
          <button onClick={fetchData} style={btnStyle}>
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>
      </div>

      {aggregates && <GlobalKpiSummary aggregates={aggregates} />}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
        <FleetHealthHeatmap twins={twins} />
        <TopRiskTwins twins={twins} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
        <FleetKpiTrendChart series={trend} />
        <ActiveKpiAlerts alerts={alerts} />
      </div>
    </div>
  );
}

const btnStyle = {
  padding: "6px 14px",
  fontSize: "0.75rem",
  background: "#3b82f6",
  color: "#fff",
  border: "none",
  borderRadius: "4px",
  cursor: "pointer",
};