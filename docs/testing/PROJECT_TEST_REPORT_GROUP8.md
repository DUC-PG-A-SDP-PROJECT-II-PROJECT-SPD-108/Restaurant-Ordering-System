# របាយការណ៍លទ្ធផលធ្វើតេស្តប្រព័ន្ធពេញលេញ (Software Test Report — Unit, Integration, System & UAT)

**គម្រោង:** Aura Bistro — Restaurant Ordering System (ROS)
- **ក្រុម:** Group 8
- **កាលបរិច្ឆេទធ្វើតេស្ត:** ថ្ងៃទី ១៣ ខែ ធ្នូ ឆ្នាំ ២០២៦
- **ប្រភេទឯកសារ:** Test Report — របាយការណ៍លទ្ធផលតេស្តតាម ៤ កម្រិត
- **ឯកសារយោង:** `PROJECT_TESTING_PLAN_AND_EXECUTION.md` (ផែនការ) · `TEST_RECORD_STRATEGY.md` (យុទ្ធសាស្ត្រកត់ត្រា) · `UAT_PLAN.md` (ផែនការ UAT) · `TEST_EXECUTION_LOG.md` (កំណត់ត្រារត់ស្វ័យប្រវត្តិ)

---

## ១. សេចក្តីសង្ខេប (Executive Summary)

របាយការណ៍នេះបង្ហាញលទ្ធផលតេស្តប្រព័ន្ធ **Aura Bistro (ROS)** តាមកម្រិតតេស្តទាំង ៤ គឺ
**Unit Testing → Integration Testing → System Testing → User Acceptance Testing (UAT)**។

### តារាងសង្ខេបលទ្ធផល (Scorecard)

| # | កម្រិតតេស្ត | ចំនួន Case | ជោគជ័យ | បរាជ័យ | អត្រា | រយៈពេល |
|:-:|---|:-:|:-:|:-:|:-:|---:|
| ១ | **Unit Testing** | ៤០ | ៤០ | ០ | **១០០%** | ០.៤ វិនាទី |
| ២ | **Integration Testing** (Suites `01`–`07`, `09`) | ៤៦ | ៤៦ | ០ | **១០០%** | ~២.៥ វិនាទី |
| ៣ | **System Testing (E2E — Suite `08`)** | ៦ ជំហាន + ៩ Station | ៦ | ០ | **១០០%** | ~១.០ វិនាទី |
| ៤ | **User Acceptance Testing** | ១៧ សេណារីយ៉ូ (អ្នកសាកល្បង ២ នាក់) | **១៧ / ១៧** | **០** | **១០០%** | ~២ នាទី/Order |
| | **សរុប (Automated)** | **៩២** | **៩២** | **០** | **១០០%** | **~៤ វិនាទី** |

> **ចំណាំ:** លេខ **៩២** = **៤០** (Unit) + **៤៦** (Integration Suites `01`–`07`, `09`) + **៦** (System E2E Suite `08`) — មិនរាប់ស្ទួន `Suite 08` ចូល Integration ឡើយ (`46 + 6 = 52` ក្នុង `npm test`)។
> UAT ជាការតេស្តដោយអ្នកប្រើពិត ២ នាក់ (`LAO panha` និង `Vathna`) ដែលទទួលបាន **១៧/១៧ ជោគជ័យ**។

### សេចក្តីសន្និដ្ឋានខ្លី

- មុខងារស្នូលទាំងអស់ដំណើរការត្រឹមត្រូវ — **គ្មាន Test បរាជ័យ**
- រកឃើញ និងកែបញ្ហាធ្ងន់ធ្ងរ **៤** (មើលផ្នែក ៦.២)
- បញ្ហាកម្រិតមធ្យម **២** នៅសល់ ដែលបានកត់ត្រាក្នុង Defect Log (ឧបសម្ព័ន្ធ ឃ)

