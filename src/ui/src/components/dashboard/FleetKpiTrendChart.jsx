import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const CHART_OPTIONS = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: { mode: "index", intersect: false },
  scales: {
    x: { ticks: { maxTicksLimit: 8, fontSize: 9 }, grid: { display: false } },
    y: { min: 0, max: 100, ticks: { fontSize: 9, callback: (v) => `${v}%` }, grid: { color: "#f0f0f0" } },
  },
  plugins: {
    legend: { position: "top", labels: { boxWidth: 10, padding: 8, fontSize: 10 } },
  },
};

export default function FleetKpiTrendChart({ series = [] }) {
  if (series.length === 0) {
    return <div style={emptyStyle}>No fleet trend data available</div>;
  }

  const labels = series.map((p) => {
    const d = new Date(p.ts);
    return `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;
  });

  return (
    <div style={panelStyle}>
      <h4 style={{ margin: "0 0 0.5rem 0" }}>Fleet KPI Trends (24h)</h4>
      <div style={{ height: 200 }}>
        <Line
          data={{
            labels,
            datasets: [
              {
                label: "Avg Health",
                data: series.map((p) => p.avg_health ?? null),
                borderColor: "#4ade80",
                backgroundColor: "rgba(74, 222, 128, 0.1)",
                fill: true,
                tension: 0.3,
                pointRadius: 1,
              },
              {
                label: "Avg Risk",
                data: series.map((p) => p.avg_risk ?? null),
                borderColor: "#ef4444",
                borderDash: [4, 3],
                fill: false,
                tension: 0.3,
                pointRadius: 1,
              },
            ],
          }}
          options={CHART_OPTIONS}
        />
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

const emptyStyle = {
  ...panelStyle,
  height: 200,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  color: "#999",
  fontSize: "0.85rem",
};