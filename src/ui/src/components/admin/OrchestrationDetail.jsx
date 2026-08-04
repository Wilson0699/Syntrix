import { useEffect, useState, useCallback } from "react";
import { getOrchestration, getOrchestrationRuns, updateOrchestration } from "../../services/twin";
import DagCanvas from "./dag/DagCanvas";
import NodeInspector from "./dag/NodeInspector";

const STATUS_COLORS = {
  running: "#3b82f6",
  completed: "#22c55e",
  completed_with_errors: "#f59e0b",
  failed: "#ef4444",
};

const ACTION_LABELS = {
  notify: "Notify",
  set_state: "Set State",
  update_udm: "Update UDM",
  run_script: "Run Script",
  wait_for_kpi: "Wait for KPI",
};

export default function OrchestrationDetail({ orchestrationId, refreshTrigger }) {
  const [orch, setOrch] = useState(null);
  const [runs, setRuns] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [selectedStep, setSelectedStep] = useState(null);
  const [viewMode, setViewMode] = useState("dag"); // "dag" | "list" | "runs"
  const [playbackRun, setPlaybackRun] = useState(null);
  const [playbackIndex, setPlaybackIndex] = useState(-1);

  const fetchDetail = useCallback(() => {
    if (!orchestrationId) return;
    setLoading(true);
    Promise.all([
      getOrchestration(orchestrationId),
      getOrchestrationRuns(orchestrationId),
    ])
      .then(([o, r]) => {
        setOrch(o);
        setRuns(r || []);
        setEditForm({
          name: o.name,
          description: o.description || "",
          trigger_type: o.trigger_type,
          trigger_match: o.trigger_match || "",
          cooldown_seconds: o.cooldown_seconds,
          max_depth: o.max_depth,
        });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [orchestrationId]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail, refreshTrigger]);

  const handleSave = async () => {
    await updateOrchestration(orchestrationId, editForm);
    setEditing(false);
    fetchDetail();
  };

  const steps = orch ? (typeof orch.steps === "string" ? JSON.parse(orch.steps) : orch.steps || []) : [];

  const handleStepUpdate = async (stepId, updatedStep) => {
    const newSteps = steps.map((s) => (s.id === stepId ? updatedStep : s));
    await updateOrchestration(orchestrationId, { steps: newSteps });
    fetchDetail();
  };

  const handleStepDelete = async (stepId) => {
    const newSteps = steps.filter((s) => s.id !== stepId);
    await updateOrchestration(orchestrationId, { steps: newSteps });
    setSelectedStep(null);
    fetchDetail();
  };

  const handleStepDuplicate = async (step) => {
    const newStep = {
      ...step,
      id: `step-${Date.now()}`,
      next: [],
    };
    const newSteps = [...steps, newStep];
    await updateOrchestration(orchestrationId, { steps: newSteps });
    fetchDetail();
  };

  const handleAddNext = async (stepId) => {
    const newStep = {
      id: `step-${Date.now()}`,
      twin_id: "",
      action: { type: "notify", payload: { message: "New step" } },
      next: [],
    };
    const newSteps = steps.map((s) => {
      if (s.id === stepId) {
        return { ...s, next: [...(s.next || []), newStep.id] };
      }
      return s;
    });
    newSteps.push(newStep);
    await updateOrchestration(orchestrationId, { steps: newSteps });
    fetchDetail();
  };

  const handlePlayback = (run) => {
    setPlaybackRun(run);
    setPlaybackIndex(0);
    setViewMode("dag");
  };

  const stepStatuses = {};
  if (playbackRun && playbackIndex >= 0) {
    const results = typeof playbackRun.step_results === "string"
      ? JSON.parse(playbackRun.step_results)
      : playbackRun.step_results || [];
    results.forEach((r, i) => {
      if (i <= playbackIndex) {
        stepStatuses[r.step_id] = r.status;
      }
    });
  }

  if (!orchestrationId) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 400, color: "#999", fontSize: "1.1rem", border: "2px dashed #e5e7eb", borderRadius: "8px" }}>
        Select an orchestration to view details
      </div>
    );
  }

  return (
    <div className="orchestration-detail">
      {loading && <div style={{ padding: "1rem", color: "#999" }}>Loading...</div>}

      {orch && (
        <>
          {/* Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
            <div>
              {editing ? (
                <input value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} style={inputStyle} />
              ) : (
                <h2 style={{ margin: 0 }}>{orch.name}</h2>
              )}
              <span style={{ color: "#666", fontSize: "0.75rem" }}>
                {orch.trigger_type} / {orch.trigger_match || "—"} | Cooldown: {orch.cooldown_seconds}s | Max depth: {orch.max_depth}
              </span>
            </div>
            <div style={{ display: "flex", gap: "0.3rem" }}>
              <button onClick={() => setEditing(!editing)} style={btnStyle(editing ? "#22c55e" : "#3b82f6")}>
                {editing ? "Save" : "Edit"}
              </button>
            </div>
          </div>

          {editing && (
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "0.75rem", padding: "0.75rem", border: "1px solid #e5e7eb", borderRadius: "6px" }}>
              <div style={{ flex: 1, minWidth: 150 }}>
                <label style={{ fontSize: "0.65rem", color: "#666" }}>Description</label>
                <input value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} style={inputStyle} />
              </div>
              <div style={{ flex: 1, minWidth: 120 }}>
                <label style={{ fontSize: "0.65rem", color: "#666" }}>Trigger Type</label>
                <select value={editForm.trigger_type} onChange={(e) => setEditForm({ ...editForm, trigger_type: e.target.value })} style={inputStyle}>
                  <option value="manual">Manual</option>
                  <option value="alert">Alert</option>
                  <option value="schedule">Schedule</option>
                </select>
              </div>
              <div style={{ flex: 1, minWidth: 120 }}>
                <label style={{ fontSize: "0.65rem", color: "#666" }}>Trigger Match</label>
                <input value={editForm.trigger_match} onChange={(e) => setEditForm({ ...editForm, trigger_match: e.target.value })} style={inputStyle} />
              </div>
              <div style={{ width: 80 }}>
                <label style={{ fontSize: "0.65rem", color: "#666" }}>Cooldown (s)</label>
                <input type="number" value={editForm.cooldown_seconds} onChange={(e) => setEditForm({ ...editForm, cooldown_seconds: parseInt(e.target.value) || 30 })} style={inputStyle} />
              </div>
              <div style={{ width: 80 }}>
                <label style={{ fontSize: "0.65rem", color: "#666" }}>Max Depth</label>
                <input type="number" value={editForm.max_depth} onChange={(e) => setEditForm({ ...editForm, max_depth: parseInt(e.target.value) || 20 })} style={inputStyle} />
              </div>
              <button onClick={handleSave} style={{ ...btnStyle("#22c55e"), alignSelf: "flex-end" }}>Save Changes</button>
            </div>
          )}

          {/* View mode tabs */}
          <div style={{ display: "flex", gap: "0.25rem", marginBottom: "0.75rem" }}>
            {["dag", "list", "runs"].map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                style={{
                  padding: "4px 12px",
                  fontSize: "0.7rem",
                  background: viewMode === mode ? "#3b82f6" : "#f3f4f6",
                  color: viewMode === mode ? "#fff" : "#333",
                  border: "1px solid #ccc",
                  borderRadius: "4px",
                  cursor: "pointer",
                  textTransform: "capitalize",
                }}
              >
                {mode === "dag" ? "DAG View" : mode === "list" ? "List View" : "Run History"}
              </button>
            ))}
          </div>

          {/* DAG View */}
          {viewMode === "dag" && (
            <div style={{ display: "flex", gap: "1rem" }}>
              <div style={{ flex: 1 }}>
                <DagCanvas
                  steps={steps}
                  stepStatuses={stepStatuses}
                  selectedStep={selectedStep}
                  onSelectStep={setSelectedStep}
                  onAddNext={handleAddNext}
                  onDelete={handleStepDelete}
                  onDuplicate={handleStepDuplicate}
                  runHistory={playbackRun}
                  playbackIndex={playbackIndex}
                />
              </div>
              <div style={{ width: 260, flexShrink: 0 }}>
                <NodeInspector
                  step={selectedStep}
                  onUpdate={handleStepUpdate}
                  onDelete={handleStepDelete}
                  onClose={() => setSelectedStep(null)}
                />
              </div>
            </div>
          )}

          {/* List View */}
          {viewMode === "list" && (
            <div style={{ marginBottom: "1rem" }}>
              <h4 style={{ margin: "0 0 0.5rem 0" }}>Steps ({steps.length})</h4>
              {steps.length === 0 && <div style={{ color: "#999", fontSize: "0.8rem" }}>No steps defined</div>}
              <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
                {steps.map((step, i) => (
                  <div key={step.id || i} style={{ padding: "0.5rem", border: "1px solid #f3f4f6", borderRadius: "6px", fontSize: "0.78rem", background: "#f9fafb" }}>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <div>
                        <strong>Step {i + 1}</strong>
                        {step.twin_id && <span style={{ color: "#666", marginLeft: "0.3rem" }}>→ {step.twin_id}</span>}
                      </div>
                      <span style={{ color: "#3b82f6", fontWeight: "bold", fontSize: "0.7rem" }}>
                        {ACTION_LABELS[step.action?.type] || step.action?.type}
                      </span>
                    </div>
                    {step.action?.payload && (
                      <div style={{ color: "#666", fontSize: "0.7rem", marginTop: "0.15rem" }}>
                        {JSON.stringify(step.action.payload)}
                      </div>
                    )}
                    {step.next?.length > 0 && (
                      <div style={{ color: "#999", fontSize: "0.65rem", marginTop: "0.15rem" }}>
                        Next: {step.next.join(", ")}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Run History */}
          {viewMode === "runs" && (
            <div>
              <h4 style={{ margin: "0 0 0.5rem 0" }}>Recent Runs ({runs.length})</h4>
              {runs.length === 0 && <div style={{ color: "#999", fontSize: "0.8rem" }}>No runs yet</div>}
              <div style={{ maxHeight: 400, overflowY: "auto" }}>
                {runs.map((run) => {
                  const stepResults = typeof run.step_results === "string" ? JSON.parse(run.step_results) : run.step_results || [];
                  return (
                    <div
                      key={run.id}
                      onClick={() => handlePlayback(run)}
                      style={{
                        padding: "0.4rem 0.5rem",
                        marginBottom: "0.25rem",
                        border: `1px solid ${playbackRun?.id === run.id ? "#3b82f6" : "#f3f4f6"}`,
                        borderRadius: "4px",
                        fontSize: "0.75rem",
                        cursor: "pointer",
                        background: playbackRun?.id === run.id ? "#eff6ff" : "#fff",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <div>
                          <span style={{ color: STATUS_COLORS[run.status] || "#6b7280", fontWeight: "bold" }}>{run.status}</span>
                          <span style={{ color: "#999", marginLeft: "0.5rem", fontSize: "0.65rem" }}>
                            {new Date(run.started_at).toLocaleString()}
                          </span>
                        </div>
                        <span style={{ color: "#999", fontSize: "0.65rem" }}>
                          {stepResults.length} step{stepResults.length !== 1 ? "s" : ""}
                          {stepResults.filter((r) => r.status === "failed").length > 0 && (
                            <span style={{ color: "#ef4444", marginLeft: "0.3rem" }}>
                              ({stepResults.filter((r) => r.status === "failed").length} failed)
                            </span>
                          )}
                        </span>
                      </div>
                      {run.error_message && (
                        <div style={{ color: "#ef4444", fontSize: "0.7rem", marginTop: "0.15rem" }}>{run.error_message}</div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Playback controls */}
              {playbackRun && (
                <div style={{ marginTop: "0.75rem", padding: "0.5rem", border: "1px solid #e5e7eb", borderRadius: "6px", background: "#f9fafb" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.3rem" }}>
                    <strong style={{ fontSize: "0.75rem" }}>Playback: {playbackRun.status}</strong>
                    <span style={{ fontSize: "0.65rem", color: "#666" }}>
                      Step {playbackIndex + 1} of {(typeof playbackRun.step_results === "string" ? JSON.parse(playbackRun.step_results) : playbackRun.step_results || []).length}
                    </span>
                  </div>
                  <div style={{ display: "flex", gap: "0.3rem" }}>
                    <button
                      onClick={() => setPlaybackIndex(Math.max(0, playbackIndex - 1))}
                      disabled={playbackIndex <= 0}
                      style={playBtnStyle}
                    >
                      ◀ Prev
                    </button>
                    <button
                      onClick={() => {
                        const results = typeof playbackRun.step_results === "string" ? JSON.parse(playbackRun.step_results) : playbackRun.step_results || [];
                        setPlaybackIndex(Math.min(results.length - 1, playbackIndex + 1));
                      }}
                      disabled={playbackIndex >= ((typeof playbackRun.step_results === "string" ? JSON.parse(playbackRun.step_results) : playbackRun.step_results || []).length - 1)}
                      style={playBtnStyle}
                    >
                      Next ▶
                    </button>
                    <button onClick={() => { setPlaybackRun(null); setPlaybackIndex(-1); }} style={{ ...playBtnStyle, background: "#ef4444" }}>
                      Stop
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

const inputStyle = {
  padding: "5px 8px", fontSize: "0.75rem", border: "1px solid #d1d5db", borderRadius: "4px", width: "100%", boxSizing: "border-box",
};

const btnStyle = (bg) => ({
  padding: "5px 12px", fontSize: "0.75rem", background: bg, color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer",
});

const playBtnStyle = {
  padding: "4px 10px", fontSize: "0.65rem", background: "#6366f1", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer",
};
