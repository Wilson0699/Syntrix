export default function RiskHeat({ value = 0 }) {
  const pct = Math.max(0, Math.min(100, value));

  const color =
    pct > 70 ? "#ef4444" :
    pct > 40 ? "#f59e0b" :
    "#22c55e";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.2rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.65rem", color: "#666" }}>
        <span>Risk</span>
        <span style={{ fontWeight: "bold", color }}>{Math.round(pct)}/100</span>
      </div>
      <div
        style={{
          width: "100%",
          height: 8,
          background: "#e5e7eb",
          borderRadius: 4,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${pct}%`,
            height: "100%",
            background: color,
            borderRadius: 4,
            transition: "width 0.5s ease, background 0.3s ease",
          }}
        />
      </div>
    </div>
  );
}