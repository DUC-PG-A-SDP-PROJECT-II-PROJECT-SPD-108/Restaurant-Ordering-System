/**
 * AURA BISTRO (ROS) - SELF-CONTAINED API LOAD TEST
 *
 * 1. Prepares isolated test database (restaurant.test.db)
 * 2. Boots backend on isolated port 5052 (NODE_ENV=test)
 * 3. Runs 4 concurrent load scenarios:
 *    - Menu & Categories Read Spike (50 workers, 200 reqs)
 *    - KDS & Order Polling Burst (30 workers, 150 reqs)
 *    - Concurrent Order Creation / Write Contention (20 workers, 100 orders)
 *    - Mixed Realistic Workload (25 workers, 10s duration)
 * 4. Prints RPS, p50/p95/p99 latency, status breakdown, and pass/fail SLA
 *
 * Usage: npm run test:load
 */
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { recordTestRun } from './utils/recordLogger.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');

const PORT = process.env.LOAD_TEST_PORT || '5052';
const API_URL = `http://127.0.0.1:${PORT}/api`;
const HEALTH_URL = `${API_URL}/health`;
// Dedicated database for load runs so it can never collide with `npm test`
// (which uses restaurant.test.db on port 5051).
const DB_FILE = process.env.LOAD_TEST_DB_FILE || 'restaurant.load.db';

// SLA thresholds are environment-tunable so slow CI runners or fast dev machines
// can adjust them without editing code.
const SLA = {
  read: Number(process.env.LOAD_READ_P95_MS || 300),
  poll: Number(process.env.LOAD_POLL_P95_MS || 200),
  write: Number(process.env.LOAD_WRITE_P95_MS || 400),
  mixed: Number(process.env.LOAD_MIXED_P95_MS || 500)
};

const childEnv = {
  ...process.env,
  NODE_ENV: 'test',
  DB_FILE,
  PORT,
  JWT_SECRET: process.env.JWT_SECRET || 'aura_bistro_jwt_super_secret_key_2026'
};

let serverProcess = null;

function runNode(scriptPath) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [scriptPath], {
      cwd: ROOT,
      env: childEnv,
      stdio: 'inherit'
    });
    child.on('exit', (code) => resolve(code ?? 1));
    child.on('error', () => resolve(1));
  });
}

async function waitForHealth(timeoutMs = 25000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(HEALTH_URL);
      if (res.ok) return true;
    } catch {
      // Wait for server boot
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  return false;
}

function stopServer() {
  if (!serverProcess || serverProcess.killed) return;
  try {
    if (process.platform === 'win32') {
      spawn('taskkill', ['/pid', String(serverProcess.pid), '/T', '/F'], {
        stdio: 'ignore'
      });
    } else {
      serverProcess.kill('SIGTERM');
    }
  } catch {
    // Best-effort cleanup
  }
  serverProcess = null;
}

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[idx];
}

function summarizeMetrics(name, latencies, statusCounts, errors, durationMs, p95LimitMs) {
  const sorted = [...latencies].sort((a, b) => a - b);
  const total = latencies.length + errors;
  const avg = latencies.length ? latencies.reduce((a, b) => a + b, 0) / latencies.length : 0;
  const p50 = percentile(sorted, 50);
  const p95 = percentile(sorted, 95);
  const p99 = percentile(sorted, 99);
  const rps = durationMs > 0 ? (total / (durationMs / 1000)) : 0;
  // Any 4xx or 5xx response is a genuine failure for the request being measured
  // (a valid call should never return 400/404/500).
  const errHttp = Object.entries(statusCounts)
    .filter(([code]) => Number(code) >= 400)
    .reduce((sum, [, count]) => sum + count, 0);
  const failedCount = errors + errHttp;
  const passed = failedCount === 0 && p95 <= p95LimitMs;

  return {
    name,
    total,
    rps: rps.toFixed(1),
    avg: avg.toFixed(1),
    p50: p50.toFixed(1),
    p95: p95.toFixed(1),
    p99: p99.toFixed(1),
    p95LimitMs,
    failedCount,
    statusCounts,
    passed
  };
}

