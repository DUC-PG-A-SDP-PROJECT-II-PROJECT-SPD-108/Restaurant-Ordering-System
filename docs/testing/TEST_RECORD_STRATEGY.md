# យុទ្ធសាស្ត្រធ្វើតេស្ត និងកំណត់ត្រាតេស្ត (Test Strategy & Test Record)
**Project:** Restaurant Ordering System (Bistro)

---

## ១. ផ្នែកយុទ្ធសាស្ត្រធ្វើតេស្ត (Test Strategy)

### ១.១ វិសាលភាពនៃការធ្វើតេស្ត (Scope)
- **មុខងារដែលធ្វើតេស្ត (In-Scope):**
  1. ការចូលគណនី និងសិទ្ធិប្រើប្រាស់ (Auth & RBAC: Admin, Manager, Kitchen, Staff)
  2. ការមើលបញ្ជីម្ហូប និងប្រភេទម្ហូប (Customer Menu & Categories)
  3. ការបន្ថែម/សម្អាតកន្ត្រកទំនិញ (Cart, Floating Bar & Confirm Modal)
  4. ការបញ្ជាទិញ វិក្កយបត្រ និងប្រូម៉ូសិន (Checkout, Vouchers & Order Receipt Modal)
  5. ប្រព័ន្ធផ្ទះបាយ (Kitchen KDS: `Pending` ➔ `Cooking` ➔ `Ready` ➔ `Served`)
  6. របាយការណ៍លក់, ការ Print (A4 Landscape) និង Export Excel (`.xlsx`)
  7. សុវត្ថិភាព API និងការសាកល្បងសម្ពាធ (Security & Load Testing)
- **មុខងារដែលមិនទាន់ធ្វើតេស្ត (Out-of-Scope):**
  - ការទូទាត់លុយពិតប្រាកដជាមួយធនាគារ (Bakong Production Settlement) និងកម្មវិធីទូរស័ព្ទ Native Mobile App។

### ១.២ ប្រភេទនៃការធ្វើតេស្ត (Testing Levels/Types)
- **Unit / Component Testing:** តេស្តការបំបែក Admin Components និង `vite build` (`184 modules`)។
- **Integration Testing:** តេស្តការតភ្ជាប់រវាង Frontend, Express API, និង SQLite (`restaurant.test.db`)។
- **System / End-to-End (E2E) Testing:** តេស្តដំណើរការពេញពីដើមដល់ចប់ (Admin បង្កើតម្ហូប ➔ Customer កុម្ម៉ង់ ➔ Kitchen ចម្អិន ➔ Sales Report) តាម `tests/08_e2e_workflow.test.js`។
- **Security & Load Testing:** តេស្តការការពារ Token, ការបន្លំតម្លៃ (`tests/09_security.test.js`), និងសម្ពាធអ្នកប្រើច្រើន (`tests/load-test.js`)។
- **User Acceptance Testing (UAT):** តេស្តប្រើប្រាស់ផ្ទាល់លើ Web Browser (Desktop & Mobile Responsive View)។

### ១.៣ បរិយាកាស និងឧបករណ៍ (Environment & Tools)
- **ឧបករណ៍៖** Windows PC, Web Browser (Google Chrome / Microsoft Edge — Desktop & Mobile Responsive)។
- **ឧបករណ៍ជំនួយ៖** Node.js v24 Native Test Runner (`fetch` + `node:assert`), Isolated SQLite (`restaurant.test.db` លើ Port `5051`/`5052`), Vite Build, GitHub Actions CI (`.github/workflows/test.yml`)។

### ១.៤ លក្ខខណ្ឌជាប់ ឬធ្លាក់ (Pass / Fail Criteria)
- **Pass (ជាប់)៖** លទ្ធផលជាក់ស្តែងដូចគ្នានឹងលទ្ធផលរំពឹងទុក ១០០%, គ្មាន Error `5xx` ឬ `ReferenceError`, ករណីគ្មានសិទ្ធិត្រូវត្រឡប់ `401/403`, និង Automated Tests ទាំង ៥២ ករណី Pass ទាំងអស់។
- **Fail (ធ្លាក់)៖** មាន Crash, ទិន្នន័យខុស, បាត់បង់សុវត្ថិភាព, ឬ UI មិនឆ្លើយតបត្រឹមត្រូវ។

---

## ២. ផ្នែកតារាងកំណត់ត្រាការធ្វើតេស្ត (Test Record / Test Case Log)

