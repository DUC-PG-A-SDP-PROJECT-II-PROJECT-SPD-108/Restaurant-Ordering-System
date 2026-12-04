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

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');

const PORT = process.env.LOAD_TEST_PORT || '5052';
const API_URL = `http://127.0.0.1:${PORT}/api`;
const HEALTH_URL = `${API_URL}/health`;
const DB_FILE = 'restaurant.test.db';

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
  const err5xx = Object.entries(statusCounts)
    .filter(([code]) => Number(code) >= 500)
    .reduce((sum, [, count]) => sum + count, 0);
  const failedCount = errors + err5xx;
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

    console.log('\n=== STEP 3/3: Running Load Test Scenarios ===\n');

    // Scenario 1: Menu & Categories Read Spike
    const s1 = await runFixedCountScenario(
      '1. Menu & Categories Read (50c)',
      50,
      200,
      150,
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
      150,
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
      300,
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
              { id: 'dish-1', quantity: 1 },
              { id: 'dish-2', quantity: 2 }
            ]
          })
        });
        const data = await res.json();
        if (res.status === 201 && data.orderCode) {
          createdOrderCodes.push(data.orderCode);
        }
        return res.status;
      }
    );

    // Scenario 4: Mixed Realistic Workload (10s)
    const s4 = await runTimedScenario(
      '4. Mixed Workload 10s (25c)',
      25,
      10,
      300,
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
              items: [{ id: 'dish-3', quantity: 1 }]
            })
          });
          const data = await res.json();
          if (res.status === 201 && data.orderCode) {
            createdOrderCodes.push(data.orderCode);
          }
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
