/**
 * KPI Engine — computes enhanced KPIs from telemetry data
 *
 * Input:  twin + telemetry points + rolling window stats
 * Output: {
 *   health_score, risk_score, failure_prob, trend,
 *   window_7m, window_1h, window_24h,
 *   avg_value, last_value, min_value, max_value, point_count, error_count
 * }
 *
 * Scoring:
 *   health_score  → 0–100 based on deviation from target
 *   risk_score    → 0–100 based on error rate + volatility
 *   failure_prob  → 0–1 estimated failure probability
 *   trend         → "improving" | "stable" | "worsening"
 */

function computeKpis(twin, telemetry) {
  const points = telemetry.points ?? telemetry.rows ?? [];
  const windows = telemetry.windows || {};
  const target = twin.target ?? 50;

  const values = points
    .map((p) => Number(p.value))
    .filter((v) => !isNaN(v));

  const avgValue =
    values.length > 0
      ? values.reduce((sum, v) => sum + v, 0) / values.length
      : 0;

  const w1h = windows.window_1h || { avg: avgValue, min: avgValue, max: avgValue, stddev: 1, count: 0 };
  const w24h = windows.window_24h || { avg: avgValue, min: avgValue, max: avgValue, stddev: 1, count: 0 };

  // ── Health score: 0 (bad) → 100 (good) ──────────────────────────────
  // Based on deviation from target normalized against stddev
  const healthScore = computeHealthScore(avgValue, target, w1h.stddev);

  // ── Risk score: 0 (safe) → 100 (critical) ───────────────────────────
  // Based on error rate + value volatility
  const riskScore = computeRiskScore(points, w1h);

  // ── Failure probability: 0 → 1 ──────────────────────────────────────
  const failureProb = computeFailureProb(healthScore, riskScore, w24h);

  // ── Trend: improving / stable / worsening ────────────────────────────
  const trend = computeTrend(w1h, w24h);

  // Count signals with error status
  const errorCount = points.filter((p) => p.status === "error" || p.status === "alarm").length;
  const totalCount = points.length;

  return {
    health_score: Math.round(healthScore * 100) / 100,
    risk_score: Math.round(riskScore * 100) / 100,
    failure_prob: Math.round(failureProb * 100) / 100,
    trend,
    window_7m: telemetry.windows?.window_7m || null,
    window_1h: w1h,
    window_24h: w24h,
    // Legacy fields for backward compatibility
    avg_value: Math.round(avgValue * 100) / 100,
    last_value: values.length > 0 ? values[values.length - 1] : null,
    min_value: values.length > 0 ? Math.min(...values) : null,
    max_value: values.length > 0 ? Math.max(...values) : null,
    point_count: totalCount,
    error_count: errorCount,
  };
}

/**
 * Compute health score (0–100) based on deviation from target
 */
function computeHealthScore(avgValue, target, stddev) {
  const effectiveStddev = Math.max(stddev, 1);
  const deviation = Math.abs(avgValue - target);
  const normalized = Math.max(0, Math.min(1, 1 - deviation / (target * 2 || 100)));
  return Math.round(normalized * 10000) / 100; // 0–100 scale
}

/**
 * Compute risk score (0–100) based on error rate + volatility
 */
function computeRiskScore(points, w1h) {
  const errorRate = points.length > 0
    ? points.filter((p) => p.status === "error" || p.status === "alarm").length / points.length
    : 0;

  // Volatility component: high stddev relative to avg = higher risk
  const volatility = w1h.avg > 0 ? Math.min(w1h.stddev / Math.max(w1h.avg, 1), 1) : 0.5;

  const raw = (errorRate * 0.6 + volatility * 0.4) * 100;
  return Math.max(0, Math.min(100, raw));
}

/**
 * Estimate failure probability (0–1)
 * Combines health, risk, and trend direction
 */
function computeFailureProb(healthScore, riskScore, w24h) {
  const healthFactor = Math.max(0, 1 - healthScore / 100);
  const riskFactor = riskScore / 100;

  // If 24h window has very few data points, increase uncertainty
  const dataConfidence = Math.min(1, (w24h.count || 0) / 100);

  const raw = (healthFactor * 0.5 + riskFactor * 0.3 + (1 - dataConfidence) * 0.2);
  return Math.max(0, Math.min(1, raw));
}

/**
 * Determine trend direction by comparing 1h vs 24h averages
 */
function computeTrend(w1h, w24h) {
  if (!w1h || !w24h) return "stable";
  const delta = w1h.avg - w24h.avg;

  // Normalize delta relative to stddev
  const threshold = Math.max(w24h.stddev * 0.5, 1);

  if (delta > threshold) return "worsening";
  if (delta < -threshold) return "improving";
  return "stable";
}

module.exports = { computeKpis };