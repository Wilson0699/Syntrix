import { useEffect, useState } from "react";
import { getLifecycleEvents } from "../services/twin";

const LIFECYCLE_COLORS = {
  created: "#6b7280",
  initialized: "#3b82f6",
  active: "#22c55e",
  degraded: "#f59e0b",
  offline: "#ef4444",
  archived: "#8b5cf6",
};

export default function LifecycleTimelineChart({ assetId, events: propEvents }) {
  const [events, setEvents] = useState(propEvents || []);

  useEffect(() => {
    if (propEvents) {
      setEvents(propEvents);
    } else if (assetId) {
      getLifecycleEvents(assetId).then(setEvents).catch(() => {});
    }
  }, [assetId, propEvents]);

  if (!events || events.length === 0) {
    return (
      <div style={emptyStyle}>
        <span>No lifecycle events yet</span>
      </div>
    );
  }

  return (
    <div className="lifecycle-timeline-chart" style={{ marginTop: "1rem" }}>
      <h4 style={{ margin: "0 0 0.5rem 0" }}>Lifecycle Timeline</h4>
      <div style={{ position: "relative", paddingLeft: "1.5rem" }}>
        {/* Vertical timeline line */}
        <div
          style={{
            position: "absolute",
            left: "0.5rem",
            top: 0,
            bottom: 0,
            width: 2,
            background: "#e5e7eb",
          }}
        />
        {events.slice(0, 20).map((e, i) => (
          <div
            key={e.id || i}
            style={{
              position: "relative",
              padding: "0.35rem 0 0.35rem 1rem",
              borderLeft: `3px solid ${LIFECYCLE_COLORS[e.to_state] || "#6b7280"}`,
              marginLeft: "-0.25rem",
              marginBottom: "0.25rem",
              fontSize: "0.8rem",
            }}
          >
            {/* Dot on timeline */}
            <div
              style={{
                position: "absolute",
                left: "-0.6rem",
                top: "0.55rem",
                width: 10,
                height: 10,
                borderRadius: "50%",
                background: LIFECYCLE_COLORS[e.to_state] || "#6b7280",
                border: "2px solid #fff",
              }}
            />
            <span style={{ color: "#999", fontSize: "0.7rem" }}>
              {new Date(e.created_at || e.ts).toLocaleString()}
            </span>
            <br />
            <span style={{ color: LIFECYCLE_COLORS[e.from_state] || "#6b7280" }}>
              {e.from_state}
            </span>
            {" → "}
            <span
              style={{
                color: LIFECYCLE_COLORS[e.to_state] || "#6b7280",
                fontWeight: "bold",
              }}
            >
              {e.to_state}
            </span>
            <span style={{ color: "#999", marginLeft: "0.5rem", fontSize: "0.7rem" }}>
              ({e.reason})
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

const emptyStyle = {
  height: 80,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  color: "#999",
  fontSize: "0.85rem",
  background: "#f9fafb",
  borderRadius: "6px",
  marginTop: "1rem",
};