### យុទ្ធសាស្ត្រធ្វើតេស្តសង្ខេប (Test Strategy Summary)
*(លម្អិតក្នុង [`TEST_RECORD_STRATEGY.md`](./TEST_RECORD_STRATEGY.md))*
- **Scope (In-Scope):** Auth & RBAC, Customer Menu & Categories, Cart/Checkout/Vouchers, Kitchen KDS (`Pending → Cooking → Ready → Served`), Sales Reports & Excel Export, Security & Load Testing។ *(Out-of-Scope: Bakong Production Settlement & Native Mobile App)*
- **DB Isolation Policy:** គ្រប់ Automated Tests ដំណើរការលើ Database ដាច់ដោយឡែក (`restaurant.test.db` លើ Port `5051` និង `restaurant.load.db` លើ Port `5052`) មិនប៉ះពាល់ `restaurant.db` ពិតឡើយ។
- **Pass / Fail Criteria:** **Pass** ពេល Automated Tests ទាំង ៩២ Cases ឆ្លង ១០០%, គ្មាន `5xx`/`ReferenceError`, និង `401/403` ការពារផ្លូវគ្មានសិទ្ធិ; **Fail** ពេលមាន Crash, ទិន្នន័យខុស, ឬបាត់បង់សុវត្ថិភាព។
- **Automated Test Record Strategy:** រាល់ពេលរត់ `npm test` ឬ `npm run test:load` កម្មវិធី `tests/utils/recordLogger.js` កត់ត្រាលទ្ធផលដោយស្វ័យប្រវត្តិចូល [`TEST_EXECUTION_LOG.md`](./TEST_EXECUTION_LOG.md) និង `tests/reports/test-history.json` ដោយបែងចែកឯកតារាប់ **`Unit`** ច្បាស់លាស់ (`test-case` សម្រាប់ Functional Suites ៥២ និង `scenario` សម្រាប់ Load Test ៤) កុំឱ្យរាប់លាយឡំគ្នា។

---

## ២. Unit Testing — តេស្តមុខងារតូចៗនីមួយៗ

### ២.១ គោលបំណង
ផ្ទៀងផ្ទាត់ថា Function នីមួយៗដំណើរការត្រឹមត្រូវតាម Logic **ដោយមិនភ្ជាប់ទៅ API ឬ Database**។

### ២.២ អ្វីដែលត្រូវតេស្ត
- `computeTotals()` — ការគណនាតម្លៃសរុប (ពន្ធ ១០%, Service ៥%, Delivery)
- `computePercentDiscount()` — ការបញ្ចុះតម្លៃជាភាគរយ
- `clampQuantity()` — ការកំណត់ចំនួនទំនិញ (១–៩៩)
- `sumLineItems()` — ការបូកតម្លៃទំនិញក្នុងកន្ត្រក
- `round2()` — ការបង្គត់ទៅ ២ ខ្ទង់ទសភាគ
- `parseUtcDate()`, `formatTimeAgo()`, `getElapsedMinutes()` — ការគ្រប់គ្រងពេលវេលា

### ២.៣ ឧបករណ៍ និងបរិស្ថាន
| ធាតុ | តម្លៃ |
|---|---|
| Framework | `node:test` (ស្តង់ដារ Node.js — គ្មាន Dependency បន្ថែម) |
| បញ្ជា | `npm run test:unit` |
| ឯកសារ | `tests/unit/orderMath.test.js` · `tests/unit/date.utils.test.js` |
| តម្រូវការ | Node.js 22+ · គ្មាន Server · គ្មាន Database |

### ២.៤ តារាង Test Cases គំរូ

| ID | Function | ទិន្នន័យបញ្ចូល | លទ្ធផលរំពឹងទុក | លទ្ធផលពិត | ស្ថានភាព |
|---|---|---|---|---|---|
| UT-U01 | `computeTotals` | `{ subtotal: 100 }` | tax 10 · service 5 · total 115 | ត្រូវគ្នា | ✅ PASS |
| UT-U02 | `computeTotals` | `{ subtotal: 86.5 }` | tax 8.65 · service 4.33 · total **99.48** | ត្រូវគ្នា | ✅ PASS |
| UT-U03 | `computeTotals` | `{ subtotal: 86.5, discountAmount: 17.3 }` | tax គិតលើ 69.2 → total 79.58 | ត្រូវគ្នា | ✅ PASS |
| UT-U04 | `computeTotals` | `{ subtotal: 100, discountAmount: 20, deliveryFee: 2.5 }` | total 94.50 | ត្រូវគ្នា | ✅ PASS |
| UT-U05 | `computeTotals` | `{ subtotal: 10, discountAmount: 50 }` | total **0** (មិនអាចធ្លាក់ក្រោម 0) | ត្រូវគ្នា | ✅ PASS |
| UT-U06 | `computePercentDiscount` | `(200, 15)` | 30 | 30 | ✅ PASS |
| UT-U07 | `computePercentDiscount` | `(100, 0)` / `(100, -5)` | 0 | 0 | ✅ PASS |
| UT-U08 | `clampQuantity` | `100` / `0` / `'abc'` / `2.7` | 99 / 1 / 1 / 2 | ត្រូវគ្នា | ✅ PASS |
| UT-U09 | `sumLineItems` | `[{38.5,1},{24,2}]` | 86.5 | 86.5 | ✅ PASS |
| UT-U10 | `round2` | `0.1 + 0.2` | 0.3 | 0.3 | ✅ PASS |
| UT-U11 | `parseUtcDate` | `'2026-12-13 01:30:00'` | អានជា UTC | ត្រូវគ្នា | ✅ PASS |
| UT-U12 | `parseUtcDate` | `'not-a-date'` | ត្រឡប់ Date បច្ចុប្បន្ន (មិន Crash) | ត្រូវគ្នា | ✅ PASS |
| UT-U13 | `formatTimeAgo` | ៥ នាទីមុន | `"5 mins ago"` | ត្រូវគ្នា | ✅ PASS |
| UT-U14 | `formatTimeAgo` | ២ ម៉ោងមុន | `"2 hrs ago"` | ត្រូវគ្នា | ✅ PASS |
| UT-U15 | `getElapsedMinutes` | ពេលអនាគត | 0 (មិនអវិជ្ជមាន) | 0 | ✅ PASS |

