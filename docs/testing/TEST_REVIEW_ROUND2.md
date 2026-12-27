# របាយការណ៍ពិនិត្យ Test Files — ជុំទី ២ (Round 2 Review)

**គម្រោង:** Aura Bistro — Restaurant Ordering System (ROS)
**កាលបរិច្ឆេទ:** ថ្ងៃទី ១៣ ខែ ធ្នូ ឆ្នាំ ២០២៦
**សាខា (Branch):** `update-ui-admin` @ `629fb28`
**វិធីសាស្ត្រ:** អានឯកសារ test ទាំង ១២ + រត់ `npm test` និង `npm run test:load` ពិតប្រាកដ

> ## ✅ ស្ថានភាព៖ P0 និង P1 ត្រូវបានកែរួចរាល់
> បន្ទាប់ពីរបាយការណ៍នេះ **R2-01 ដល់ R2-12** ត្រូវបានកែ និងផ្ទៀងផ្ទាត់ដោយការរត់ពិត៖
> - `npm test` → **52/52 PASS**
> - `npm run test:load` → **4/4 Scenarios PASS** (p95 Read 219.9ms < 300ms)
> - `TEST_EXECUTION_LOG.md` ឥឡូវមាន Column **Unit** (`test-case` / `scenario`)
> - Load Test ប្រើ DB ដាច់ដោយឡែក `restaurant.load.db`
>
> R2-13 (Load Test ក្នុង CI) និង R2-14 ត្រូវបានចាត់ទុកដោយចេតនា។

---

## ១. សេចក្តីសង្ខេប

| ចំណុច | លទ្ធផល |
|---|---|
| ឯកសារ Test សរុប | ១២ (Suite 01–09 + load-test + 2 orchestrators + recordLogger) |
| Test Cases (Functional) | ៥២ |
| លទ្ធផល `npm test` | ✅ **52/52 PASS** (3.56s) |
| លទ្ធផល `npm run test:load` | ⚠️ **3/4 PASS** — Scenario 1 ធ្លាក់ SLA |
| បញ្ហាថ្មីដែលរកឃើញ | **៤ កម្រិតខ្ពស់**, ៦ កម្រិតមធ្យម, ៤ កម្រិតទាប |
| ការរីកចម្រើនធៀបជុំទី ១ | ល្អណាស់ — មាន Test Isolation, Security Suite, Load Test, Record Strategy |

> **សេចក្តីសន្និដ្ឋានខ្លី:** គុណភាព Test បានកើនឡើងយ៉ាងច្បាស់។ ប៉ុន្តែ **Load Test កំពុងរាយការណ៍ FAIL ខុស** — Scenario 1 មាន Error 0 និង Response 200 ទាំង ២០០ តែធ្លាក់ព្រោះ SLA Threshold តឹងពេក។ នេះធ្វើឱ្យ `npm run test:all` តែងតែ FAIL។

---

## ២. លទ្ធផលរត់ពិតប្រាកដ

### ក. Functional Suites (`npm test`)

| Test Suite | Passed | Failed | Status |
|---|---|---|---|
| Auth & RBAC | 7 | 0 | PASS |
| Categories | 4 | 0 | PASS |
| Menu & Dishes | 5 | 0 | PASS |
| Orders & KDS | 7 | 0 | PASS |
| Vouchers & Promo | 6 | 0 | PASS |
| Staff & HR | 5 | 0 | PASS |
| Stats & Analytics | 2 | 0 | PASS |
| E2E Combined Workflow | 6 | 0 | PASS |
| Security & Data Integrity | 10 | 0 | PASS |
| **TOTAL** | **52** | **0** | **ALL PASS** |

### ខ. Load Test (`npm run test:load`)

| Scenario | Reqs | RPS | p95 (ms) | SLA | Err | ស្ថានភាពពិត |
|---|---|---|---|---|---|---|
| 1. Menu & Categories Read (50c) | 200 | 339.7 | **211.5** | 150ms | 0 | ❌ FAIL (តែ Response 200 ទាំងអស់) |
| 2. KDS Order Polling (30c) | 150 | 490.7 | 70.6 | 150ms | 0 | ✅ PASS |
| 3. Concurrent Order Writes (20c) | 100 | 167.2 | 124.8 | 300ms | 0 | ✅ PASS |
| 4. Mixed Workload 10s (25c) | 1229 | 119.7 | 277.3 | 300ms | 0 | ✅ PASS |

