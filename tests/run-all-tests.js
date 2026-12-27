/**
 * AURA BISTRO - MASTER TEST RUNNER
 * Executes all automated test suites and produces a unified test report.
 */
import { logHeader, colors, apiRequest, API_BASE } from './test-utils.js';
import { recordTestRun } from './utils/recordLogger.js';
import { runAuthTests } from './01_auth.test.js';
import { runCategoryTests } from './02_categories.test.js';
import { runMenuTests } from './03_menu_dishes.test.js';
import { runOrderTests } from './04_orders_kds.test.js';
import { runVoucherTests } from './05_vouchers.test.js';
import { runStaffTests } from './06_staff_hr.test.js';
import { runStatsTests } from './07_stats_analytics.test.js';
import { runE2EWorkflowTests } from './08_e2e_workflow.test.js';
import { runSecurityTests } from './09_security.test.js';

async function main() {
  const startTime = Date.now();

  console.log(`${colors.cyan}${colors.bright}`);
  console.log(`╔══════════════════════════════════════════════════════════════════════════╗`);
  console.log(`║      AURA BISTRO (ROS) - AUTOMATED END-TO-END TEST HARNESS               ║`);
  console.log(`╚══════════════════════════════════════════════════════════════════════════╝${colors.reset}`);

  // 1. Check Backend Server Health
  console.log(`\n${colors.gray}Checking Backend Server on ${API_BASE}/health...${colors.reset}`);
  try {
    const health = await apiRequest('/health');
    if (!health.ok) {
      throw new Error(`Health returned HTTP ${health.status}`);
    }
    console.log(`${colors.green}✔ Backend Server is HEALTHY & RUNNING at ${API_BASE}.${colors.reset}`);
  } catch (err) {
    console.error(`\n${colors.red}${colors.bright}✖ ERROR: Backend Server is not reachable at ${API_BASE}!${colors.reset}`);
    console.error(`${colors.yellow}Run "npm test" (auto-starts an isolated test server) or start the backend manually and retry.${colors.reset}\n`);
    process.exit(1);
  }

  const testSuites = [
    { name: 'Auth & RBAC', fn: runAuthTests },
    { name: 'Categories', fn: runCategoryTests },
    { name: 'Menu & Dishes', fn: runMenuTests },
    { name: 'Orders & KDS', fn: runOrderTests },
    { name: 'Vouchers & Promo', fn: runVoucherTests },
    { name: 'Staff & HR', fn: runStaffTests },
    { name: 'Stats & Analytics', fn: runStatsTests },
    { name: 'E2E Combined Workflow', fn: runE2EWorkflowTests },
    { name: 'Security & Data Integrity', fn: runSecurityTests }
  ];

  const results = [];
  let totalPassed = 0;
  let totalFailed = 0;

  for (const suite of testSuites) {
    try {
      const res = await suite.fn();
      results.push({ name: suite.name, ...res });
      totalPassed += res.passed;
      totalFailed += res.failed;
    } catch (err) {
      console.error(`Unexpected suite error in ${suite.name}:`, err);
      results.push({ name: suite.name, passed: 0, failed: 1 });
      totalFailed += 1;
    }
  }

  const durationSec = ((Date.now() - startTime) / 1000).toFixed(2);

  // Print Summary Table
  console.log(`\n${colors.bright}================================================================${colors.reset}`);
  console.log(`${colors.bright}  AUTOMATED TEST RESULTS SUMMARY REPORT                          ${colors.reset}`);
  console.log(`${colors.bright}================================================================${colors.reset}`);
  console.log(`  ${'Test Suite'.padEnd(28)} | ${'Passed'.padEnd(8)} | ${'Failed'.padEnd(8)} | Status`);
  console.log(`  -----------------------------|----------|----------|--------`);

  for (const r of results) {
    const statusText = r.failed === 0 ? `${colors.green}PASS${colors.reset}` : `${colors.red}FAIL${colors.reset}`;
    console.log(
      `  ${r.name.padEnd(28)} | ${String(r.passed).padEnd(8)} | ${String(r.failed).padEnd(8)} | ${statusText}`
    );
  }

  console.log(`  -----------------------------|----------|----------|--------`);
  console.log(
    `  ${colors.bright}${'TOTAL'.padEnd(28)} | ${String(totalPassed).padEnd(8)} | ${String(totalFailed).padEnd(8)} | ${totalFailed === 0 ? `${colors.green}ALL PASS` : `${colors.red}FAILURES`}${colors.reset}`
  );
  console.log(`\n  ${colors.gray}Total Duration: ${durationSec}s${colors.reset}`);

  const savedRecord = recordTestRun({
    command: 'npm test',
    suiteType: 'API, E2E & Security Suites',
    unit: 'test-case',
    passed: totalPassed,
    failed: totalFailed,
    durationSec,
    details: results.map((r) => ({
      name: r.name,
      status: r.failed === 0 ? 'PASS' : 'FAIL',
      summary: `${r.passed} passed, ${r.failed} failed`
    }))
  });
  if (savedRecord) {
    console.log(`  ${colors.cyan}📝 Recorded ${savedRecord.runId} to TEST_EXECUTION_LOG.md${colors.reset}`);
  }

  if (totalFailed === 0) {
    console.log(`\n${colors.green}${colors.bright}🎉 ALL ${totalPassed} AUTOMATED TESTS COMPLETED WITH ZERO ERRORS!${colors.reset}\n`);
    process.exit(0);
  } else {
    console.log(`\n${colors.red}${colors.bright}❌ ${totalFailed} TEST(S) FAILED. Please review the logs above.${colors.reset}\n`);
    process.exit(1);
  }
}

main();
