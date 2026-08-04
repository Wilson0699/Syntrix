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
    x: {
      ticks: { maxTicksLimit: 10, fontSize: 10 },
      grid: { display: false },
    },
    y: {
      min: 0,
      max: 100,
      ticks: { fontSize: 10, callback: (v) => `${v}%` },
      grid: { color: "#f0f0f0" },
    },
  },
  plugins: {
    legend: { position: "top", labels: { boxWidth: 12, padding: 10, fontSize: 11 } },
  },
};

export default function KpiTrendChart({ data = [] }) {
  if (data.length === 0) {
    return <div style={emptyStyle}>No KPI data available</div>;
  }

  const labels = data.map((p) => {
    const d = new Date(p.ts);
    return `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;
  });

  const chartData = {
    labels,
    datasets: [
      {
        label: "Health Score",
        data: data.map((p) => p.health_score ?? null),
        borderColor: "#4ade80",
        backgroundColor: "rgba(74, 222, 128, 0.1)",
        fill: true,
        tension: 0.3,
        pointRadius: 2,
        yAxisID: "y",
      },
      {
        label: "Risk Score",
        data: data.map((p) => p.risk_score ?? null),
        borderColor: "#ef4444",
        borderDash: [5, 3],
        fill: false,
        tension: 0.3,
        pointRadius: 2,
        yAxisID: "y",
      },
      {
        label: "Avg Value",
        data: data.map((p) => p.avg_value ?? null),
        borderColor: "#60a5fa",
        backgroundColor: "rgba(96, 165, 250, 0.1)",
        fill: true,
        tension: 0.3,
        pointRadius: 2,
        yAxisID: "y",
      },
    ],
  };

  return (
    <div style={{ height: 220 }}>
      <h4 style={{ margin: "0 0 0.5rem 0" }}>KPI Trends</h4>
      <Line data={chartData} options={CHART_OPTIONS} />
    </div>
  );
}

const emptyStyle = {
  height: 220,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  color: "#999",
  fontSize: "0.85rem",
  background: "#f9fafb",
  borderRadius: "6px",
};