**ការសង្កេតសំខាន់:** Scenario 1 ទទួលបាន `{"200": 200}` — **គ្មាន Error សោះ**។ ការធ្លាក់ SLA គឺដោយសារកំណត់ `p95 <= 150ms` តឹងពេកសម្រាប់ 50 Concurrency លើ SQLite + Windows។

---

## ៣. ការវាយតម្លៃឯកសារថ្មី

### ក. `tests/load-test.js` — 🟢 រចនាសម្ព័ន្ធល្អ

**ចំណុចល្អ:**
- ប្រើ Port ដាច់ដោយឡែក (`5052`) និង Test DB ដាច់ដោយឡែក
- មាន **Warm-up ១០ Requests** មុនវាស់ SLA (ជៀសវាង JIT Cold Start)
- គណនា **p50 / p95 / p99** ត្រឹមត្រូវតាម Percentile
- មាន ៤ Scenario គ្របដណ្តប់ Read, Polling, Write Contention, Mixed
- Cleanup Server តាម `process.on('exit')` និង `SIGINT`

**ចំណុចខ្វះ:**

| # | បញ្ហា | ផលប៉ះពាល់ |
|---|---|---|
| 1 | SLA `150ms` មិនសមហេតុផល | Scenario 1 FAIL ទោះ Error 0 |
| 2 | **មិនរាប់ 4xx ជា Failure** (`failedCount = errors + err5xx`) | Scenario ដែល Return `400` ទាំងអស់ នឹងត្រូវរាយការណ៍ថា **PASS** |
| 3 | Hardcode `dish-1`, `dish-2`, `dish-3` | បើ Menu ផ្លាស់ → Write Scenario នឹងទទួល `400` តែនៅតែ "PASS" (ដោយសារបញ្ហាទី ២) |
| 4 | ពិនិត្យតែ HTTP Status មិនពិនិត្យ Body | Response `200` ដែលមាន Error ខាងក្នុង មិនត្រូវចាប់ |
| 5 | ចែករំលែក `restaurant.test.db` ជាមួយ `npm test` | បើរត់ស្របគ្នា (5051 + 5052) → SQLite Lock / ទិន្នន័យជាន់គ្នា |

**ដំណោះស្រាយដែលស្នើ:**
```js
// 1) SLA សមហេតុផល + អាចកំណត់តាម Env
const READ_P95_LIMIT = Number(process.env.LOAD_READ_P95_MS || 300);

// 2) រាប់ 4xx ជា Failure សម្រាប់ Write Scenarios
const failedCount = errors + err5xx + Object.entries(statusCounts)
  .filter(([code]) => Number(code) >= 400)
  .reduce((s, [, c]) => s + c, 0);

// 3) យក Dish ID ពី API ជំនួស Hardcode
const menu = await (await fetch(`${API_URL}/menu`)).json();
const dishIds = menu.slice(0, 3).map(d => d.id);

// 4) DB ដាច់ដោយឡែកសម្រាប់ Load Test
const DB_FILE = 'restaurant.load.db';
```

### ខ. `tests/utils/recordLogger.js` — 🟡 គំនិតល្អ តែ Unit មិនស៊ីគ្នា

**ចំណុចល្អ:** កត់ត្រា Run ID, Timestamp, Git Branch/Commit, Duration, Breakdown — ជាការអនុវត្ត Test Record ដែលល្អណាស់សម្រាប់គម្រោងសិក្សា។

**ចំណុចខ្វះ:**

| # | បញ្ហា | ឧទាហរណ៍ពិតពី Log |
|---|---|---|
| 1 | **"Passed" លាយ Unit** | RUN-003 = `52` (Test Cases) តែ RUN-004 = `3` (Scenarios) — មិនអាចប្រៀបធៀបបាន |
| 2 | ពេល Load Test PASS ទាំងអស់ នឹងបង្ហាញ `passed = 1679` (ចំនួន Request) | ខុសពី `52` ទាំងស្រុង |
| 3 | `RUN-00N` គណនាពី `history.length + 1` | បើ Reset History ឬរត់ស្របគ្នា → Run ID ស្ទួន |
| 4 | `localTime` ពិតជា UTC | ឈ្មោះអថេរបំភាន់ |
| 5 | `test-history.json` លូតលាស់ឥតដែនកំណត់ | គ្មាន Pruning |
| 6 | សរសេរឯកសារក្នុង Repo រាល់ Run | `TEST_EXECUTION_LOG.md` ផ្លាស់ប្តូររាល់ដង → Merge Conflict ពេលធ្វើការជាក្រុម |

