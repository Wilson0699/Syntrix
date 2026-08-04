export default function FailureProbBadge({ value = 0 }) {
  const pct = Math.max(0, Math.min(1, value));

  const color =
    pct > 0.5 ? "#ef4444" :
    pct > 0.3 ? "#f59e0b" :
    "#22c55e";

  const label =
    pct > 0.5 ? "High Risk" :
    pct > 0.3 ? "Medium" :
    "Low";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.2rem" }}>
      <div style={{ fontSize: "0.65rem", color: "#666" }}>Failure Probability</div>
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "0.4rem",
          padding: "3px 10px",
          borderRadius: "12px",
          background: color + "15",
          border: `1px solid ${color}`,
        }}
      >
        <span
          style={{
            display: "inline-block",
            width: 8,
            height: 8,
            borderRadius: "50%",
            background: color,
          }}
        />
        <span style={{ fontWeight: "bold", fontSize: "0.85rem", color }}>
          {(pct * 100).toFixed(0)}%
        </span>
        <span style={{ fontSize: "0.7rem", color }}>
          {label}
        </span>
      </div>
    </div>
  );
}