| Test ID | មុខងារ (Feature) | ប្រភេទ | សកម្មភាពធ្វើតេស្ត (Test Steps) | លទ្ធផលរំពឹងទុក (Expected Result) | លទ្ធផលជាក់ស្តែង (Actual Result) | ស្ថានភាព | កំណត់ចំណាំ (Remarks) |
| :--- | :--- | :---: | :--- | :--- | :--- | :---: | :--- |
| **TC-01** | Login | Positive | បញ្ចូល Username & Password ត្រឹមត្រូវ (`admin`) រួចចុច Sign In | ចូលទៅកាន់ Admin Console និងទទួលបាន JWT Token | ចូលទៅ Admin Console បានជោគជ័យ | **Pass** | Automated + UAT |
| **TC-02** | Login | Negative | បញ្ចូល Password ខុស រួចចុច Sign In | បដិសេធជាមួយ HTTP `401` និងបង្ហាញសារ Error | បង្ហាញសារជូនដំណឹងមិនត្រឹមត្រូវ (`401`) | **Pass** | Automated (`01_auth`) |
| **TC-03** | Floating Cart Bar | Positive | ទុកកន្ត្រកទទេ ➔ បន្ថែមម្ហូប ១ មុខ | ពេលទទេត្រូវលាក់របារ; ពេលមានម្ហូបត្រូវបង្ហាញរបារ | បង្ហាញ/លាក់ត្រឹមត្រូវតាមលក្ខខណ្ឌ | **Pass** | UAT (`CustomerMenu`) |
| **TC-04** | Clear Cart Modal | Positive | ចុច `Clear Cart` ➔ ចុច `Cancel` ➔ ចុច `Clear Cart` ➔ បញ្ជាក់ | បើក Confirm Modal; Cancel រក្សាទំនិញ; Confirm លុបទាំងអស់ | Modal ដំណើរការត្រឹមត្រូវទាំង ២ ភាសា | **Pass** | UAT (`ConfirmModal`) |
| **TC-05** | Checkout Security | Negative | ផ្ញើ `POST /api/orders` ដោយកែតម្លៃ `price: 0.01` ឬគ្មានទំនិញ | ប្រើតម្លៃពិតពី Database; គ្មានទំនិញត្រូវបដិសេធ `400` | គិតតម្លៃពិត `$58.50` និងបដិសេធ `400` ពេលទទេ | **Pass** | Automated (`09_security`) |
| **TC-06** | Receipt Modal | Positive | ចុចបញ្ជាក់ការកុម្ម៉ង់ (Confirm Order) | បង្ហាញវិក្កយបត្រសមក្នុងអេក្រង់ និងឃើញប៊ូតុង Print/Track | បង្ហាញពេញអេក្រង់ មិនបាច់ scroll Modal ទេ | **Pass** | UAT (`OrderReceiptModal`) |
| **TC-07** | Kitchen KDS Status | Positive | ចុច `Start Cooking` លើ Order `PENDING` | Status ប្តូរទៅ `COOKING` ទាំងលើ UI និង Database | ដំបូងនៅ `PENDING` (Race condition) ➔ កែរួចប្តូរទៅ `COOKING` ជោគជ័យ | **Fail ➔ Pass** | Fixed in `de40ada` (`BUG-001`) |
| **TC-08** | KDS Authorization | Negative | ហៅ `PATCH /api/orders/:id/status` ដោយគ្មាន JWT Token | បដិសេធជាមួយ HTTP `401 Access token required` | បដិសេធ `401` ត្រឹមត្រូវ | **Pass** | Automated (`09_security`) |
| **TC-09** | Sales Report | Positive | បើក Sales Reports និងពិនិត្យ Order ដែល `cancelled` | មិនបូកលុយ Order `cancelled` ចូល Gross Sales ទេ | គណនាចំណូលត្រឹមត្រូវ | **Pass** | UAT (`AdminSalesReportTab`) |
| **TC-10** | Export Excel | Positive | ចុច `Export Excel (.xlsx)` រួចបើកក្នុង Excel | Date, Phone (`096...`), Table (`04`), Items ១ មុខ ១ បន្ទាត់ បង្ហាញស្អាត | បង្ហាញត្រឹមត្រូវ លែងចេញ `########` ឬ `9.7E+08` | **Pass** | Fixed in `de40ada` (`BUG-003`) |
| **TC-11** | Admin Split Arch | Positive | បើកទំព័រ `/admin-panel-bistro` ក្រោយបំបែក Components | បង្ហាញ Admin Dashboard ធម្មតា គ្មាន Error | ដំបូងលោត `totalRevenue is not defined` ➔ កែរួចដំណើរការធម្មតា | **Fail ➔ Pass** | Fixed in `629fb28` (`BUG-002`) |
| **TC-12** | API Load Test | Performance | រត់ `npm run test:load` (25–50 concurrent users) | គ្មាន `5xx` ឬ `SQLITE_BUSY` error (`0%` error rate) | ០ errors ក្នុង 1,728 requests (KDS p95: `52.9ms`) | **Pass** | Automated (`load-test.js`) |