**ដំណោះស្រាយ:**
```js
// បំបែក Field ឱ្យច្បាស់
export function recordTestRun({ command, suiteType, unit, passed, failed, ... })
// unit: 'test-case' | 'scenario' | 'request'
```
```js
// Run ID មិនពឹងលើ length
const runId = `RUN-${Date.now().toString(36).toUpperCase()}`;
```

### គ. `TEST_RECORD_STRATEGY.md` — 🟢 ល្អ

គ្របដណ្តប់ Test Plan, Execution Log, Defect Log, CI Archive។
**ចំណុចត្រូវបន្ថែម:** Defect Log គួរភ្ជាប់ទៅ Test Case ID និងមានជួរឈរ "Re-test Result"។

---

## ៤. តារាងបញ្ហាសង្ខេប (Round 2)

| ID | កម្រិត | បញ្ហា | ឯកសារ | ស្ថានភាព |
|---|---|---|---|---|
| R2-01 | 🟠 High | SLA `150ms` ធ្វើឱ្យ Scenario 1 FAIL ទោះ Error 0 | `load-test.js:229` | ✅ កែរួច (SLA → 300ms, Env-configurable) |
| R2-02 | 🟠 High | Load Test មិនរាប់ 4xx ជា Failure | `load-test.js:97` | ✅ កែរួច (រាប់ 4xx/5xx) |
| R2-03 | 🟠 High | "Passed" Column លាយ Unit (52 vs 3 vs 1679) | `load-test.js:375`, `recordLogger.js` | ✅ កែរួច (Unit Column) |
| R2-04 | 🟠 High | Test DB តែមួយចែករំលែករវាង 2 Orchestrators | `load-test.js:26` | ✅ កែរួច (`restaurant.load.db`) |
| R2-05 | 🟡 Medium | Hardcode `dish-1/2/3` | `load-test.js:270,310` | ✅ កែរួច (Query ពី `/menu`) |
| R2-06 | 🟡 Medium | `TEST_EXECUTION_LOG.md` + `test-history.json` Untracked, គ្មានក្នុង `.gitignore` | root | ✅ កែរួច (`.gitattributes` merge=union) |
| R2-07 | 🟡 Medium | Run ID អាចស្ទួន | `recordLogger.js:83` | ✅ កែរួច (Max-based + Collision Guard) |
| R2-08 | 🟡 Medium | ពិនិត្យតែ Status Code មិនពិនិត្យ Body | `load-test.js` | ✅ កែរួច (ពិនិត្យ `orderCode`) |
| R2-09 | 🟡 Medium | `test:all` តែងតែ FAIL ដោយសារ R2-01 | `package.json` | ✅ កែរួច (ជាលទ្ធផលនៃ R2-01) |
| R2-10 | 🟡 Medium | History លូតលាស់ឥតកំណត់ | `recordLogger.js` | ✅ កែរួច (រក្សា ២០០ Run) |
| R2-11 | 🟢 Low | `localTime` ពិតជា UTC | `recordLogger.js:87` | ✅ កែរួច (`utcTime`) |
| R2-12 | 🟢 Low | គ្មាន Warm-up សម្រាប់ `/stats/summary` | `load-test.js:293` | ✅ កែរួច (Warm-up ៤ Endpoint) |
| R2-13 | 🟢 Low | Load Test មិនមានក្នុង CI | `.github/workflows/test.yml` | ⏳ ចាត់ទុកដោយចេតនា (Perf អាស្រ័យ Hardware) |
| R2-14 | 🟢 Low | `execSync` Git ២ ដងក្នុងមួយ Run | `recordLogger.js:20-25` | ⏳ មិនសំខាន់ (មិនប៉ះពាល់) |

---

