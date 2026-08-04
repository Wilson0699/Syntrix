/**
 * Twin Compute Scheduler — periodically runs compute for active twins
 *
 * Runs every 60 seconds. For each active twin, calls runTwinComputeV2.
 * Also checks for twins that may have gone offline (no recent telemetry).
 */

const { Pool } = require("pg");
const { runTwinComputeV2 } = require("./twinComputeV2");

const pool = new Pool({
  connectionString:
    process.env.POSTGRES_URL ||
    "postgresql://postgres:postgres@localhost:5432/postgres",
});

const COMPUTE_INTERVAL_MS = 60_000; // 60 seconds
const OFFLINE_CHECK_INTERVAL_MS = 300_000; // 5 minutes

let computeTimer = null;
let offlineTimer = null;

/**
 * Get all twins that should be computed (active, degraded, initialized)
 */
async function getActiveTwinIds() {
  const res = await pool.query(`
    SELECT DISTINCT ON (asset_id) asset_id, lifecycle_state
    FROM twin_state
    WHERE lifecycle_state IN ('active', 'degraded', 'initialized')
    ORDER BY asset_id, ts DESC
  `);
  return res.rows;
}

/**
 * Get all twins that may have gone offline (no telemetry in 30+ min)
 */
async function getTwinsToCheckForOffline() {
  const res = await pool.query(`
    SELECT DISTINCT ON (asset_id) asset_id, lifecycle_state, last_telemetry_at
    FROM twin_state
    WHERE lifecycle_state IN ('active', 'degraded')
    ORDER BY asset_id, ts DESC
  `);
  return res.rows;
}

/**
 * Run compute for all active twins
 */
async function runScheduledCompute() {
  console.log(`[scheduler] Running scheduled compute (${new Date().toISOString()})`);
  try {
    const twins = await getActiveTwinIds();
    console.log(`[scheduler] Found ${twins.length} active twins`);

    for (const twin of twins) {
      try {
        await runTwinComputeV2(twin.asset_id);
      } catch (err) {
        console.error(`[scheduler] Compute failed for ${twin.asset_id}:`, err.message);
      }
    }

    console.log(`[scheduler] Compute cycle complete`);
  } catch (err) {
    console.error(`[scheduler] Error:`, err.message);
  }
}

/**
 * Start the scheduler
 */
function startScheduler() {
  console.log(`[scheduler] Starting (interval: ${COMPUTE_INTERVAL_MS}ms)`);

  // Run immediately on start
  runScheduledCompute();

  // Then run on interval
  computeTimer = setInterval(runScheduledCompute, COMPUTE_INTERVAL_MS);

  // Offline check on a longer interval
  offlineTimer = setInterval(async () => {
    console.log(`[scheduler] Running offline check`);
    try {
      const twins = await getTwinsToCheckForOffline();
      for (const twin of twins) {
        try {
          await runTwinComputeV2(twin.asset_id);
        } catch (err) {
          console.error(`[scheduler] Offline check failed for ${twin.asset_id}:`, err.message);
        }
      }
    } catch (err) {
      console.error(`[scheduler] Offline check error:`, err.message);
    }
  }, OFFLINE_CHECK_INTERVAL_MS);
}

/**
 * Stop the scheduler
 */
function stopScheduler() {
  if (computeTimer) {
    clearInterval(computeTimer);
    computeTimer = null;
  }
  if (offlineTimer) {
    clearInterval(offlineTimer);
    offlineTimer = null;
  }
  console.log(`[scheduler] Stopped`);
}

module.exports = { startScheduler, stopScheduler, runScheduledCompute };