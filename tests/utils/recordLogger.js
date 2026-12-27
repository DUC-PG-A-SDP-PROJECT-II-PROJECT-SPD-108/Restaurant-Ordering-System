/**
 * AURA BISTRO - AUTOMATED TEST RECORD LOGGER
 * Persists structured test execution records to:
 *   1. tests/reports/test-history.json
 *   2. TEST_EXECUTION_LOG.md
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..', '..');
const REPORTS_DIR = path.join(ROOT, 'tests', 'reports');
const HISTORY_JSON = path.join(REPORTS_DIR, 'test-history.json');
const LOG_MD = path.join(ROOT, 'docs', 'testing', 'TEST_EXECUTION_LOG.md');

function getGitInfo() {
  try {
    const branch = execSync('git rev-parse --abbrev-ref HEAD', { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
    const commit = execSync('git rev-parse --short HEAD', { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
    return { branch: branch || 'unknown', commit: commit || 'unknown' };
  } catch {
    return { branch: 'unknown', commit: 'unknown' };
  }
}

function renderMarkdownLog(history) {
  const lines = [
    '# Automated Test Execution Log',
    '',
    'This file is automatically updated after every `npm test` or `npm run test:load` run as part of our **Test Record Strategy**.',
    '',
    '| Run ID | Timestamp (UTC) | Branch | Commit | Suite / Command | Unit | Passed | Failed | Duration | Status |',
    '| :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: |'
  ];

  const recent = [...history].reverse().slice(0, 50);
  for (const r of recent) {
    const time = r.utcTime || r.localTime || r.timestamp || '';
    lines.push(
      `| ${r.runId} | ${time} | \`${r.branch}\` | \`${r.commit}\` | ${r.suiteType} (\`${r.command}\`) | ${r.unit || 'test-case'} | ${r.passed} | ${r.failed} | ${r.durationSec}s | **${r.status}** |`
    );
  }

  const latest = history[history.length - 1];
  if (latest && Array.isArray(latest.details) && latest.details.length > 0) {
    lines.push('', `## Latest Run Breakdown (${latest.runId} — ${latest.suiteType})`, '');
    lines.push('| Item / Scenario | Result | Metric / Notes |');
    lines.push('| :--- | :---: | :--- |');
    for (const d of latest.details) {
      lines.push(`| ${d.name} | ${d.status} | ${d.summary} |`);
    }
  }

  lines.push('');
  return lines.join('\n');
}

/**
 * Appends a test execution record to test-history.json and updates TEST_EXECUTION_LOG.md.
 *
 * @param {object}  opts
 * @param {string}  opts.command    Command that produced the run (e.g. "npm test")
 * @param {string}  opts.suiteType  Human label for the suite
 * @param {'test-case'|'scenario'} [opts.unit='test-case'] What `passed`/`failed` count
 */
export function recordTestRun({ command, suiteType, unit = 'test-case', passed, failed, durationSec, details = [] }) {
  try {
    if (!fs.existsSync(REPORTS_DIR)) {
      fs.mkdirSync(REPORTS_DIR, { recursive: true });
    }

    let history = [];
    if (fs.existsSync(HISTORY_JSON)) {
      try {
        const raw = fs.readFileSync(HISTORY_JSON, 'utf8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) history = parsed;
      } catch {
        history = [];
      }
    }

    // Derive the next Run ID from the highest existing number (not array length),
    // and guarantee it is unique even if history was pruned or edited.
    const maxNum = history.reduce((max, r) => {
      const n = parseInt(String(r.runId || '').replace(/\D/g, ''), 10);
      return Number.isFinite(n) ? Math.max(max, n) : max;
    }, 0);

    const existingIds = new Set(history.map((r) => r.runId));
    let runNum = maxNum + 1;
    let runId = `RUN-${String(runNum).padStart(3, '0')}`;
    while (existingIds.has(runId)) {
      runNum += 1;
      runId = `RUN-${String(runNum).padStart(3, '0')}`;
    }

    const { branch, commit } = getGitInfo();
    const now = new Date();
    const utcTime = now.toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
    const status = failed === 0 ? 'PASS' : 'FAIL';

    const entry = {
      runId,
      timestamp: now.toISOString(),
      utcTime,
      branch,
      commit,
      command,
      suiteType,
      unit,
      passed,
      failed,
      durationSec: String(durationSec),
      status,
      details
    };

    history.push(entry);

    // Keep the machine-readable history bounded (last 200 runs).
    if (history.length > 200) {
      history = history.slice(-200);
    }

    fs.writeFileSync(HISTORY_JSON, JSON.stringify(history, null, 2), 'utf8');
    fs.writeFileSync(LOG_MD, renderMarkdownLog(history), 'utf8');
    return entry;
  } catch (err) {
    console.warn('Warning: Could not write test record:', err.message);
    return null;
  }
}
