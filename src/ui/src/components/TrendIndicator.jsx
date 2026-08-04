const TREND_MAP = {
  improving: { icon: "↑", color: "#22c55e", label: "Improving" },
  stable: { icon: "→", color: "#3b82f6", label: "Stable" },
  worsening: { icon: "↓", color: "#ef4444", label: "Worsening" },
};

export default function TrendIndicator({ trend = "stable", showLabel = true, size = "medium" }) {
  const t = TREND_MAP[trend] || TREND_MAP.stable;

  const sizes = {
    small: { iconSize: "0.85rem", labelSize: "0.65rem", gap: "0.15rem" },
    medium: { iconSize: "1.1rem", labelSize: "0.75rem", gap: "0.25rem" },
    large: { iconSize: "1.5rem", labelSize: "0.85rem", gap: "0.3rem" },
  };

  const s = sizes[size] || sizes.medium;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: s.gap,
      }}
    >
      <div style={{ fontSize: "0.65rem", color: "#666" }}>Trend</div>
      <div style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
        <span style={{ fontSize: s.iconSize, color: t.color, fontWeight: "bold", lineHeight: 1 }}>
          {t.icon}
        </span>
        {showLabel && (
          <span style={{ fontSize: s.labelSize, color: t.color, fontWeight: "bold" }}>
            {t.label}
          </span>
        )}
      </div>
    </div>
  );
}

export { TREND_MAP };