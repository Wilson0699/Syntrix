import { useEffect, useRef, useState } from "react";
import DagNode from "./DagNode";

const ACTION_LABELS = {
  notify: "Notify",
  set_state: "Set State",
  update_udm: "Update UDM",
  run_script: "Run Script",
  wait_for_kpi: "Wait for KPI",
};

const NODE_WIDTH = 140;
const NODE_HEIGHT = 70;
const HORIZONTAL_SPACING = 60;
const VERTICAL_SPACING = 60;
const START_X = 40;
const START_Y = 60;

export default function DagCanvas({
  steps = [],
  stepStatuses = {},
  selectedStep,
  onSelectStep,
  onAddNext,
  onDelete,
  onDuplicate,
  runHistory = null,
  playbackIndex = -1,
}) {
  const canvasRef = useRef(null);
  const [positions, setPositions] = useState({});

  // Compute positions: BFS layout
  useEffect(() => {
    if (steps.length === 0) return;

    const pos = {};
    const queue = [];
    const visited = new Set();
    const depthMap = {};

    // Find root steps (no incoming edges)
    const hasIncoming = {};
    steps.forEach((s) => {
      (s.next || []).forEach((nid) => { hasIncoming[nid] = true; });
    });

    const roots = steps.filter((s) => !hasIncoming[s.id]);
    const levelWidths = {};

    // BFS to assign levels
    roots.forEach((r) => {
      queue.push({ id: r.id, depth: 0 });
    });
    if (queue.length === 0 && steps.length > 0) {
      queue.push({ id: steps[0].id, depth: 0 });
    }

    while (queue.length > 0) {
      const { id, depth } = queue.shift();
      if (visited.has(id)) continue;
      visited.add(id);

      if (!levelWidths[depth]) levelWidths[depth] = 0;
      const x = START_X + levelWidths[depth] * (NODE_WIDTH + HORIZONTAL_SPACING);
      const y = START_Y + depth * (NODE_HEIGHT + VERTICAL_SPACING);
      pos[id] = { x, y };
      levelWidths[depth]++;

      const step = steps.find((s) => s.id === id);
      if (step && step.next) {
        step.next.forEach((nid) => {
          if (!visited.has(nid)) {
            queue.push({ id: nid, depth: depth + 1 });
          }
        });
      }
    }

    setPositions(pos);
  }, [steps]);

  // Compute step statuses from run history
  const getStepStatus = (stepId) => {
    if (runHistory && playbackIndex >= 0) {
      const stepResult = runHistory.step_results?.[playbackIndex];
      if (stepResult?.step_id === stepId) return stepResult.status;
    }
    return stepStatuses[stepId] || "pending";
  };

  const canvasWidth = Math.max(800, Object.keys(positions).length * 100);
  const canvasHeight = Math.max(400, (Object.keys(positions).length / 3 + 1) * 120);

  return (
    <div
      ref={canvasRef}
      style={{
        position: "relative",
        width: "100%",
        height: 400,
        overflow: "auto",
        border: "1px solid #e5e7eb",
        borderRadius: "8px",
        background: "#fafafa",
        backgroundImage: "radial-gradient(circle, #e5e7eb 1px, transparent 1px)",
        backgroundSize: "20px 20px",
      }}
    >
      {/* SVG for edges */}
      <svg width={canvasWidth} height={canvasHeight} style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none" }}>
        {steps.map((step) => {
          const from = positions[step.id];
          if (!from) return null;
          return (step.next || []).map((nextId) => {
            const to = positions[nextId];
            if (!to) return null;
            return (
              <g key={`${step.id}-${nextId}`}>
                <line
                  x1={from.x + NODE_WIDTH / 2}
                  y1={from.y + NODE_HEIGHT / 2}
                  x2={to.x + NODE_WIDTH / 2}
                  y2={to.y + NODE_HEIGHT / 2}
                  stroke="#d1d5db"
                  strokeWidth={2}
                  markerEnd="url(#arrowhead)"
                />
                <text
                  x={(from.x + to.x + NODE_WIDTH) / 2}
                  y={(from.y + to.y + NODE_HEIGHT) / 2 - 5}
                  textAnchor="middle"
                  fontSize={8}
                  fill="#999"
                >
                  →
                </text>
              </g>
            );
          });
        })}
        <defs>
          <marker id="arrowhead" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
            <polygon points="0 0, 8 3, 0 6" fill="#d1d5db" />
          </marker>
        </defs>
      </svg>

      {/* Nodes */}
      {steps.map((step, i) => {
        const pos = positions[step.id];
        if (!pos) return null;

        // Determine node type
        let type = "action";
        if (step.action?.type === "wait_for_kpi") type = "condition";
        else if (step.action?.type === "wait_for_event") type = "condition";
        else if (step.next && step.next.length > 1) type = "branch";

        const status = getStepStatus(step.id);

        return (
          <DagNode
            key={step.id}
            step={step}
            index={i}
            type={type}
            status={status}
            selected={selectedStep?.id === step.id}
            onSelect={onSelectStep}
            onDelete={onDelete}
            onDuplicate={onDuplicate}
            onAddNext={onAddNext}
            position={pos}
          />
        );
      })}

      {steps.length === 0 && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: "#999", fontSize: "0.85rem" }}>
          No steps defined. Use the builder to add steps.
        </div>
      )}
    </div>
  );
}