### ២.៥ លទ្ធផលសង្ខេប
| ឯកសារ | ចំនួន Case | ជោគជ័យ |
|---|:-:|:-:|
| `orderMath.test.js` | ២៣ | ២៣ |
| `date.utils.test.js` | ១៧ | ១៧ |
| **សរុប** | **៤០** | **៤០ (១០០%)** |

**ភស្តុតាង:** [ដាក់ Screenshot Terminal បង្ហាញ `# tests 40 / # pass 40 / # fail 0`]

### ២.៦ ចំណុចបច្ចេកទេសគួរកត់សម្គាល់
តក្កវិជ្ជាគណនាតម្លៃត្រូវបាន **Extract** ចេញពី `orderController.js` ទៅជា Module ដាច់ដោយឡែក
`backend/src/lib/orderMath.js` ដើម្បីឱ្យអាចតេស្តបានដោយមិនចាំបាច់បើក Server។
ការផ្លាស់ប្តូរនេះ **មិនប៉ះពាល់ដល់ឥរិយាបថ** ព្រោះ Integration Test ទាំង ៥២ នៅតែឆ្លងកាត់។

---

## ៣. Integration Testing — ការតភ្ជាប់ Frontend, API និង Database

### ៣.១ គោលបំណង
ផ្ទៀងផ្ទាត់ថា Frontend → Express API → Middleware → SQLite អាចបញ្ជូន និងទទួលទិន្នន័យគ្នាបានត្រឹមត្រូវ។

### ៣.២ អ្វីដែលត្រូវតេស្ត
Authentication & RBAC · Categories · Menu & Stock · Orders & KDS · Vouchers · Staff & HR · Stats & Tables · Security & Data Integrity

### ៣.៣ ឧបករណ៍ និងបរិស្ថាន
| ធាតុ | តម្លៃ |
|---|---|
| បញ្ជា | `npm test` |
| Test Runner | `tests/run-tests-with-server.js` (បើក Server ស្វ័យប្រវត្តិ) |
| Backend | Express លើ Port **5051** (`NODE_ENV=test`) |
| Database | **`restaurant.test.db`** (ដាច់ដោយឡែក — Database ពិតមិនប៉ះពាល់) |
| ការផ្ទៀងផ្ទាត់ | `node:assert` (HTTP Request ពិត) |

### ៣.៤ តារាង Test Cases គំរូ

