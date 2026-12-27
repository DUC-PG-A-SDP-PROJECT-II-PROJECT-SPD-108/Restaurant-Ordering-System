/**
 * Cross-platform development launcher for Aura Bistro (ROS).
 * Runs Backend (port 5050) and Frontend (port 5173) together in one terminal.
 */
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';

function runNpmSync(args, cwd) {
  if (process.platform === 'win32') {
    return spawnSync(`${npmCmd} ${args.join(' ')}`, {
      cwd,
      stdio: 'inherit',
      shell: true
    });
  }
  return spawnSync(npmCmd, args, { cwd, stdio: 'inherit' });
}

function spawnNpm(args, cwd, env) {
  if (process.platform === 'win32') {
    return spawn(`${npmCmd} ${args.join(' ')}`, {
      cwd,
      env,
      stdio: 'inherit',
      shell: true
    });
  }
  return spawn(npmCmd, args, { cwd, env, stdio: 'inherit' });
}

function ensureReady(name, dir) {
  const modulesPath = path.join(dir, 'node_modules');
  if (!fs.existsSync(modulesPath)) {
    console.log(`[dev] Missing ${name} dependencies. Installing...`);
    const res = runNpmSync(['install'], dir);
    if (res.status !== 0) {
      process.exit(res.status || 1);
    }
  }
}

const backendDir = path.join(rootDir, 'backend');
const frontendDir = path.join(rootDir, 'frontend');

ensureReady('backend', backendDir);
ensureReady('frontend', frontendDir);

const dbPath = path.join(backendDir, 'data', 'restaurant.db');
if (!fs.existsSync(dbPath)) {
  console.log('[dev] Database not found. Seeding initial SQLite database...');
  const seedRes = runNpmSync(['run', 'seed'], backendDir);
  if (seedRes.status !== 0) {
    process.exit(seedRes.status || 1);
  }
}

const devEnv = { ...process.env, NODE_ENV: 'development' };

const children = [
  spawnNpm(['run', 'dev'], backendDir, devEnv),
  spawnNpm(['run', 'dev'], frontendDir, devEnv)
];

let shuttingDown = false;
function shutdown(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) {
    if (child && !child.killed) {
      child.kill('SIGTERM');
    }
  }
  process.exit(code);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

for (const child of children) {
  child.on('exit', (code) => {
    if (!shuttingDown) {
      shutdown(code ?? 0);
    }
  });
}
