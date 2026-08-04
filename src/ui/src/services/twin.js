const TWIN_URL = "http://localhost:7001";
const TELEMETRY_URL = "http://localhost:7003";

// ── Twin State ───────────────────────────────────────────────────────────

export async function getTwinState(assetId) {
  const res = await fetch(`${TWIN_URL}/twin/${assetId}`);
  return res.json();
}

export async function getTwinHistory(assetId) {
  const res = await fetch(`${TWIN_URL}/twin/${assetId}/history`);
  return res.json();
}

// ── Telemetry ────────────────────────────────────────────────────────────

export async function getTelemetry(assetId) {
  const res = await fetch(`${TELEMETRY_URL}/telemetry/asset/${assetId}`);
  return res.json();
}

export async function getEvents(assetId) {
  const res = await fetch(`${TELEMETRY_URL}/telemetry/event/${assetId}`);
  return res.json();
}

// ── KPI History (for charts) ─────────────────────────────────────────────

export async function getKpiHistory(assetId, limit = 100) {
  const res = await fetch(`${TWIN_URL}/twin/${assetId}/kpis?limit=${limit}`);
  return res.json();
}

// ── Lifecycle ────────────────────────────────────────────────────────────

export async function getLifecycle(assetId) {
  const res = await fetch(`${TWIN_URL}/twins/${assetId}/lifecycle`);
  return res.json();
}

export async function getLifecycleEvents(assetId) {
  const res = await fetch(`${TWIN_URL}/twins/${assetId}/lifecycle/events`);
  return res.json();
}

export async function transitionLifecycle(assetId, targetState, reason = "admin") {
  const res = await fetch(`${TWIN_URL}/twins/${assetId}/lifecycle/transition`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ target_state: targetState, reason }),
  });
  return res.json();
}

export async function listTwinsByState(state) {
  const params = state ? `?state=${state}` : "";
  const res = await fetch(`${TWIN_URL}/twins${params}`);
  return res.json();
}

// ── Alerts ───────────────────────────────────────────────────────────────

export async function getTwinAlerts(assetId) {
  const res = await fetch(`${TWIN_URL}/twins/${assetId}/alerts`);
  return res.json();
}

export async function getActiveAlerts(assetId) {
  const res = await fetch(`${TWIN_URL}/twins/${assetId}/alerts/active`);
  return res.json();
}

export async function getAllActiveAlerts() {
  const res = await fetch(`${TWIN_URL}/alerts/active`);
  return res.json();
}

export async function clearTwinAlerts(assetId, type) {
  const res = await fetch(`${TWIN_URL}/twins/${assetId}/alerts/clear`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: type || null }),
  });
  return res.json();
}

export async function clearAlertById(alertId) {
  const res = await fetch(`${TWIN_URL}/alerts/${alertId}/clear`, {
    method: "POST",
  });
  return res.json();
}

// ── Orchestrations ────────────────────────────────────────────────────────

export async function listOrchestrations() {
  const res = await fetch(`${TWIN_URL}/orchestrations`);
  return res.json();
}

export async function getOrchestration(id) {
  const res = await fetch(`${TWIN_URL}/orchestrations/${id}`);
  return res.json();
}

export async function createOrchestration(data) {
  const res = await fetch(`${TWIN_URL}/orchestrations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function updateOrchestration(id, data) {
  const res = await fetch(`${TWIN_URL}/orchestrations/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function deleteOrchestration(id) {
  const res = await fetch(`${TWIN_URL}/orchestrations/${id}`, {
    method: "DELETE",
  });
  return res.json();
}

export async function toggleOrchestration(id, enabled) {
  const res = await fetch(`${TWIN_URL}/orchestrations/${id}/toggle`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ enabled }),
  });
  return res.json();
}

export async function executeOrchestration(id, twinId) {
  const res = await fetch(`${TWIN_URL}/orchestrations/${id}/execute`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ twin_id: twinId }),
  });
  return res.json();
}

export async function getOrchestrationRuns(id) {
  const res = await fetch(`${TWIN_URL}/orchestrations/${id}/runs`);
  return res.json();
}

export async function getRecentOrchestrationRuns() {
  const res = await fetch(`${TWIN_URL}/orchestrations/runs/recent`);
  return res.json();
}
