import HealthGauge from "./HealthGauge";
import RiskHeat from "./RiskHeat";
import FailureProbBadge from "./FailureProbBadge";
import TrendIndicator from "./TrendIndicator";

export default function KpiPanel({ kpis = {} }) {
  const hasData = kpis.health_score != null || kpis.risk_score != null || kpis.failure_prob != null || kpis.trend;

  if (!hasData) {
    return null;
  }

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        gap: "0.75rem",
        padding: "0.75rem",
        border: "1px solid #e5e7eb",
        borderRadius: "8px",
        background: "#fff",
      }}
    >
      <div style={{ display: "flex", justifyContent: "center" }}>
        <HealthGauge value={kpis.health_score} size={100} />
      </div>
      <div style={{ display: "flex", alignItems: "center" }}>
        <div style={{ width: "100%" }}>
          <RiskHeat value={kpis.risk_score} />
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center" }}>
        <FailureProbBadge value={kpis.failure_prob} />
      </div>
      <div style={{ display: "flex", alignItems: "center" }}>
        <TrendIndicator trend={kpis.trend} size="large" />
      </div>
    </div>
  );
}