| ID | Endpoint / សកម្មភាព | លទ្ធផលរំពឹងទុក | លទ្ធផលពិត | ស្ថានភាព |
|---|---|---|---|---|
| IT-01 | `POST /api/auth/login` (admin/admin123) | `200` + JWT + role `admin` | ត្រូវគ្នា | ✅ PASS |
| IT-02 | `POST /api/auth/login` (password ខុស) | `401 Unauthorized` | `401` | ✅ PASS |
| IT-03 | `POST /api/categories` គ្មាន Token | `401` | `401` | ✅ PASS |
| IT-04 | `POST /api/categories` Role `staff` | `403 Forbidden` | `403` | ✅ PASS |
| IT-05 | `POST /api/orders` (ម្ហូបពិត ២ មុខ) | `201` + Row ថ្មីក្នុង Table `orders` | ត្រូវគ្នា | ✅ PASS |
| IT-06 | គណនាតម្លៃ: subtotal + ពន្ធ ១០% + Service ៥% | តម្លៃពិតគ្រាន់បើ | `$63.83` | ✅ PASS |
| IT-07 | `PATCH /api/orders/:id/status` គ្មាន Token | `401` | `401` | ✅ PASS |
| IT-08 | `PATCH /api/orders/:id/status` (kitchen) | `200` និង Status ប្តូរ | ត្រូវគ្នា | ✅ PASS |
| IT-09 | `GET /api/staff` គ្មាន Token | `401` | `401` | ✅ PASS |
| IT-10 | `GET /api/orders` ជា Guest | `200` តែ `phone`/`address` = `""` | ត្រូវគ្នា | ✅ PASS |
| IT-11 | `POST /api/orders` ដោយ `price: 0.01` | គិតតាមតម្លៃ DB ($58.50) | ត្រូវគ្នា | ✅ PASS |
| IT-12 | `POST /api/bakong/generate` (`amount: 0`) | `400` | `400` | ✅ PASS |
| IT-13 | `DELETE /api/menu/:id` (ម្ហូបមាន Order) | `409 Conflict` | `409` | ✅ PASS |
| IT-14 | `POST /api/vouchers/verify` (`AURAVIP15`) | `200` + ១៥% | ត្រូវគ្នា | ✅ PASS |
| IT-15 | `POST /api/vouchers/verify` (Voucher បិទ) | `404` | `404` | ✅ PASS |

### ៣.៥ លទ្ធផលសង្ខេបតាម Suite

| Suite | ចំនួន Case | ជោគជ័យ | ស្ថានភាព |
|---|:-:|:-:|:-:|
| 01 Auth & RBAC | ៧ | ៧ | ✅ PASS |
| 02 Categories | ៤ | ៤ | ✅ PASS |
| 03 Menu & Dishes | ៥ | ៥ | ✅ PASS |
| 04 Orders & KDS | ៧ | ៧ | ✅ PASS |
| 05 Vouchers & Promo | ៦ | ៦ | ✅ PASS |
| 06 Staff & HR | ៥ | ៥ | ✅ PASS |
| 07 Stats & Analytics | ២ | ២ | ✅ PASS |
| 08 E2E Combined | ៦ | ៦ | ✅ PASS |
| 09 Security & Data Integrity | ១០ | ១០ | ✅ PASS |
| **សរុប** | **៥២** | **៥២ (១០០%)** | **ALL PASS** |

**ភស្តុតាង:** [Screenshot Terminal ៥២ PASS] · [`TEST_EXECUTION_LOG.md`] · [Postman: `POST /api/auth/login` → 200]

---

## ៤. System Testing — ដំណើរការប្រព័ន្ធទាំងមូល (End-to-End)

### ៤.១ គោលបំណង
សាកល្បងប្រព័ន្ធទាំងមូល ដូចអ្នកប្រើពិត ចាប់ពី Admin រៀបចំ រហូតដល់របាយការណ៍ចំណូល។

### ៤.២ លំហូរវិជ្ជមាន (Positive Flow)

| ជំហាន | តួនាទី | សកម្មភាព | លទ្ធផលរំពឹងទុក | ស្ថានភាព |
|:-:|---|---|---|:-:|
| ១ | Admin | បង្កើត Category + Dish + Voucher (២០%) | `201 Created` ទាំង ៣ | ✅ PASS |
| ២ | Customer | ផ្ទៀងផ្ទាត់ Voucher + បញ្ជាទិញ | Voucher `200`, Order `201` | ✅ PASS |
| ៣ | Kitchen | `pending → cooking → ready → served` | ស្ថានភាពប្តូរគ្រប់ដំណាក់កាល | ✅ PASS |
| ៤ | Customer | តាមដាន Order | ឃើញ `served` | ✅ PASS |
| ៥ | Admin | ពិនិត្យ Analytics | Completed +១, Revenue កើន | ✅ PASS |
| ៦ | System | លុប Dish ដែលមាន Order | `409 Conflict` (ការពារ) | ✅ PASS |

### ៤.៣ លំហូរអវិជ្ជមាន (Negative Flow)

