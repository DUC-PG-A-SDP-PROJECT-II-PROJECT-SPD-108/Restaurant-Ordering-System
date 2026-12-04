/**
 * AURA BISTRO - SELF-CONTAINED TEST ORCHESTRATOR
 *
 * 1. Builds a throwaway test database (tests/setup-test-db.js)
 * 2. Boots the backend on an isolated port (5051) with NODE_ENV=test
 * 3. Runs every test suite against it
 * 4. Shuts the server down and reports the exit code
 *
 * Usage: npm test
 */
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');

const PORT = process.env.TEST_PORT || '5051';
const API_URL = `http://127.0.0.1:${PORT}/api`;
const HEALTH_URL = `${API_URL}/health`;
const DB_FILE = process.env.DB_FILE || 'restaurant.test.db';

const childEnv = {
  ...process.env,
  NODE_ENV: 'test',
  DB_FILE,
  PORT,
  JWT_SECRET: process.env.JWT_SECRET || 'aura_bistro_jwt_super_secret_key_2026'
};

let serverProcess = null;

function runNode(scriptPath, extraEnv = {}) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [scriptPath], {
      cwd: ROOT,
      env: { ...childEnv, ...extraEnv },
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
    } catch (err) {
      // Server not up yet — keep waiting.
    }
    await new Promise((r) => setTimeout(r, 300));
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
  } catch (err) {
    // Best-effort cleanup.
  }
  serverProcess = null;
}

async function main() {
  console.log('\n=== STEP 1/3: Preparing isolated test database ===');
  const setupCode = await runNode(path.join(__dirname, 'setup-test-db.js'));
  if (setupCode !== 0) {
    console.error('Failed to prepare the test database.');
    process.exit(1);
  }

  console.log(`\n=== STEP 2/3: Starting backend on port ${PORT} (NODE_ENV=test) ===`);
  serverProcess = spawn(process.execPath, [path.join(ROOT, 'backend/src/server.js')], {
    cwd: ROOT,
    env: childEnv,
    stdio: ['ignore', 'pipe', 'pipe']
  });

  serverProcess.stdout.on('data', (chunk) => process.stdout.write(chunk));
  serverProcess.stderr.on('data', (chunk) => process.stderr.write(chunk));
  serverProcess.on('exit', (code) => {
    if (code !== 0 && code !== null) {
      console.error(`Backend exited unexpectedly with code ${code}.`);
    }
  });

  const healthy = await waitForHealth();
  if (!healthy) {
    console.error(`\nBackend did not become healthy at ${HEALTH_URL}.`);
    stopServer();
    process.exit(1);
  }
  console.log(`Backend is healthy at ${API_URL}\n`);

  console.log('=== STEP 3/3: Running automated test suites ===');
  const testCode = await runNode(path.join(__dirname, 'run-all-tests.js'), { API_URL });

  stopServer();
  process.exit(testCode);
}

// Ensure the server never survives a Ctrl+C.
process.on('SIGINT', () => {
  stopServer();
  process.exit(130);
});
process.on('SIGTERM', () => {
  stopServer();
  process.exit(143);
});

main().catch((err) => {
  console.error('Test orchestrator crashed:', err);
  stopServer();
  process.exit(1);
});
