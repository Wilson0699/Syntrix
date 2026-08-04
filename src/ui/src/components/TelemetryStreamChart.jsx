import { Line } from "react-chartjs-2";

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
      beginAtZero: true,
      ticks: { fontSize: 10 },
      grid: { color: "#f0f0f0" },
    },
  },
  plugins: {
    legend: { position: "top", labels: { boxWidth: 12, padding: 10, fontSize: 11 } },
  },
};

const SIGNAL_COLORS = ["#f87171", "#60a5fa", "#34d399", "#fbbf24", "#a78bfa", "#fb923c"];

export default function TelemetryStreamChart({ data = [], signalId = null }) {
  // Group data by signal_id
  const signals = {};
  data.forEach((p) => {
    const sig = p.signal_id || signalId || "default";
    if (!signals[sig]) signals[sig] = [];
    signals[sig].push({ ts: p.ts, value: Number(p.value) });
  });

  const signalKeys = Object.keys(signals);
  if (signalKeys.length === 0) {
    return <div style={emptyStyle}>No telemetry data available</div>;
  }

  // Use first signal's timestamps as labels
  const firstKey = signalKeys[0];
  const labels = signals[firstKey].map((p) => {
    const d = new Date(p.ts);
    return `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}:${String(d.getSeconds()).padStart(2, "0")}`;
  });

  const datasets = signalKeys.slice(0, 6).map((key, i) => ({
    label: key,
    data: signals[key].map((p) => p.value),
    borderColor: SIGNAL_COLORS[i % SIGNAL_COLORS.length],
    backgroundColor: SIGNAL_COLORS[i % SIGNAL_COLORS.length] + "20",
    fill: false,
    tension: 0.2,
    pointRadius: 1,
  }));

  return (
    <div style={{ height: 220 }}>
      <h4 style={{ margin: "0 0 0.5rem 0" }}>Telemetry Stream</h4>
      <Line data={{ labels, datasets }} options={CHART_OPTIONS} />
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