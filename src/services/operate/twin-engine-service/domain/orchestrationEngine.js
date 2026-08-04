/**
 * Twin Orchestration Engine — executes multi-twin workflows (DAGs)
 *
 * Each orchestration is a directed acyclic graph of steps.
 * The engine processes steps in order, handles branching,
 * supports KPI wait conditions, and enforces safety limits.
 *
 * Safety features:
 *   - Max depth (no infinite loops)
 *   - Cooldown between runs
 *   - Step timeout
 *   - Overall orchestration timeout
 */

const crypto = require("crypto");
const twinModel = require("../models/twin.model");
const lifecycleModel = require("../models/twinLifecycle.model");
const orchModel = require("../models/twinOrchestration.model");
const { executeAction } = require("./automationActions");
const { EventBus } = require("../infra/eventBus");

const STEP_TIMEOUT_MS = 60000; // 60 seconds per step
const ORCHESTRATION_TIMEOUT_MS = 300000; // 5 minutes total

// In-memory cooldown tracker
const cooldownTracker = {};

/**
 * Execute an orchestration workflow
 *
 * @param {object} orchestration - The orchestration definition
 * @param {object} context - Trigger context (twin_id, topic, etc.)
 */
async function executeOrchestration(orchestration, context) {
  const startTime = Date.now();

  // ── Cooldown check ──────────────────────────────────────────────────
  const lastRun = cooldownTracker[orchestration.id] || 0;
  const cooldownMs = (orchestration.cooldown_seconds || 30) * 1000;
  if (Date.now() - lastRun < cooldownMs) {
    console.log(`[orchestration] Cooldown active for "${orchestration.name}"`);
    return;
  }
  cooldownTracker[orchestration.id] = Date.now();

  console.log(`[orchestration] Starting "${orchestration.name}" (${orchestration.steps?.length || 0} steps)`);

  // ── Create run record ────────────────────────────────────────────────
  const run = await orchModel.createRun(orchestration.id);
  const stepResults = [];

  try {
    const steps = orchestration.steps || [];
    if (steps.length === 0) {
      console.log(`[orchestration] No steps defined for "${orchestration.name}"`);
      await orchModel.completeRun(run.id, "completed", [], null);
      await orchModel.updateRunStatus(orchestration.id, "completed", new Date());
      return;
    }

    // Build a lookup and find root steps (no incoming edges)
    const stepMap = {};
    steps.forEach((s) => {
      stepMap[s.id || `step-${crypto.randomUUID()}`] = s;
    });

    // Track incoming edges to find roots
    const incomingCount = {};
    steps.forEach((s) => {
      if (!incomingCount[s.id]) incomingCount[s.id] = 0;
      (s.next || []).forEach((nextId) => {
        incomingCount[nextId] = (incomingCount[nextId] || 0) + 1;
      });
    });

    // Queue root steps (no incoming edges), or all steps if no DAG structure
    let queue = steps
      .filter((s) => (incomingCount[s.id] || 0) === 0)
      .map((s) => s.id);

    if (queue.length === 0) {
      queue = steps.map((s) => s.id);
    }

    const visited = new Set();
    let depth = 0;

    while (queue.length > 0) {
      // Check overall timeout
      if (Date.now() - startTime > ORCHESTRATION_TIMEOUT_MS) {
        throw new Error(`Orchestration timeout after ${ORCHESTRATION_TIMEOUT_MS}ms`);
      }

      // Check max depth
      if (depth > (orchestration.max_depth || 20)) {
        throw new Error(`Max depth (${orchestration.max_depth}) exceeded`);
      }

      const currentId = queue.shift();
      if (visited.has(currentId)) continue;
      visited.add(currentId);

      const step = stepMap[currentId] || steps.find((s) => s.id === currentId);
      if (!step) continue;

      // Check step timeout
      const stepStart = Date.now();
      let stepResult = { step_id: currentId, status: "running" };

      try {
        // Execute the step action
        const actionResult = await executeStepWithTimeout(step, context);
        stepResult = {
          step_id: currentId,
          twin_id: step.twin_id,
          action_type: step.action?.type,
          status: "completed",
          result: actionResult,
          duration_ms: Date.now() - stepStart,
        };
        console.log(`[orchestration] Step ${currentId} completed (${stepResult.duration_ms}ms)`);
      } catch (err) {
        stepResult = {
          step_id: currentId,
          twin_id: step.twin_id,
          action_type: step.action?.type,
          status: "failed",
          error: err.message,
          duration_ms: Date.now() - stepStart,
        };
        console.error(`[orchestration] Step ${currentId} failed:`, err.message);
      }

      stepResults.push(stepResult);

      // Queue next steps
      (step.next || []).forEach((nextId) => {
        if (!visited.has(nextId)) {
          queue.push(nextId);
        }
      });

      depth++;
    }

    // ── Complete run ───────────────────────────────────────────────────
    const hasErrors = stepResults.some((r) => r.status === "failed");
    const finalStatus = hasErrors ? "completed_with_errors" : "completed";

    await orchModel.completeRun(run.id, finalStatus, stepResults, null);
    await orchModel.updateRunStatus(orchestration.id, finalStatus, new Date());

    // Emit event
    await EventBus.publish("twin.orchestration.completed", {
      orchestration_id: orchestration.id,
      name: orchestration.name,
      status: finalStatus,
      step_count: stepResults.length,
      failed_steps: stepResults.filter((r) => r.status === "failed").length,
    });

    console.log(`[orchestration] "${orchestration.name}" → ${finalStatus} (${stepResults.length} steps)`);
  } catch (err) {
    // Handle orchestration-level errors
    await orchModel.completeRun(run.id, "failed", stepResults, err.message);
    await orchModel.updateRunStatus(orchestration.id, "failed", new Date());

    await EventBus.publish("twin.orchestration.failed", {
      orchestration_id: orchestration.id,
      name: orchestration.name,
      error: err.message,
    });

    console.error(`[orchestration] "${orchestration.name}" failed:`, err.message);
  }
}

/**
 * Execute a single step with timeout
 */
async function executeStepWithTimeout(step, context) {
  const action = step.action || {};
  const twinId = step.twin_id || context?.twin_id;

  if (!twinId && action.type !== "notify") {
    throw new Error(`No twin_id specified for step ${step.id}`);
  }

  const event = {
    twin_id: twinId,
    topic: context?.topic || "orchestration",
    rule_id: step.id,
  };

  let timeoutId;
  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new Error(`Step timeout after ${STEP_TIMEOUT_MS}ms`));
    }, STEP_TIMEOUT_MS);
  });

  try {
    return await Promise.race([
      executeAction(action, event),
      timeoutPromise,
    ]);
  } finally {
    clearTimeout(timeoutId);
  }
}

module.exports = { executeOrchestration };