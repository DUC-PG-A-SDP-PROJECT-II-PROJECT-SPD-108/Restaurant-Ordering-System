# Automated Test Execution Log

This file is automatically updated after every `npm test` or `npm run test:load` run as part of our **Test Record Strategy**.

| Run ID | Timestamp (UTC) | Branch | Commit | Suite / Command | Unit | Passed | Failed | Duration | Status |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| RUN-018 | 2026-12-27 03:27:14 UTC | `update-ui-admin` | `629fb28` | API Load Test (4 Scenarios) (`npm run test:load`) | scenario | 4 | 0 | 10.67s | **PASS** |
| RUN-017 | 2026-12-27 03:01:12 UTC | `update-ui-admin` | `629fb28` | API, E2E & Security Suites (`npm test`) | test-case | 52 | 0 | 1.15s | **PASS** |
| RUN-016 | 2026-12-27 02:49:43 UTC | `update-ui-admin` | `629fb28` | API Load Test (4 Scenarios) (`npm run test:load`) | scenario | 4 | 0 | 11.60s | **PASS** |
| RUN-015 | 2026-12-27 02:09:04 UTC | `update-ui-admin` | `629fb28` | API, E2E & Security Suites (`npm test`) | test-case | 52 | 0 | 1.36s | **PASS** |
| RUN-014 | 2026-12-27 02:07:00 UTC | `update-ui-admin` | `629fb28` | API, E2E & Security Suites (`npm test`) | test-case | 52 | 0 | 1.14s | **PASS** |
| RUN-013 | 2026-12-27 01:29:42 UTC | `update-ui-admin` | `629fb28` | API, E2E & Security Suites (`npm test`) | test-case | 52 | 0 | 1.46s | **PASS** |
| RUN-012 | 2026-12-13 02:09:18 UTC | `update-ui-admin` | `629fb28` | API Load Test (4 Scenarios) (`npm run test:load`) | scenario | 4 | 0 | 11.19s | **PASS** |
| RUN-011 | 2026-12-13 02:09:02 UTC | `update-ui-admin` | `629fb28` | API, E2E & Security Suites (`npm test`) | test-case | 52 | 0 | 1.72s | **PASS** |
| RUN-010 | 2026-12-13 02:08:23 UTC | `update-ui-admin` | `629fb28` | API, E2E & Security Suites (`npm test`) | test-case | 52 | 0 | 1.99s | **PASS** |
| RUN-009 | 2026-12-13 01:52:50 UTC | `update-ui-admin` | `629fb28` | API Load Test (4 Scenarios) (`npm run test:load`) | scenario | 4 | 0 | 12.06s | **PASS** |
| RUN-008 | 2026-12-13 01:52:30 UTC | `update-ui-admin` | `629fb28` | API, E2E & Security Suites (`npm test`) | test-case | 52 | 0 | 3.25s | **PASS** |
| RUN-007 | 2026-12-13 01:51:11 UTC | `update-ui-admin` | `629fb28` | API, E2E & Security Suites (`npm test`) | test-case | 52 | 0 | 3.40s | **PASS** |
| RUN-006 | 2026-12-13 01:50:30 UTC | `update-ui-admin` | `629fb28` | API Load Test (4 Scenarios) (`npm run test:load`) | scenario | 4 | 0 | 11.97s | **PASS** |
| RUN-005 | 2026-12-13 01:50:01 UTC | `update-ui-admin` | `629fb28` | API, E2E & Security Suites (`npm test`) | test-case | 52 | 0 | 3.20s | **PASS** |
| RUN-004 | 2026-12-13 01:44:57 UTC | `update-ui-admin` | `629fb28` | API Load Test (4 Scenarios) (`npm run test:load`) | scenario | 3 | 1 | 11.76s | **FAIL** |
| RUN-003 | 2026-12-13 01:44:28 UTC | `update-ui-admin` | `629fb28` | API, E2E & Security Suites (`npm test`) | test-case | 52 | 0 | 3.56s | **PASS** |
| RUN-002 | 2026-12-13 01:37:40 UTC | `update-ui-admin` | `629fb28` | API Load Test (4 Scenarios) (`npm run test:load`) | scenario | 3 | 1 | 11.52s | **FAIL** |
| RUN-001 | 2026-12-13 01:37:21 UTC | `update-ui-admin` | `629fb28` | API, E2E & Security Suites (`npm test`) | test-case | 52 | 0 | 2.70s | **PASS** |

## Latest Run Breakdown (RUN-018 — API Load Test (4 Scenarios))

| Item / Scenario | Result | Metric / Notes |
| :--- | :---: | :--- |
| 1. Menu & Categories Read (50c) | PASS | 200 reqs, 1158.3 RPS, p95=78.3ms (limit 300ms), err=0 |
| 2. KDS Order Polling (30c) | PASS | 150 reqs, 1436.8 RPS, p95=26.7ms (limit 200ms), err=0 |
| 3. Concurrent Order Writes (20c) | PASS | 100 reqs, 362.5 RPS, p95=62.4ms (limit 400ms), err=0 |
| 4. Mixed Workload 10s (25c) | PASS | 2630 reqs, 260.0 RPS, p95=185.2ms (limit 500ms), err=0 |