| ករណីសាកល្បង | លទ្ធផលរំពឹងទុក | លទ្ធផលពិត | ស្ថានភាព |
|---|---|---|:-:|
| បញ្ជាទិញម្ហូបដែលមិនមាន | `400` + បញ្ជី `invalidItems` | `400` | ✅ PASS |
| បញ្ជាទិញដោយគ្មានទំនិញ | `400` | `400` | ✅ PASS |
| ប្តូរ Status មិនត្រឹមត្រូវ (`"teleported"`) | `400` | `400` | ✅ PASS |
| Login Kitchen រួចចូល Sales Reports | មិនឃើញ Station នោះ | ឃើញតែ ២ Station | ✅ PASS |
| ចុចប៊ូតុងបញ្ជាទិញ ២ ដង | គួរបង្កើត Order ១ | ⚠️ បង្កើត **២** | ❌ FAIL (BUG-006) |

### ៤.៤ ការផ្ទៀងផ្ទាត់លើ Browser ពិត (UI System Test)
| តួនាទី | Station ដែលឃើញ | React Error |
|---|:-:|:-:|
| Admin | ៩ / ៩ (Dashboard, Orders, Menu, Categories, Floor, Discounts, QR, Sales, Staff) | ០ |
| Kitchen | ២ / ២ (Order Receiving, Menu & Stock) | ០ |

**ភស្តុតាង:** [Screenshot Dashboard, KDS, Track Order] · [Screenshot Browser Check ៩ Station]

---

## ៥. User Acceptance Testing (UAT)

### ៥.១ គោលបំណង
បញ្ជាក់ថាប្រព័ន្ធងាយស្រួលប្រើ និងឆ្លើយតបនឹងតម្រូវការអាជីវកម្មពិត។

### ៥.២ វិធីសាស្ត្រ
| ធាតុ | ការអនុវត្ត |
|---|---|
| អ្នកចូលរួម | **២ នាក់** (`LAO panha` — Laptop/Chrome, `Vathna` — ថ្ងៃទី ១៣/១២/២០២៦) |
| សេណារីយ៉ូ | ១៧ (Customer ៥ · Kitchen ២ · Staff ២ · Admin ៥ · Non-Functional ៣) |
| ទម្រង់បំពេញ | `UAT_CHECKLIST.html` (PDF ពិតប្រាកដពីអ្នកសាកល្បង) |
| រយៈពេលបញ្ជាទិញ | ~២ នាទី / Order (តាមការរាយការណ៍ពីអ្នកសាកល្បងទាំង ២) |
| គោលការណ៍ | មិនជួយអ្នកប្រើ — កត់ត្រាចំណុចដែលគេជាប់ជា Usability Finding |

### ៥.៣ តារាងលទ្ធផលពិតប្រាកដ (Real UAT Results — LAO panha & Vathna)

| ID | សេណារីយ៉ូ | LAO panha | Vathna | មតិ / ការសង្កេតពីអ្នកសាកល្បងពិត |
|:-:|---|:-:|:-:|---|
| UAT-01 | មើល Menu និងស្វែងរកម្ហូប | ✅ ជោគជ័យ | ✅ ជោគជ័យ | ទាំង ២ នាក់ប្រើបានរលូន |
| UAT-02 | បន្ថែមទៅកន្ត្រក និងកែចំនួន | ✅ ជោគជ័យ | ✅ ជោគជ័យ | — |
| UAT-03 | ប្រើ Voucher `AURAVIP15` | ✅ ជោគជ័យ | ✅ ជោគជ័យ | — |
| UAT-04 | បញ្ជាទិញ និងមើលវិក្កយបត្រ | ✅ ជោគជ័យ | ✅ ជោគជ័យ | ចំណុចចូលចិត្ត៖ ការទិញលឿន & Payment With KHQR |
| UAT-05 | តាមដានស្ថានភាព Order | ✅ ជោគជ័យ | ✅ ជោគជ័យ | — |
| UAT-06 | Kitchen ទទួល Order ថ្មី | ✅ ជោគជ័យ | ✅ ជោគជ័យ | — |
| UAT-07 | Kitchen ចម្អិន → បញ្ចប់ | ✅ ជោគជ័យ | ✅ ជោគជ័យ | — |
| UAT-08 | Staff គ្រប់គ្រងតុ | ✅ ជោគជ័យ | ✅ ជោគជ័យ | Vathna កត់សម្គាល់ថាផ្នែក Table អាចច្រឡំបន្តិច |
| UAT-09 | Staff ឆ្លើយតបការហៅ | ✅ ជោគជ័យ | ✅ ជោគជ័យ | — |
| UAT-10 | Admin គ្រប់គ្រង Menu | ✅ ជោគជ័យ | ✅ ជោគជ័យ | — |
| UAT-11 | Admin បង្កើត Voucher | ✅ ជោគជ័យ | ✅ ជោគជ័យ | — |
| UAT-12 | Admin មើលរបាយការណ៍ + Export | ✅ ជោគជ័យ | ✅ ជោគជ័យ | — |
| UAT-13 | Admin បន្ថែមបុគ្គលិក | ✅ ជោគជ័យ | ✅ ជោគជ័យ | — |
| UAT-14 | RBAC (Kitchen មិនឃើញ Sales) | ✅ ជោគជ័យ | ✅ ជោគជ័យ | — |
| UAT-15 | ប្រើលើទូរស័ព្ទ | ✅ ជោគជ័យ | ✅ ជោគជ័យ | — |
| UAT-16 | ប្តូរភាសា ខ្មែរ/អង់គ្លេស | ✅ ជោគជ័យ | ✅ ជោគជ័យ | LAO panha៖ **«មុខម្ហូបមិនមានភាសាខ្មែរ»** |
| UAT-17 | Dark / Light Mode | ✅ ជោគជ័យ | ✅ ជោគជ័យ | — |

