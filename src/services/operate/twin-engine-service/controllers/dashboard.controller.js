const { Pool } = require("pg");
const { computeAnomalies, anomalyClass } = require("../domain/anomalyEngine");

const pool = new Pool({
  connectionString:
    process.env.POSTGRES_URL ||
    "postgresql://postgres:postgres@localhost:5432/postgres",
});

/**
 * GET /dashboard/kpi
 * Returns fleet-level KPI aggregates + anomaly overlays for the dashboard.
 */
exports.getKpiDashboard = async (req, res) => {
  try {
    // Get latest state for every twin, with parsed KPIs + metadata
    const twinsQuery = `
      SELECT DISTINCT ON (asset_id)
        asset_id AS id,
        kpis,
        lifecycle_state,
        status,
        last_telemetry_at,
        ts,
        metadata
      FROM twin_state
      ORDER BY asset_id, ts DESC
    `;
    const twinsRes = await pool.query(twinsQuery);
    const twins = twinsRes.rows.map((row) => {
      const kpis =
        typeof row.kpis === "object" && row.kpis !== null
          ? row.kpis
          : {};
      const meta =
        typeof row.metadata === "object" && row.metadata !== null
          ? row.metadata
          : {};

      const windows = {
        window_1h: meta.window_1h || null,
        window_24h: meta.window_24h || null,
      };

      const kpiData = {
        health_score: kpis.health_score ?? null,
        risk_score: kpis.risk_score ?? null,
        failure_prob: kpis.failure_prob ?? null,
        trend: kpis.trend ?? "stable",
      };

      // Compute anomalies from KPIs + rolling windows
      const anomalies = computeAnomalies(kpiData, windows);

      return {
        id: row.id,
        lifecycle_state: row.lifecycle_state || "created",
        status: row.status,
        last_telemetry_at: row.last_telemetry_at || row.ts,
        kpis: kpiData,
        anomalies,
        anomaly_level: anomalyClass(anomalies),
      };
    });

    // Calculate aggregates
    const healthScores = twins
      .map((t) => t.kpis.health_score)
      .filter((v) => v != null);
    const riskScores = twins
      .map((t) => t.kpis.risk_score)
      .filter((v) => v != null);
    const failureProbs = twins
      .map((t) => t.kpis.failure_prob)
      .filter((v) => v != null);

    const aggregates = {
      total_twins: twins.length,
      avg_health:
        healthScores.length > 0
          ? Math.round(
              (healthScores.reduce((a, b) => a + b, 0) / healthScores.length) *
                100
            ) / 100
          : null,
      avg_risk:
        riskScores.length > 0
          ? Math.round(
              (riskScores.reduce((a, b) => a + b, 0) / riskScores.length) * 100
            ) / 100
          : null,
      high_risk_count: riskScores.filter((v) => v > 70).length,
      high_failure_count: failureProbs.filter((v) => v > 0.3).length,
      worsening_count: twins.filter((t) => t.kpis.trend === "worsening").length,
      improving_count: twins.filter((t) => t.kpis.trend === "improving").length,
      active_count: twins.filter((t) => t.lifecycle_state === "active").length,
      degraded_count: twins.filter((t) => t.lifecycle_state === "degraded").length,
      offline_count: twins.filter((t) => t.lifecycle_state === "offline").length,
    };

    // Get active KPI alerts
    const alertsQuery = `
      SELECT id, twin_id, type, severity, message, ts
      FROM twin_alerts
      WHERE cleared = FALSE AND (type = 'kpi_alert' OR type = 'health_low')
      ORDER BY ts DESC
      LIMIT 50
    `;
    const alertsRes = await pool.query(alertsQuery);

    // Get KPI history for fleet trend (last 60 data points across all twins)
    const trendQuery = `
      SELECT ts,
             AVG((kpis->>'health_score')::numeric) AS avg_health,
             AVG((kpis->>'risk_score')::numeric) AS avg_risk,
             AVG((kpis->>'failure_prob')::numeric) AS avg_failure_prob
      FROM twin_state
      WHERE kpis IS NOT NULL
        AND ts >= NOW() - INTERVAL '24 hours'
      GROUP BY ts
      ORDER BY ts DESC
      LIMIT 100
    `;
    const trendRes = await pool.query(trendQuery);

    res.json({
      twins,
      aggregates,
      alerts: alertsRes.rows,
      trend: trendRes.rows.reverse(),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};