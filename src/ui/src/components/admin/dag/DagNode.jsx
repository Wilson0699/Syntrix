import { useState } from "react";
import LifecycleBadge from "../../LifecycleBadge";
import TrendIndicator from "../../TrendIndicator";

const NODE_SHAPES = {
  action: { borderRadius: "8px", minWidth: 140 },
  condition: { borderRadius: "0", transform: "rotate(45deg)", minWidth: 80 },
  trigger: { borderRadius: "0", clipPath: "polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)", minWidth: 100 },
  branch: { borderRadius: "0", clipPath: "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)", minWidth: 80 },
  anomaly: { borderRadius: "50%", minWidth: 60 },
};

const STATUS_COLORS = {
  pending: "#e5e7eb",
  running: "#3b82f6",
  completed: "#22c55e",
  failed: "#ef4444",
  skipped: "#9ca3af",
};

const ANOMALY_GLOW = {
  critical: "0 0 10px 3px rgba(239, 68, 68, 0.6)",
  compound: "0 0 10px 3px rgba(168, 85, 247, 0.6)",
  correlated: "0 0 10px 3px rgba(59, 130, 246, 0.6)",
  moderate: "0 0 6px 2px rgba(245, 158, 11, 0.5)",
};

export default function DagNode({
  step,
  index,
  type = "action",
  status = "pending",
  kpi = null,
  anomaly = null,
  selected = false,
  onSelect,
  onDelete,
  onDuplicate,
  onAddNext,
  position = { x: 0, y: 0 },
}) {
  const shape = NODE_SHAPES[type] || NODE_SHAPES.action;
  const statusColor = STATUS_COLORS[status] || "#e5e7eb";
  const anomalyGlow = anomaly ? ANOMALY_GLOW[anomaly.level] : null;

  const actionLabel = step?.action?.type || "action";
  const twinId = step?.twin_id || "";

  return (
    <div
      onClick={() => onSelect && onSelect(step)}
      style={{
        position: "absolute",
        left: position.x,
        top: position.y,
        ...shape,
        padding: type === "anomaly" ? "0.5rem" : "0.6rem 0.8rem",
        background: status === "running" ? "#eff6ff" : status === "completed" ? "#f0fdf4" : status === "failed" ? "#fef2f2" : "#fff",
        border: `2px solid ${selected ? "#3b82f6" : statusColor}`,
        boxShadow: anomalyGlow || (selected ? "0 0 0 2px rgba(59,130,246,0.3)" : "0 1px 3px rgba(0,0,0,0.1)"),
        cursor: "pointer",
        fontSize: "0.7rem",
        zIndex: status === "running" ? 10 : 1,
        transition: "all 0.2s ease",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "0.2rem",
        transform: type === "condition" ? "rotate(45deg)" : type === "branch" ? "rotate(45deg)" : "none",
        overflow: "hidden",
      }}
    >
      {/* Inner content (counter-rotate for diamond shapes) */}
      <div style={{
        transform: (type === "condition" || type === "branch") ? "rotate(-45deg)" : "none",
        textAlign: "center",
        whiteSpace: "nowrap",
      }}>
        {/* Status pulse for running */}
        {status === "running" && (
          <span style={{ display: "inline-block", width: 6, height: 6, borderRadius: "50%", background: "#3b82f6", marginRight: "0.3rem", animation: "pulse 1s infinite" }} />
        )}

        {/* Step number + action type */}
        <div style={{ fontWeight: "bold", fontSize: "0.65rem", color: "#333" }}>
          {type === "trigger" ? "⚡" : type === "anomaly" ? "⚠" : type === "branch" ? "🔀" : type === "condition" ? "?" : "▶"}
          {" "}
          {type === "trigger" ? step?.trigger_match || "trigger" : actionLabel}
        </div>

        {/* Twin ID */}
        {twinId && (
          <div style={{ fontSize: "0.6rem", color: "#666", marginTop: "0.1rem" }}>
            {twinId}
          </div>
        )}

        {/* KPI indicators */}
        {kpi && (
          <div style={{ display: "flex", gap: "0.2rem", marginTop: "0.15rem", alignItems: "center", justifyContent: "center" }}>
            {kpi.health_score != null && (
              <span style={{
                fontSize: "0.55rem",
                padding: "0 3px",
                borderRadius: "2px",
                background: kpi.health_score >= 80 ? "#22c55e" : kpi.health_score >= 50 ? "#f59e0b" : "#ef4444",
                color: "#fff",
                fontWeight: "bold",
              }}>
                {Math.round(kpi.health_score)}
              </span>
            )}
            {kpi.trend && <TrendIndicator trend={kpi.trend} size="small" showLabel={false} />}
          </div>
        )}

        {/* Anomaly badge */}
        {anomaly && (
          <div style={{
            fontSize: "0.5rem",
            padding: "1px 4px",
            borderRadius: "3px",
            background: anomaly.level === "critical" ? "#ef4444" : anomaly.level === "compound" ? "#a855f7" : "#f59e0b",
            color: "#fff",
            fontWeight: "bold",
            marginTop: "0.1rem",
          }}>
            {anomaly.level}
          </div>
        )}

        {/* Status label */}
        {status !== "pending" && (
          <div style={{ fontSize: "0.5rem", color: statusColor, fontWeight: "bold", marginTop: "0.1rem", textTransform: "uppercase" }}>
            {status}
          </div>
        )}
      </div>

      {/* Action buttons (visible on hover/select) */}
      {selected && (
        <div style={{
          position: "absolute",
          top: -20,
          right: 0,
          display: "flex",
          gap: "0.15rem",
          transform: (type === "condition" || type === "branch") ? "rotate(-45deg)" : "none",
        }}>
          {onAddNext && (
            <button onClick={(e) => { e.stopPropagation(); onAddNext(step.id); }} style={miniBtn("#22c55e")} title="Add next step">+</button>
          )}
          {onDuplicate && (
            <button onClick={(e) => { e.stopPropagation(); onDuplicate(step); }} style={miniBtn("#3b82f6")} title="Duplicate">⧉</button>
          )}
          {onDelete && (
            <button onClick={(e) => { e.stopPropagation(); onDelete(step.id); }} style={miniBtn("#ef4444")} title="Delete">✕</button>
          )}
        </div>
      )}
    </div>
  );
}

const miniBtn = (bg) => ({
  padding: "1px 4px",
  fontSize: "0.5rem",
  background: bg,
  color: "#fff",
  border: "none",
  borderRadius: "3px",
  cursor: "pointer",
  lineHeight: 1.2,
});