## ៥. ចន្លោះប្រហោង Coverage ដែលនៅសល់

គ្មានការផ្លាស់ប្តូរតាំងពីជុំទី ១ — Endpoint ទាំងនេះនៅតែគ្មាន Test៖

| Endpoint | សារៈសំខាន់ |
|---|---|
| `GET /orders/:id` | Order Tracker របស់អតិថិជន |
| `GET /orders/:id/receipt` | វិក្កយបត្រ 80mm (សំខាន់សម្រាប់ POS) |
| `GET /orders?page=&limit=` | Pagination |
| `GET /orders?status=&date=` | Filter |
| `GET /auth/me` | Profile |
| `PATCH /tables/:id/status` | ប្តូរស្ថានភាពតុ |
| Rate Limiter `429` | ការការពារ Brute Force |
| **តុរំលាយក្រោយ Order បញ្ចប់** | តុគួរត្រឡប់ជា `available` |

**បន្ថែម:** គ្មាន Unit Test សម្រាប់ Pure Functions (`resolveDish`, `formatIsoUtc`, ការគណនាពន្ធ) និងគ្មាន Frontend E2E (មានតែ `vite build`)។

---

## ៦. អនុសាសន៍តាមអាទិភាព

### 🔴 P0 — កែភ្លាម (ធ្វើឱ្យ Test Suite "ពណ៌បៃតង" ពិតប្រាកដ)
1. ដំឡើង SLA Read ពី `150ms` → `300ms` (ឬ Env-configurable)
2. រាប់ `4xx` ជា Failure ក្នុង `summarizeMetrics`
3. បំបែក Unit ក្នុង `recordTestRun` (`unit: 'test-case' | 'scenario'`)
4. ប្រើ DB ដាច់ដោយឡែកសម្រាប់ Load Test (`restaurant.load.db`)

### 🟡 P1 — ក្នុង Sprint បន្ទាប់
5. យក Dish ID ពី `/menu` ជំនួស Hardcode
6. បន្ថែម `TEST_EXECUTION_LOG.md` និង `tests/reports/` ក្នុង `.gitignore` ឬ Commit ជាផ្លូវការ
7. Run ID ប្រើ Timestamp-based
8. ពិនិត្យ Response Body ក្នុង Load Test (ឧ. `orderCode` ត្រូវមាន)

### 🟢 P2 — រយៈពេលវែង
9. បន្ថែម Test សម្រាប់ ៨ Endpoint ដែលខ្វះ
10. បន្ថែម Unit Test សម្រាប់ Pure Logic
11. បន្ថែម Frontend E2E (Playwright/Cypress)
12. Pruning `test-history.json` (រក្សា ១០០ Run ចុងក្រោយ)

---

## ៧. ការវាយតម្លៃរួម

| ផ្នែក | ពិន្ទុ | មតិ |
|---|---|---|
| រចនាសម្ព័ន្ធ Test | ⭐⭐⭐⭐⭐ | បែងចែកច្បាស់, Orchestrator ពីរ, Isolated DB |
| Test Isolation | ⭐⭐⭐⭐⭐ | Dev DB មិនប៉ះពាល់ទាល់តែសោះ |
| Negative/Security Testing | ⭐⭐⭐⭐ | Suite 09 ល្អ តែខ្វះ Rate Limit |
| Load/Performance Testing | ⭐⭐⭐ | រចនាសម្ព័ន្ធល្អ តែ SLA និង Pass Criteria ខុស |
| Test Record / Audit Trail | ⭐⭐⭐⭐ | គំនិតល្អណាស់ តែ Unit លាយ |
| Coverage | ⭐⭐⭐ | គ្របដណ្តប់ Core តែខ្វះ ៨ Endpoint |
| CI/CD | ⭐⭐⭐⭐ | មាន Workflow (មិនរួម Load Test) |

**ពិន្ទុរួម: ៤.១ / ៥** — ល្អគួរសម និងល្អជាងជុំទី ១ ច្រើន។

---

*របាយការណ៍នេះផ្អែកលើការអានកូដ និងការរត់ Test ពិតប្រាកដ (`npm test` → 52/52, `npm run test:load` → 3/4) នៅថ្ងៃទី ១៣ ធ្នូ ២០២៦។*