---

## ៣. កំណត់ត្រាកំហុស និងការកែសម្រួល (Defect / Bug Fix Record)

| Bug ID | Module | ការពិពណ៌នាបញ្ហា (Description) | កម្រិត (Severity) | Fix Commit | ស្ថានភាព (Status) |
| :--- | :--- | :--- | :---: | :---: | :---: |
| **BUG-001** | Kitchen KDS | Status ត្រឡប់ទៅ `PENDING` វិញពេលចុច `Start Cooking` ដោយសារ Race Condition | High | `de40ada` | Verified |
| **BUG-002** | Admin Console | `ReferenceError: totalRevenue is not defined` ក្រោយបំបែក Component | Critical | `629fb28` | Verified |
| **BUG-003** | Sales Export | Export CSV បង្ហាញ `########` លើ Date និង `9.7E+08` លើលេខទូរស័ព្ទ | Medium | `de40ada` | Verified |
| **BUG-004** | Menu Images | Link រូបភាព Unsplash `404` ចំនួន ២ មុខបង្ហាញរូប Fallback ដូចគ្នា | Low | `de40ada` | Verified |

---

## ៤. ដំណើរការកត់ត្រាដោយស្វ័យប្រវត្តិ (Automated Test Record Logger)
- រាល់ពេលរត់ `npm test`, `npm run test:load`, ឬ `npm run test:all` កម្មវិធី [`tests/utils/recordLogger.js`](./tests/utils/recordLogger.js) នឹងកត់ត្រាលទ្ធផលដោយស្វ័យប្រវត្តិ (Run ID, Timestamp, Branch, Commit Hash, Passed/Failed, Duration) ចូលក្នុង៖
  - [`TEST_EXECUTION_LOG.md`](./TEST_EXECUTION_LOG.md) *(តារាង Markdown)*
  - [`tests/reports/test-history.json`](./tests/reports/test-history.json) *(ទិន្នន័យ JSON History)*
- រាល់ Automated Tests ត្រូវរត់លើ `restaurant.test.db` (`NODE_ENV=test`) ដើម្បីការពារទិន្នន័យពិត `restaurant.db`។

### ក. ឯកតានៃការរាប់ (Counting Unit)
ដើម្បីកុំឱ្យលទ្ធផលច្រឡំគ្នា រាល់កំណត់ត្រាមាន Column **`Unit`**៖

| Unit | អត្ថន័យ | ឧទាហរណ៍ |
| :---: | :--- | :--- |
| `test-case` | ចំនួន Test Case ក្នុង Functional Suites | `npm test` → 52 |
| `scenario` | ចំនួន Scenario ក្នុង Load Test | `npm run test:load` → 4 |

### ខ. ការកំណត់ SLA នៃ Load Test (Environment Variables)
Load Test អាចប្តូរ Threshold បានដោយមិនកែកូដ (សមស្របសម្រាប់ CI យឺត ឬ Machine លឿន)៖

| Variable | Default | Scenario |
| :--- | :---: | :--- |
| `LOAD_READ_P95_MS` | `300` | Menu & Categories Read (50c) |
| `LOAD_POLL_P95_MS` | `200` | KDS Order Polling (30c) |
| `LOAD_WRITE_P95_MS` | `400` | Concurrent Order Writes (20c) |
| `LOAD_MIXED_P95_MS` | `500` | Mixed Workload 10s (25c) |

```bash
# ឧទាហរណ៍៖ បង្កើន Threshold លើ CI យឺត
LOAD_READ_P95_MS=500 npm run test:load
```

> **ចំណាំ:** Scenario ត្រូវបានចាត់ថា **FAIL** បើ (១) មាន Response `4xx`/`5xx` ឬ (២) `p95` លើសកំណត់។ Load Test ប្រើ Database ដាច់ដោយឡែក `restaurant.load.db` (Port `5052`) ដូច្នេះមិនប៉ះពាល់ `restaurant.test.db` (Port `5051`) ឡើយ។
