export default function GlobalKpiSummary({ aggregates = {} }) {
  const cards = [
    {
      label: "Avg Health",
      value: aggregates.avg_health != null ? `${Math.round(aggregates.avg_health)}` : "—",
      color: aggregates.avg_health >= 80 ? "#22c55e" : aggregates.avg_health >= 50 ? "#f59e0b" : "#ef4444",
      suffix: "/100",
    },
    {
      label: "High Risk",
      value: aggregates.high_risk_count ?? 0,
      color: aggregates.high_risk_count > 0 ? "#ef4444" : "#22c55e",
      suffix: "twins",
    },
    {
      label: "Failure > 30%",
      value: aggregates.high_failure_count ?? 0,
      color: aggregates.high_failure_count > 0 ? "#f59e0b" : "#22c55e",
      suffix: "twins",
    },
    {
      label: "Worsening",
      value: aggregates.worsening_count ?? 0,
      color: aggregates.worsening_count > 0 ? "#ef4444" : "#22c55e",
      suffix: "twins",
    },
  ];

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        gap: "1rem",
      }}
    >
      {cards.map((card, i) => (
        <div
          key={i}
          style={{
            padding: "1rem",
            border: "1px solid #e5e7eb",
            borderRadius: "8px",
            background: "#fff",
          }}
        >
          <div style={{ fontSize: "0.75rem", color: "#666", marginBottom: "0.3rem" }}>
            {card.label}
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: "0.3rem" }}>
            <span style={{ fontSize: "1.8rem", fontWeight: "bold", color: card.color, lineHeight: 1 }}>
              {card.value}
            </span>
            <span style={{ fontSize: "0.7rem", color: "#999" }}>{card.suffix}</span>
          </div>
        </div>
      ))}
    </div>
  );
}