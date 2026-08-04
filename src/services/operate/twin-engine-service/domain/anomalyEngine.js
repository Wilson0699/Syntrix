/**
 * KPI Anomaly Engine — detects KPI anomalies using z-score deviation
 * from rolling window statistics.
 *
 * Produces anomaly overlays for:
 *   - Fleet health heatmap (red glow, orange border, purple pulse)
 *   - Trend charts (anomaly markers)
 *   - Twin detail (anomaly badges)
 *   - Alerts (automatic anomaly-driven alerts)
 *
 * Thresholds:
 *   |zscore| >= 3  → critical anomaly (red glow + alert)
 *   |zscore| >= 2  → moderate anomaly (orange border)
 *   worsening + any anomaly → compound anomaly (purple)
 *   2+ signals deviating → correlated anomaly
 */

/**
 * Compute anomalies for a single twin's KPIs against rolling windows
 *
 * @param {object} kpis - { health_score, risk_score, failure_prob, trend }
 * @param {object} windows - { window_1h: { avg, stddev }, window_24h: { avg, stddev } }
 * @returns {Array} anomalies - { key, level, zscore, message }
 */
function computeAnomalies(kpis, windows) {
  const anomalies = [];

  if (!kpis || !windows) return anomalies;

  const metrics = [
    { key: "health_score", higherIsBetter: true },
    { key: "risk_score", higherIsBetter: false },
    { key: "failure_prob", higherIsBetter: false },
  ];

  // Use 1h window for z-score if available, otherwise 24h
  const w = windows.window_1h || windows.window_24h;
  if (!w || w.stddev == null || w.stddev === 0) return anomalies;

  for (const metric of metrics) {
    const value = kpis[metric.key];
    if (value == null) continue;

    const zscore = w.avg != null
      ? (value - w.avg) / (w.stddev || 1)
      : 0;

    // For health_score (higher is better), negative zscore = anomaly
    // For risk_score (lower is better), positive zscore = anomaly
    const absZ = Math.abs(zscore);
    const isAnomalous = metric.higherIsBetter
      ? zscore < -absZ // health dropping below expected
      : zscore > absZ; // risk rising above expected

    if (!isAnomalous && absZ < 2) continue;

    if (absZ >= 3) {
      anomalies.push({
        key: metric.key,
        level: "critical",
        zscore: Math.round(zscore * 100) / 100,
        message: `${metric.key} critical deviation (z=${Math.round(zscore * 100) / 100})`,
      });
    } else if (absZ >= 2) {
      anomalies.push({
        key: metric.key,
        level: "moderate",
        zscore: Math.round(zscore * 100) / 100,
        message: `${metric.key} moderate deviation (z=${Math.round(zscore * 100) / 100})`,
      });
    }
  }

  // Compound anomaly: worsening trend + any existing anomaly
  if (kpis.trend === "worsening" && anomalies.length > 0) {
    anomalies.push({
      key: "compound",
      level: "compound",
      zscore: null,
      message: "Compound anomaly: worsening trend with KPI deviation",
    });
  }

  // Correlated anomaly: 2+ signals deviating
  if (anomalies.filter((a) => a.level === "critical" || a.level === "moderate").length >= 2) {
    anomalies.push({
      key: "correlated",
      level: "correlated",
      zscore: null,
      message: "Correlated anomaly: multiple KPIs deviating simultaneously",
    });
  }

  return anomalies;
}

/**
 * Get the anomaly level class for UI styling
 */
function anomalyClass(anomalies) {
  if (!anomalies || anomalies.length === 0) return "none";
  if (anomalies.some((a) => a.level === "critical")) return "critical";
  if (anomalies.some((a) => a.level === "compound")) return "compound";
  if (anomalies.some((a) => a.level === "correlated")) return "correlated";
  if (anomalies.some((a) => a.level === "moderate")) return "moderate";
  return "none";
}

module.exports = { computeAnomalies, anomalyClass };