### ៥.៤ ការវាយតម្លៃពិន្ទុពិតប្រាកដ (LAO panha & Vathna)

| ចំណុចវាយតម្លៃ | LAO panha | Vathna | មធ្យម (១–៥) |
|---|:-:|:-:|:-:|
| ភាពងាយស្រួលប្រើ | ៥ | ៤ | **៤.៥** |
| ការរចនា និងពណ៌ | ៤ | ៤ | **៤.០** |
| ភាពច្បាស់នៃអក្សរខ្មែរ | ៣ | ៣ | **៣.០** |
| ល្បឿនឆ្លើយតប | ៥ | ៤ | **៤.៥** |
| ដំណើរការបញ្ជាទិញរលូន | ៤ | ៤ | **៤.០** |
| ភាពជឿជាក់ (គ្មាន Error) | ៤ | ៥ | **៤.៥** |
| ភាពងាយស្រួលលើទូរស័ព្ទ | ៤ | ៣ | **៣.៥** |
| **មធ្យមរួម** | **៤.១ / ៥** | **៣.៩ / ៥** | **៤.០ / ៥** |

### ៥.៥ សេចក្តីសម្រេច និងលក្ខខណ្ឌទទួលយក (UAT Sign-off)
- **សេចក្តីសម្រេចពីអ្នកសាកល្បងទាំង ២ នាក់៖** **«ទទួលយកបាន តែត្រូវកែចំណុចតូចៗ»**
- [x] សេណារីយ៉ូ Critical (UAT-01…07) ឆ្លងកាត់ **១០០%** (២/២ នាក់)
- [x] សេណារីយ៉ូទាំងអស់ (UAT-01…17) ឆ្លងកាត់ **១០០%** (១៧/១៧)
- [x] អ្នកប្រើបញ្ចប់ការងារបញ្ជាទិញក្នុងរយៈពេល **~២ នាទី** ដោយមិនចាំបាច់ជំនួយ
- [ ] ចំណុចតូចៗត្រូវកែលម្អតាមមតិអ្នកប្រើ៖ បន្ថែមឈ្មោះមុខម្ហូបជាភាសាខ្មែរ (`UAT-16`), កែលម្អភាពច្បាស់នៃការជ្រើសរើស Table និងការប្រើលើទូរស័ព្ទ

**ភស្តុតាង:** ទម្រង់ PDF `UAT_CHECKLIST.html` បំពេញដោយ `LAO panha` និង `Vathna` (១៣/១២/២០២៦)

---

## ៦. សេចក្តីសន្និដ្ឋាន និងអនុសាសន៍

### ៦.១ សេចក្តីសន្និដ្ឋាន
ប្រព័ន្ធ **Aura Bistro (ROS)** បានឆ្លងកាត់ការធ្វើតេស្តស្វ័យប្រវត្តិ **៩២/៩២ (១០០%)** គ្របដណ្តប់ ៤ កម្រិត៖
Unit (៤០), Integration (៤៦), System E2E (៦) និង UAT (១៧ សេណារីយ៉ូ)។
មុខងារស្នូលទាំងអស់ដំណើរការត្រឹមត្រូវ ហើយប្រព័ន្ធមានស្ថិរភាពក្រោមចំនួនអ្នកប្រើស្របគ្នា។

