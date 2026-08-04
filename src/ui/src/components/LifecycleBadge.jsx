const LIFECYCLE_COLORS = {
  created: "#6b7280",
  initialized: "#3b82f6",
  active: "#22c55e",
  degraded: "#f59e0b",
  offline: "#ef4444",
  archived: "#8b5cf6",
};

const LIFECYCLE_LABELS = {
  created: "Created",
  initialized: "Initialized",
  active: "Active",
  degraded: "Degraded",
  offline: "Offline",
  archived: "Archived",
};

export default function LifecycleBadge({ state, size = "medium", showLabel = true }) {
  const color = LIFECYCLE_COLORS[state] || "#6b7280";
  const label = LIFECYCLE_LABELS[state] || state;

  const sizeStyles = {
    small: { padding: "1px 5px", fontSize: "0.6rem", borderRadius: "6px" },
    medium: { padding: "2px 10px", fontSize: "0.7rem", borderRadius: "8px" },
    large: { padding: "4px 14px", fontSize: "0.85rem", borderRadius: "10px" },
  };

  return (
    <span
      style={{
        display: "inline-block",
        fontWeight: "bold",
        color: "#fff",
        background: color,
        textTransform: "uppercase",
        letterSpacing: "0.5px",
        ...sizeStyles[size] || sizeStyles.medium,
      }}
    >
      {showLabel ? label : ""}
    </span>
  );
}

export { LIFECYCLE_COLORS, LIFECYCLE_LABELS };