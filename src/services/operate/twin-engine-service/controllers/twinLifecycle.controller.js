const twin = require("../models/twin.model");
const lifecycle = require("../models/twinLifecycle.model");

// ── GET /twins/:id/lifecycle ─────────────────────────────────────────────
// Read current lifecycle state + history for a twin
exports.getLifecycle = async (req, res) => {
  const { id } = req.params;
  try {
    const state = await twin.getLatestState(id);
    if (!state) return res.status(404).json({ error: "Twin not found" });

    const history = await lifecycle.getLifecycleHistory(id);

    res.json({
      twin_id: id,
      lifecycle_state: state.lifecycle_state || "created",
      last_telemetry_at: state.last_telemetry_at,
      updated_at: state.ts,
      history,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// ── POST /twins/:id/lifecycle/transition ─────────────────────────────────
// Manual/admin lifecycle state transition
exports.transitionLifecycle = async (req, res) => {
  const { id } = req.params;
  const { target_state, reason } = req.body;

  try {
    const state = await twin.getLatestState(id);
    if (!state) return res.status(404).json({ error: "Twin not found" });

    const currentState = state.lifecycle_state || "created";

    if (!lifecycle.canTransition(currentState, target_state)) {
      return res.status(400).json({
        error: `Invalid lifecycle transition: ${currentState} → ${target_state}`,
        allowed: lifecycle.ALLOWED_TRANSITIONS[currentState] || [],
      });
    }

    // Record the lifecycle event
    await lifecycle.insertLifecycleEvent({
      twinId: id,
      fromState: currentState,
      toState: target_state,
      reason: reason || lifecycle.LIFECYCLE_REASONS.ADMIN,
    });

    // Update the twin's lifecycle state in the latest twin_state row
    // We insert a new state snapshot reflecting the lifecycle change
    const updatedState = await twin.insertState({
      id: require("crypto").randomUUID(),
      asset_id: id,
      ts: new Date().toISOString(),
      values: state.values || {},
      kpis: state.kpis || {},
      status: target_state === "archived" ? "archived" : state.status,
      metadata: {
        ...(state.metadata || {}),
        lifecycle_transition: `${currentState} → ${target_state}`,
        lifecycle_reason: reason || lifecycle.LIFECYCLE_REASONS.ADMIN,
      },
    });

    res.json(updatedState);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// ── GET /twins/:id/lifecycle/events ──────────────────────────────────────
// List lifecycle transition events for a twin
exports.getLifecycleEvents = async (req, res) => {
  const { id } = req.params;
  try {
    const events = await lifecycle.getLifecycleHistory(id);
    res.json(events);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// ── GET /twins?state=active ──────────────────────────────────────────────
// Filter twins by lifecycle state
exports.listTwinsByState = async (req, res) => {
  const { state } = req.query;
  try {
    const { Pool } = require("pg");
    const pool = new Pool({
      connectionString:
        process.env.POSTGRES_URL ||
        "postgresql://postgres:postgres@localhost:5432/postgres",
    });

    let query;
    const params = [];

    if (state) {
      query = `
        SELECT DISTINCT ON (asset_id) *
        FROM twin_state
        WHERE lifecycle_state = $1
        ORDER BY asset_id, ts DESC
      `;
      params.push(state);
    } else {
      query = `
        SELECT DISTINCT ON (asset_id) *
        FROM twin_state
        ORDER BY asset_id, ts DESC
      `;
    }

    const res = await pool.query(query, params);
    res.json(res.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};