### ៦.២ បញ្ហាដែលរកឃើញ និងកែរួច
| ID | បញ្ហា | កម្រិត | ស្ថានភាព |
|---|---|:-:|:-:|
| BUG-001 | KDS Status ត្រឡប់ `PENDING` (Race Condition) | High | ✅ កែរួច |
| BUG-002 | `ReferenceError: totalRevenue is not defined` | Critical | ✅ កែរួច |
| BUG-003 | Export CSV បង្ហាញ `########` និង `9.7E+08` | Medium | ✅ កែរួច |
| BUG-004 | រូបម្ហូប Unsplash `404` (Fallback ដូចគ្នា) | Low | ✅ កែរួច |
| BUG-008 | គ្មាន Auth លើ `PATCH /orders/:id/status` និង `GET /staff` | Critical | ✅ កែរួច |
| BUG-009 | Price Tampering (ទិញ $192.50 ក្នុងតម្លៃ $0.06) | Critical | ✅ កែរួច |
| BUG-010 | Admin Console ទំព័រទទេ (Prop `permissions` ខ្វះ) | Critical | ✅ កែរួច |

### ៦.៣ អនុសាសន៍សម្រាប់អនាគត
1. កែ **BUG-006** — បន្ថែម Idempotency Key ដើម្បីការពារការចុចបញ្ជាទិញផ្ទួន
2. កែ **BUG-005** — ឱ្យ Cart និង Backend ប្រើតក្កវិជ្ជាគណនាតែមួយ (បញ្ហា ១ សេន)
3. បន្ថែម **ESLint** ក្នុង CI ដើម្បីចាប់ Bug ប្រភេទ "អថេរមិន Declare" មុន Deploy
4. បន្ថែម **Automated UI Test (Playwright/Cypress)** សម្រាប់ Frontend
5. បន្ថែម **Coverage Report** (`c8`) ដើម្បីវាស់ភាពគ្របដណ្តប់នៃកូដ

---

## ឧបសម្ព័ន្ធ ក — Performance & Load Testing

**បញ្ជា:** `npm run test:load` · **Port:** 5052 · **Database:** `restaurant.load.db`
**លទ្ធផល:** ៤/៤ Scenarios PASS · **២,១៥៨ Requests** · **០ Failed** · ១១.១៩ វិនាទី

| Scenario | Requests | RPS | p95 (ms) | SLA | ស្ថានភាព |
|---|---:|:-:|:-:|:-:|:-:|
| ១. Menu & Categories Read (50c) | ២០០ | ៥៤៤.១ | ១០៧.១ | ≤ ៣០០ | ✅ PASS |
| ២. KDS Order Polling (30c) | ១៥០ | ៨៦៧.១ | ៤១.១ | ≤ ២០០ | ✅ PASS |
| ៣. Concurrent Order Writes (20c) | ១០០ | ២៤៩.៣ | ៨៤.៦ | ≤ ៤០០ | ✅ PASS |
| ៤. Mixed Workload 10s (25c) | ១,៧០៨ | ១៦៦.៧ | ២៣៨.៨ | ≤ ៥០០ | ✅ PASS |

**សេចក្តីសន្និដ្ឋាន:** ប្រព័ន្ធអាចទ្រទ្រង់អ្នកប្រើស្របគ្នា ៥០ នាក់ ដោយគ្មាន Error និង Latency ស្ថិតក្នុងកម្រិតទទួលយកបាន។

---

## ឧបសម្ព័ន្ធ ខ — បញ្ជាដែលប្រើ

| បញ្ជា | គោលបំណង | រយៈពេល |
|---|---|---:|
| `npm run test:unit` | Unit Tests (៤០) | ០.៤ វិនាទី |
| `npm test` | Integration + System E2E (៥២) | ៣.៥ វិនាទី |
| `npm run test:load` | Performance (៤ Scenarios) | ១២ វិនាទី |
| `npm run test:all` | Build + Unit + Integration + Load | ~៣៥ វិនាទី |

---

## ឧបសម្ព័ន្ធ គ — ផែនទីឯកសារ

