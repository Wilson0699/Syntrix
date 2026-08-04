/**
 * Twin Compute v2 — The brain of the Twin Engine
 *
 * Pipeline for each twin:
 *   1. Read telemetry + events
 *   2. Update twin state (metrics, aggregates, KPIs)
 *   3. Evaluate lifecycle transitions
 *   4. Emit events (lifecycle.changed, kpi.updated, compute.done)
 *
 * Triggers:
 *   - On ingestion (after new telemetry batch)
 *   - Cron / scheduler (every 60s for active twins)
 *   - On demand (admin/API trigger)
 */

const crypto = require("crypto");
const twinModel = require("../models/twin.model");
const lifecycleModel = require("../models/twinLifecycle.model");
const alertModel = require("../models/twinAlert.model");
const telemetryRepo = require("./telemetry");
const rollingWindow = require("./rollingWindow");
const { computeKpis } = require("../domain/kpiEngine");
const { evaluateLifecycle } = require("../domain/lifecycleEvaluator");
const { evaluateAlerts } = require("../domain/alertEngine");
const { EventBus } = require("../infra/eventBus");

/**
 * Run the full compute pipeline for a single twin
 *
 * Pipeline:
 *   1. Read telemetry
 *   2. Compute KPIs
 *   3. Evaluate lifecycle
 *   4. Evaluate alerts (health, offline, degraded, recovery)
 *   5. Persist new state
 *   6. Log lifecycle transition
 *   7. Persist alerts
 *   8. Emit events (lifecycle.changed, kpi.updated, alert.raised, alert.cleared)
 *
 * @param {string} assetId - The twin/asset identifier
 * @returns {object} The updated twin state
 */
async function runTwinComputeV2(assetId) {
  // ── 1. Get current twin state ────────────────────────────────────────
  const currentState = await twinModel.getLatestState(assetId);
  if (!currentState) {
    console.log(`[compute-v2] Twin not found: ${assetId}`);
    return null;
  }

  const twin = {
    id: assetId,
    lifecycle_state: currentState.lifecycle_state || "created",
    target: currentState.metadata?.target ?? 50,
    kpis: currentState.kpis || {},
  };

  // ── 2. Read telemetry ────────────────────────────────────────────────
  const telemetryRows = await telemetryRepo.getLatestTelemetryForAsset(assetId);

  const lastTimestamp =
    telemetryRows.length > 0
      ? new Date(Math.max(...telemetryRows.map((r) => new Date(r.ts).getTime())))
      : currentState.last_telemetry_at
        ? new Date(currentState.last_telemetry_at)
        : null;

  // ── 2b. Fetch rolling window stats ───────────────────────────────────
  const [window7m, window1h, window24h] = await Promise.all([
    rollingWindow.windowStats(assetId, "7 minutes").catch(() => null),
    rollingWindow.windowStats(assetId, "1 hour").catch(() => null),
    rollingWindow.windowStats(assetId, "24 hours").catch(() => null),
  ]);

  const telemetry = {
    rows: telemetryRows,
    points: telemetryRows,
    lastTimestamp,
    windows: {
      window_7m: window7m,
      window_1h: window1h,
      window_24h: window24h,
    },
  };

  // ── 2c. Aggregate raw telemetry into 1m buckets ──────────────────────
  rollingWindow.aggregateTelemetry(assetId).catch(() => {});

  // ── 3. Compute KPIs ──────────────────────────────────────────────────
  const kpis = computeKpis(twin, telemetry);

  // ── 4. Evaluate lifecycle ────────────────────────────────────────────
  const oldLifecycleState = twin.lifecycle_state;
  const newLifecycleState = evaluateLifecycle(twin, telemetry, kpis);
  const hasLifecycleChanged = newLifecycleState !== oldLifecycleState;

  // ── 5. Evaluate alerts ───────────────────────────────────────────────
  const alerts = await evaluateAlerts(twin, kpis, newLifecycleState, oldLifecycleState);

  // ── 6. Persist new state ─────────────────────────────────────────────
  const updatedState = await twinModel.insertState({
    id: crypto.randomUUID(),
    asset_id: assetId,
    ts: new Date().toISOString(),
    values: currentState.values || {},
    kpis,
    status:
      newLifecycleState === "offline"
        ? "offline"
        : newLifecycleState === "degraded"
          ? "degraded"
          : "ok",
    metadata: {
      ...(currentState.metadata || {}),
      lifecycle_state: newLifecycleState,
      computed_at: new Date().toISOString(),
      compute_version: "v2",
    },
  });

  // ── 7. Log lifecycle transition event ────────────────────────────────
  if (hasLifecycleChanged) {
    await lifecycleModel.insertLifecycleEvent({
      twinId: assetId,
      fromState: oldLifecycleState,
      toState: newLifecycleState,
      reason: lifecycleModel.LIFECYCLE_REASONS.COMPUTE,
    });
  }

  // ── 8. Persist alerts ────────────────────────────────────────────────
  for (const alert of alerts) {
    await alertModel.saveAlert({
      twinId: assetId,
      type: alert.type,
      severity: alert.severity,
      message: alert.message,
      ts: new Date().toISOString(),
    });
  }

  // ── 9. Clear previous alerts on recovery ─────────────────────────────
  if (
    oldLifecycleState &&
    oldLifecycleState !== "active" &&
    newLifecycleState === "active"
  ) {
    await alertModel.clearAlerts(assetId);
  }

  // ── 10. Emit events ──────────────────────────────────────────────────
  if (hasLifecycleChanged) {
    await EventBus.publish("twin.lifecycle.changed", {
      twin_id: assetId,
      from_state: oldLifecycleState,
      to_state: newLifecycleState,
      kpis,
    });
  }

  await EventBus.publish("twin.kpi.updated", {
    twin_id: assetId,
    kpis,
    lifecycle_state: newLifecycleState,
  });

  // Publish alert events
  for (const alert of alerts) {
    await EventBus.publish("twin.alert.raised", {
      twin_id: assetId,
      alert: {
        type: alert.type,
        severity: alert.severity,
        message: alert.message,
        ts: new Date().toISOString(),
      },
    });
  }

  // Publish alert cleared event on recovery
  if (
    oldLifecycleState &&
    oldLifecycleState !== "active" &&
    newLifecycleState === "active"
  ) {
    await EventBus.publish("twin.alert.cleared", {
      twin_id: assetId,
      message: `Twin recovered to active state from ${oldLifecycleState}`,
      ts: new Date().toISOString(),
    });
  }

  await EventBus.publish("twin.compute.done", {
    twin_id: assetId,
    lifecycle_state: newLifecycleState,
    has_lifecycle_changed: hasLifecycleChanged,
    alert_count: alerts.length,
    kpi_count: Object.keys(kpis).length,
  });

  return updatedState;
}

module.exports = { runTwinComputeV2 };