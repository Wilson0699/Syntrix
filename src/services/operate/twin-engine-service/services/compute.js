const crypto = require("crypto");
const twin = require("../models/twin.model");
const lifecycle = require("../models/twinLifecycle.model");
const { Pool } = require("pg");
const pool = new Pool({ connectionString: process.env.POSTGRES_URL || "postgresql://postgres:postgres@localhost:5432/postgres" });

// Compute a health score from telemetry values (0 = bad, 1 = good)
function computeHealthScore(values) {
  const signalValues = Object.values(values).map((v) => v.value).filter((v) => v != null);
  if (signalValues.length === 0) return 1.0;

  // Normalize values using an assumed range (0-100) and invert error codes
  const scores = signalValues.map((v) => {
    const num = Number(v);
    if (num >= 90 && num <= 100) return 1.0;
    if (num >= 70 && num < 90) return 0.8;
    if (num >= 50 && num < 70) return 0.6;
    if (num >= 30 && num < 50) return 0.4;
    if (num >= 10 && num < 30) return 0.2;
    return 0.0;
  });

  return scores.reduce((a, b) => a + b, 0) / scores.length;
}

exports.updateTwinFromTelemetry = async (assetId) => {
  const query = `
    SELECT signal_id, value, status, ts
    FROM telemetry
    WHERE asset_id = $1
    ORDER BY ts DESC
  `;

  const res = await pool.query(query, [assetId]);

  const values = {};
  let latestTs = null;
  res.rows.forEach((r) => {
    if (!values[r.signal_id]) {
      values[r.signal_id] = { value: r.value, status: r.status };
    }
    if (!latestTs) latestTs = r.ts;
  });

  const kpis = {};

  // ── Lifecycle evaluation ─────────────────────────────────────────────
  // Get current lifecycle state from the latest twin_state row
  const currentState = await twin.getLatestState(assetId);
  const currentLifecycle = currentState?.lifecycle_state || "created";

  const healthScore = computeHealthScore(values);

  const evaluatedState = lifecycle.evaluateLifecycle(currentLifecycle, {
    lastTelemetryAt: latestTs,
    healthScore,
  });

  // Transition lifecycle if it changed
  if (evaluatedState !== currentLifecycle) {
    await lifecycle.insertLifecycleEvent({
      twinId: assetId,
      fromState: currentLifecycle,
      toState: evaluatedState,
      reason: lifecycle.LIFECYCLE_REASONS.TELEMETRY,
    });
  }

  const state = await twin.insertState({
    id: crypto.randomUUID(),
    asset_id: assetId,
    ts: new Date().toISOString(),
    values,
    kpis,
    status: evaluatedState === "offline" ? "offline" : "ok",
    metadata: {
      health_score: healthScore,
      lifecycle_state: evaluatedState,
      last_telemetry_at: latestTs,
    },
  });

  return state;
};