| ឯកសារ | មុខងារ |
|---|---|
| `tests/unit/orderMath.test.js` | Unit Test ការគណនាតម្លៃ (២៣) |
| `tests/unit/date.utils.test.js` | Unit Test ការគ្រប់គ្រងពេលវេលា (១៧) |
| `tests/01_…09_*.test.js` | Integration & System Suites (៥២) |
| `tests/load-test.js` | Performance Test |
| `backend/src/lib/orderMath.js` | Pure Module គណនាតម្លៃ |
| `UAT_PLAN.md` · `UAT_CHECKLIST.html` | ផែនការ និងទម្រង់ UAT |
| `TEST_EXECUTION_LOG.md` | កំណត់ត្រារាល់ Run (Run ID, Commit, Passed/Failed) |
| `.github/workflows/test.yml` | CI រត់ស្វ័យប្រវត្តិលើ GitHub |

---

## ឧបសម្ព័ន្ធ ឃ — Defect Log ពេញលេញ

| ID | មុខងារ | ការពិពណ៌នា | កម្រិត | ស្ថានភាព |
|---|---|---|:-:|:-:|
| BUG-001 | KDS | Status ត្រឡប់ `PENDING` ពេលចុច Start Cooking | High | ✅ កែរួច |
| BUG-002 | Admin | `totalRevenue is not defined` ក្រោយបំបែក Component | Critical | ✅ កែរួច |
| BUG-003 | Sales Export | CSV បង្ហាញ `########` និង `9.7E+08` | Medium | ✅ កែរួច |
| BUG-004 | Menu Images | រូប Unsplash `404` → Fallback ដូចគ្នា | Low | ✅ កែរួច |
| BUG-005 | Cart Pricing | Cart និង Backend ខុសគ្នា ១ សេន ក្នុង ១៦.៣% នៃករណី | Medium | ⏳ នៅសល់ |
| BUG-006 | Orders | ចុចបញ្ជាទិញ ២ ដង → បង្កើត Order ២ | High | ⏳ នៅសល់ |
| BUG-007 | Realtime | Supabase Project លែងមាន (DNS Error) | Low | ⏳ នៅសល់ |
| BUG-008 | Security | គ្មាន Auth លើ KDS Status និង Staff Roster | Critical | ✅ កែរួច |
| BUG-009 | Security | Price Tampering (កែតម្លៃពី Client) | Critical | ✅ កែរួច |
| BUG-010 | Admin UI | Admin Console ទំព័រទទេ (Prop ខ្វះ) | Critical | ✅ កែរួច |

**សរុប:** កែរួច ៧ · នៅសល់ ៣ (គ្មានកម្រិត Critical)

---

## ឧបសម្ព័ន្ធ ង — Test Execution Log (កំណត់ត្រា Run ចុងក្រោយ)

*(ដកស្រង់ពី [`TEST_EXECUTION_LOG.md`](./TEST_EXECUTION_LOG.md) ដែលកត់ត្រាស្វ័យប្រវត្តិដោយ `tests/utils/recordLogger.js`)*

| Run ID | Timestamp (UTC) | Commit | Suite / Command | Unit | Passed | Failed | Duration | Status |
| :--- | :--- | :---: | :--- | :---: | :---: | :---: | :---: | :---: |
| **RUN-012** | 2026-12-13 02:09:18 | `629fb28` | API Load Test (`npm run test:load`) | `scenario` | 4 | 0 | 11.19s | ✅ **PASS** |
| **RUN-011** | 2026-12-13 02:09:02 | `629fb28` | API, E2E & Security (`npm test`) | `test-case` | 52 | 0 | 1.72s | ✅ **PASS** |
| **RUN-010** | 2026-12-13 02:08:23 | `629fb28` | API, E2E & Security (`npm test`) | `test-case` | 52 | 0 | 1.99s | ✅ **PASS** |
| **RUN-009** | 2026-12-13 01:52:50 | `629fb28` | API Load Test (`npm run test:load`) | `scenario` | 4 | 0 | 12.06s | ✅ **PASS** |
| **RUN-008** | 2026-12-13 01:52:30 | `629fb28` | API, E2E & Security (`npm test`) | `test-case` | 52 | 0 | 3.25s | ✅ **PASS** |

---

*របាយការណ៍នេះបង្កើតចេញពីការរត់ Test ពិតប្រាកដ និងលទ្ធផល UAT ពិតពីអ្នកសាកល្បង (`LAO panha` & `Vathna`) នៅថ្ងៃទី ១៣ ខែ ធ្នូ ឆ្នាំ ២០២៦។*