async function runFixedCountScenario(name, concurrency, totalRequests, p95LimitMs, taskFn) {
  const latencies = [];
  const statusCounts = {};
  let errors = 0;
  let nextIdx = 0;

  const start = performance.now();

  async function worker() {
    while (true) {
      const idx = nextIdx++;
      if (idx >= totalRequests) break;
      const t0 = performance.now();
      try {
        const status = await taskFn(idx);
        const dt = performance.now() - t0;
        latencies.push(dt);
        statusCounts[status] = (statusCounts[status] || 0) + 1;
      } catch {
        errors++;
      }
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  const durationMs = performance.now() - start;
  return summarizeMetrics(name, latencies, statusCounts, errors, durationMs, p95LimitMs);
}

async function runTimedScenario(name, concurrency, durationSec, p95LimitMs, taskFn) {
  const latencies = [];
  const statusCounts = {};
  let errors = 0;
  let seq = 0;

  const start = performance.now();
  const deadline = start + durationSec * 1000;

  async function worker() {
    while (performance.now() < deadline) {
      const idx = seq++;
      const t0 = performance.now();
      try {
        const status = await taskFn(idx);
        const dt = performance.now() - t0;
        latencies.push(dt);
        statusCounts[status] = (statusCounts[status] || 0) + 1;
      } catch {
        errors++;
      }
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  const durationMs = performance.now() - start;
  return summarizeMetrics(name, latencies, statusCounts, errors, durationMs, p95LimitMs);
}

async function main() {
  console.log('\n=== STEP 1/3: Preparing isolated test database ===');
  const setupCode = await runNode(path.join(__dirname, 'setup-test-db.js'));
  if (setupCode !== 0) {
    console.error('Failed to prepare test database.');
    process.exit(1);
  }

  console.log(`\n=== STEP 2/3: Starting backend on port ${PORT} (NODE_ENV=test) ===`);
  serverProcess = spawn(process.execPath, [path.join(ROOT, 'backend/src/server.js')], {
    cwd: ROOT,
    env: childEnv,
    stdio: ['ignore', 'pipe', 'pipe']
  });

  const healthy = await waitForHealth();
  if (!healthy) {
    console.error(`Backend did not become healthy at ${HEALTH_URL}`);
    stopServer();
    process.exit(1);
  }
  console.log(`Backend healthy at ${API_URL}`);

  process.on('exit', stopServer);
  process.on('SIGINT', () => {
    stopServer();
    process.exit(130);
  });

  try {
    // Authenticate kitchen user for KDS PATCH load
    const loginRes = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'kitchen', password: 'kitchen123' })
    });
    const loginJson = await loginRes.json();
    const kitchenToken = loginJson.token;
    if (!kitchenToken) throw new Error('Kitchen auth failed before load test');

    const createdOrderCodes = [];

    // Resolve real dish IDs from the menu instead of hardcoding "dish-1" etc.
    const menuRes = await fetch(`${API_URL}/menu`);
    const menuJson = await menuRes.json();
    const dishIds = (Array.isArray(menuJson) ? menuJson : []).map((d) => d.id);
    if (dishIds.length < 3) {
      throw new Error('Load test needs at least 3 seeded dishes on the menu');
    }
    const [dishA, dishB, dishC] = dishIds;
    console.log(`Using menu dishes: ${dishA}, ${dishB}, ${dishC}`);

    // Warm-up requests to stabilize JIT & SQLite connection before measuring SLA
    const warmupEndpoints = ['/menu', '/categories', '/orders?page=1&limit=20', '/stats/summary'];
    for (let w = 0; w < 12; w++) {
      const res = await fetch(`${API_URL}${warmupEndpoints[w % warmupEndpoints.length]}`);
      await res.arrayBuffer();
    }

    const loadStart = performance.now();
    console.log('\n=== STEP 3/3: Running Load Test Scenarios ===\n');

    // Scenario 1: Menu & Categories Read Spike
    const s1 = await runFixedCountScenario(
      '1. Menu & Categories Read (50c)',
      50,
      200,
      SLA.read,
      async (i) => {
        const endpoint = i % 2 === 0 ? '/menu' : '/categories';
        const res = await fetch(`${API_URL}${endpoint}`);
        await res.arrayBuffer();
        return res.status;
      }
    );

    // Scenario 2: KDS & Order Polling Burst
    const s2 = await runFixedCountScenario(
      '2. KDS Order Polling (30c)',
      30,
      150,
      SLA.poll,
      async () => {
        const res = await fetch(`${API_URL}/orders?page=1&limit=20`);
        await res.arrayBuffer();
        return res.status;
      }
    );

    // Scenario 3: Concurrent Order Creation (Write Contention)
    const s3 = await runFixedCountScenario(
      '3. Concurrent Order Writes (20c)',
      20,
      100,
      SLA.write,
      async (i) => {
        const orderCode = `LOAD-${Date.now()}-${i}`;
        const res = await fetch(`${API_URL}/orders`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderCode,
            diningMode: 'dine-in',
            tableNumber: String((i % 8) + 1).padStart(2, '0'),
            customerName: `Load Guest ${i}`,
            customerPhone: '012345678',
            paymentMethod: i % 2 === 0 ? 'khqr' : 'cash',
            items: [
              { id: dishA, quantity: 1 },
              { id: dishB, quantity: 2 }
            ]
          })
        });
        const data = await res.json();
        // Validate the payload, not just the status code.
        if (res.status !== 201 || !data?.orderCode) {
          throw new Error(`Order write failed: HTTP ${res.status}`);
        }
        createdOrderCodes.push(data.orderCode);
        return res.status;
      }
    );

    // Scenario 4: Mixed Realistic Workload (10s)
    const s4 = await runTimedScenario(
      '4. Mixed Workload 10s (25c)',
      25,
      10,
      SLA.mixed,
      async (i) => {
        const roll = i % 10;
        if (roll < 7) {
          // 70% Reads
          const ep = roll < 3 ? '/menu' : roll < 6 ? '/orders?page=1&limit=20' : '/stats/summary';
          const res = await fetch(`${API_URL}${ep}`);
          await res.arrayBuffer();
          return res.status;
        }
        if (roll < 9) {
          // 20% Order Writes
          const orderCode = `MIX-${Date.now()}-${i}`;
          const res = await fetch(`${API_URL}/orders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              orderCode,
              diningMode: 'takeaway',
              customerName: `Mix Guest ${i}`,
              customerPhone: '098765432',
              paymentMethod: 'cash',
              items: [{ id: dishC, quantity: 1 }]
            })
          });
          const data = await res.json();
          if (res.status !== 201 || !data?.orderCode) {
            throw new Error(`Mixed order write failed: HTTP ${res.status}`);
          }
          createdOrderCodes.push(data.orderCode);
          return res.status;
        }
        // 10% KDS Status Updates
        const targetCode = createdOrderCodes[i % Math.max(1, createdOrderCodes.length)];
        if (!targetCode) {
          const res = await fetch(`${API_URL}/orders?page=1&limit=5`);
          await res.arrayBuffer();
          return res.status;
        }
        const nextStatus = ['cooking', 'ready', 'served'][i % 3];
        const res = await fetch(`${API_URL}/orders/${targetCode}/status`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${kitchenToken}`
          },
          body: JSON.stringify({ status: nextStatus })
        });
        await res.arrayBuffer();
        return res.status;
      }
    );

    const results = [s1, s2, s3, s4];
    console.log('==============================================================================================');
    console.log('  LOAD TEST SUMMARY REPORT (Isolated SQLite + Express)');
    console.log('==============================================================================================');
    console.log(
      '  Scenario                         | Reqs | RPS    | Avg(ms) | p50(ms) | p95(ms) | p99(ms) | Err | SLA'
    );
    console.log(
      '  ---------------------------------|------|--------|---------|---------|---------|---------|-----|-----'
    );
    for (const r of results) {
      const nameCol = r.name.padEnd(32, ' ');
      const reqCol = String(r.total).padStart(4, ' ');
      const rpsCol = String(r.rps).padStart(6, ' ');
      const avgCol = String(r.avg).padStart(7, ' ');
      const p50Col = String(r.p50).padStart(7, ' ');
      const p95Col = String(r.p95).padStart(7, ' ');
      const p99Col = String(r.p99).padStart(7, ' ');
      const errCol = String(r.failedCount).padStart(3, ' ');
      const slaCol = r.passed ? 'PASS' : 'FAIL';
      console.log(`  ${nameCol} | ${reqCol} | ${rpsCol} | ${avgCol} | ${p50Col} | ${p95Col} | ${p99Col} | ${errCol} | ${slaCol}`);
    }
    console.log('==============================================================================================');
    for (const r of results) {
      console.log(`  ${r.name} status codes:`, JSON.stringify(r.statusCounts));
    }

    const allPassed = results.every((r) => r.passed);
    const totalDurationSec = ((performance.now() - loadStart) / 1000).toFixed(2);
    const totalReqs = results.reduce((sum, r) => sum + r.total, 0);
    const totalErrs = results.reduce((sum, r) => sum + r.failedCount, 0);

    console.log(
      `  TOTALS: ${totalReqs} requests, ${totalErrs} failed, ${results.filter((r) => r.passed).length}/${results.length} scenarios within SLA`
    );

    const savedRecord = recordTestRun({
      command: 'npm run test:load',
      suiteType: 'API Load Test (4 Scenarios)',
      // Load tests are scored per scenario, never per request, so the log stays
      // directly comparable with the functional suite counts.
      unit: 'scenario',
      passed: results.filter((r) => r.passed).length,
      failed: results.filter((r) => !r.passed).length,
      durationSec: totalDurationSec,
      details: results.map((r) => ({
        name: r.name,
        status: r.passed ? 'PASS' : 'FAIL',
        summary: `${r.total} reqs, ${r.rps} RPS, p95=${r.p95}ms (limit ${r.p95LimitMs}ms), err=${r.failedCount}`
      }))
    });
    if (savedRecord) {
      console.log(`📝 Recorded ${savedRecord.runId} to TEST_EXECUTION_LOG.md`);
    }

    console.log(allPassed ? '\nALL LOAD TEST SCENARIOS PASSED SLA!' : '\nSOME LOAD TEST SCENARIOS EXCEEDED SLA OR HAD ERRORS.');
    stopServer();
    process.exit(allPassed ? 0 : 1);
  } catch (err) {
    console.error('Load test crashed:', err);
    stopServer();
    process.exit(1);
  }
}

main();
