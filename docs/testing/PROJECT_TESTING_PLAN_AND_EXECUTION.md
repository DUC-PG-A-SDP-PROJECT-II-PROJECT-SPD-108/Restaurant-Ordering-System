# 📋 ផែនការ និងរបាយការណ៍លទ្ធផល Testing ពេញលេញ (Planning, Unit, Integration & System Testing)

**ឈ្មោះគម្រោង:** Aura Bistro — Restaurant Ordering System (ROS)  
**ក្រុម:** Group 8  
**កាលបរិច្ឆេទ Test ចុងក្រោយ:** 2026-11-29 (GMT+7)  
**បរិស្ថាន Test (Environment):**
- **OS:** Windows
- **Runtime:** Node.js (ES Modules) / npm
- **Test Orchestrator:** Isolated Test Server (`tests/run-tests-with-server.js` លើ Port `5051`, `NODE_ENV=test`)
- **Frontend Tools:** Vite `v5.4.21`, React 18, Tailwind CSS
- **Isolation Policy:** គ្រប់ Automated Tests ទាំង ៩ Suites ដំណើរការលើ Database តេស្តដាច់ដោយឡែក (`restaurant.test.db` បង្កើតដោយ `tests/setup-test-db.js`) ដើម្បីការពារកុំឱ្យប៉ះពាល់ដល់ទិន្នន័យ Development/Production ពិតប្រាកដ។

---

## 📊 សង្ខេបលទ្ធផលរួម (Executive Summary)

| ប្រភេទ Testing (Test Level) | Test File / Tool | Suites | Total Cases | Pass | Fail | Duration | ស្ថានភាព |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Frontend Production Build** | `vite build` (`npm --prefix frontend run build`) | - | 166 modules | 166 | 0 | `4.78 s` | ✅ **PASS** (`722.95 kB` JS, `72.62 kB` CSS) |
| **Unit Testing (Validation & Resolvers)** | គ្របដណ្តប់ក្នុង `01`, `03`, `04`, `05`, `06`, `08`, `09` | - | 13 | **13** | **0** | *(រួមក្នុង Harness)* | ✅ **PASS** (100%) |
| **Integration Testing (API + Middleware + DB)** | `01_auth`..`07_stats` & `09_security` | 8 | 46 | **46** | **0** | *(រួមក្នុង Harness)* | ✅ **PASS** (100%) |
| **System Testing (Combined E2E + Server Boot)** | `08_e2e_workflow.test.js` + `run-tests-with-server.js` | 1 | 6 | **6** | **0** | *(រួមក្នុង Harness)* | ✅ **PASS** (100%) |
| **សរុប Automated Test Harness (`npm test`)** | **9 Test Files (`01`–`09`)** | **9** | **52** | **52** | **0** | **`1.34 s`** | 🎉 **100% ALL PASS** |

*(ចំណាំ៖ លទ្ធផល Unit-level checks ទាំង ១៣ គឺជាផ្នែកមួយនៃ ៥២ Cases ក្នុង Automated Test Harness ដោយគ្មានការរាប់ស្ទួនក្នុងតួលេខសរុប `52` ឡើយ)*

---

## 🧭 ផែនការតេស្តកម្មវិធី — Software Test Plan (STP — Chapter 13)

### ក. សំណួរស្នូលទាំង ៧ របស់ Software Test Plan (STP)

| សំណួរ STP | ចម្លើយសម្រាប់គម្រោង Aura Bistro (ROS) |
|---|---|
| **1. What shall we test?** | មុខងារ Backend REST API ទាំង ៩ Modules (`01`–`09`: Auth/RBAC, Categories, Menu, Orders/KDS, Vouchers, Staff/HR, Stats, Combined E2E, Security/Data Integrity), លំហូរ Frontend UI និង Production Build (`vite build`)។ |
| **2. How shall we test?** | ប្រើ **Black-box Testing** (ផ្ទៀងផ្ទាត់ API Input/Output & E2E Flow តាម Specification) និង **White-box Testing** (ផ្ទៀងផ្ទាត់ RBAC Middleware, Price Calculation, Foreign Key `409`, PII Redaction) តាមរយៈ `npm test` និង Manual UI Testing។ |
| **3. Hardware / Software Requirements** | Windows / Linux OS, Node.js (ES Modules), SQLite, Vite `v5.4.21`, Modern Web Browser (Chrome/Edge), Git & GitHub Actions CI (`.github/workflows/test.yml`)។ |
| **4. Where shall we test?** | តេស្តក្នុង **Clean Isolated Test Environment** (`tests/run-tests-with-server.js` ប្រើ `restaurant.test.db` លើ Port `5051`, `NODE_ENV=test`) ដាច់ដោយឡែកពី Development (`5050`) និង Production Environment។ |
| **5. Who shall test?** | **Development Testing:** សមាជិកក្រុម Group 8 (Developers/Testers)។ **Release & User Testing (Alpha/Beta/Acceptance):** ត្រួតពិនិត្យដោយក្រុមការងារ និងបង្ហាញជូនគ្រូ/អ្នកប្រើប្រាស់សាកល្បង។ |
| **6. How often shall we test? (Schedule)** | រាល់ពេលកែកូដ (Regression Testing តាម `npm test`), លើ GitHub Actions CI (`.github/workflows/test.yml`), និងមុនពេល Code/Feature Freeze។ |
| **7. How shall tests be documented?** | កត់ត្រាក្នុងឯកសារ **STP & STD** នេះ រួមមាន Test Plan, Unit/Integration/System Test Cases, Execution Results, និង Defect / Bug Tracking Log។ |

### ខ. ប្រភេទ កម្រិត និងវិធីសាស្ត្រធ្វើតេស្ត (Categories, Levels & Methods — 13.2, 13.3, 13.10)
- **Test Categories (13.2):**
  - **Black-box Testing:** តេស្តមុខងារពីខាងក្រៅតាម API Contracts និង E2E User Flows (`01`–`08` និង Manual UI)។
  - **White-box Testing:** តេស្តដោយផ្អែកលើការវិភាគកូដខាងក្នុង (Server-side Price Calculation, SQLite Foreign Key `409`, PII Redaction, RBAC Middleware ក្នុង `09_security.test.js`)។
- **Test Levels (13.3):**

| កម្រិតតេស្ត (Test Level) | ការអនុវត្តក្នុងគម្រោង Aura Bistro (ROS) |
|---|---|
| **Unit / Component Testing** | **Unit Tests ពិតប្រាកដ ៤០ Cases** លើ Pure Functions (`tests/unit/orderMath.test.js`, `date.utils.test.js` — `npm run test:unit`) + API-Level Component Checks (`UT-01`..`UT-13`) |
| **Integration Testing** | តេស្តការតភ្ជាប់ Express Routes → Middlewares (JWT/RBAC) → SQLite DB (`01`–`07`, `09`) |
| **Regression Testing** | ដំណើរការ `npm test` ឡើងវិញទាំង ៥២ Cases រាល់ពេលកែកូដ ដើម្បីធានាថាមុខងារចាស់មិនខូច |
| **System Testing** | តេស្តលំហូររួមនៃប្រព័ន្ធទាំងមូល E2E + Isolated Server Boot + Frontend Build (`08_e2e_workflow.test.js`, `vite build`) |
| **Acceptance Testing** | **Alpha/Beta & FAT/SAT:** ផ្ទៀងផ្ទាត់លក្ខខណ្ឌប្រព័ន្ធទាំងមូលជាមួយតម្រូវការអ្នកប្រើប្រាស់ (Customer, Kitchen Staff, Admin) |

- **Test Methods (13.10):**
  - **Functional Testing:** ផ្ទៀងផ្ទាត់ CRUD, 4-stage KDS order lifecycle, Voucher discount, Stats calculation។
  - **Security Testing:** ផ្ទៀងផ្ទាត់ Authentication (`401`), Authorization/RBAC (`403`), Forged JWT, Price Tampering, PII Redaction (`09_security.test.js`)។
  - **GUI & Usability Testing:** តេស្តការបង្ហាញលើ Mobile និង Desktop, Cart Sidebar, Modals, និង Track Order។

### គ. ការអនុលោមតាម Universal Design និង GDPR Compliance (13.4)
- **Universal Design (13.4.1 — Accessibility):** គាំទ្រ Multi-language UI (`LanguageContext` ខ្មែរ/អង់គ្លេស) និង Responsive Design (Mobile QR Menu + Desktop KDS/Admin)។
- **GDPR & Data Protection (13.4.2):** Guest Order Listing លាក់បាំង PII (Phone/Address Redacted), ពាក្យសម្ងាត់ Hash ដោយ `bcryptjs`, និងការពារទិន្នន័យបុគ្គលិកដោយ JWT + RBAC (`401`/`403`)។

---

## 1️⃣ Unit Testing (ការធ្វើតេស្តកម្រិតអនុគមន៍)

### ១.១ Unit Tests ពិតប្រាកដ (Pure Functions — គ្មាន Server, គ្មាន Database)

រត់ដោយ **`npm run test:unit`** (ប្រើ `node --test` ស្តង់ដាររបស់ Node.js — គ្មាន Dependency បន្ថែម, ចំណាយពេលត្រឹម **~0.4 វិនាទី**)៖

| ឯកសារ | អ្វីដែលតេស្ត | Cases |
|---|---|:---:|
| `tests/unit/orderMath.test.js` | ពន្ធ 10%, Service 5%, បញ្ចុះតម្លៃ %, Delivery Fee, Clamp Quantity, Rounding | ២៣ |
| `tests/unit/date.utils.test.js` | `parseUtcDate`, `formatTimeAgo`, `getElapsedMinutes` | ១៧ |
| **សរុប** | | **៤០** |

**ឧទាហរណ៍ Assertions ជាក់ស្តែង៖**
- `computeTotals({ subtotal: 86.5 })` → tax `8.65`, service `4.33`, total **`99.48`**
- `computeTotals({ subtotal: 10, discountAmount: 50 })` → total **`0`** (បញ្ចុះតម្លៃមិនអាចធ្វើឱ្យតម្លៃធ្លាក់ក្រោម 0)
- `computePercentDiscount(200, 15)` → **`30`**
- `clampQuantity(100)` → **`99`**, `clampQuantity('abc')` → **`1`**
- `parseUtcDate('2026-12-13 01:30:00')` → អានជា **UTC** ត្រឹមត្រូវ (សម្រាប់ SQLite)

> **ការកែសម្រួលស្ថាបត្យកម្ម:** តក្កវិជ្ជាគណនាតម្លៃត្រូវបាន Extract ចេញពី `orderController.js` ទៅជា Pure Module នៅ **`backend/src/lib/orderMath.js`** ដើម្បីឱ្យអាចតេស្តដាច់ដោយឡែកពី Express និង SQLite។ ការផ្ទៀងផ្ទាត់បន្ទាប់ពី Refactor៖ Unit **40/40** និង Integration **52/52** ឆ្លងកាត់ទាំងអស់ (គ្មាន Regression)។

### ១.២ API-Level Component Checks (UT-01 .. UT-13)

តារាងខាងក្រោមជា **Component-level checks** ដែលរត់តាម HTTP Request ពិត ហើយត្រូវរាប់បញ្ចូលក្នុង **៥២ Cases** នៃ Integration Suite (មិនរាប់ស្ទួនជាមួយ ៤០ Unit Tests ខាងលើ)៖

| ID | Module / Helper | Test Case | លទ្ធផល | Assertions ជាក់ស្តែង |
| :--- | :--- | :--- | :---: | :--- |
| **UT-01** | `Auth` | ផ្ទៀងផ្ទាត់លេខសម្ងាត់ខុស (`loginAs`) | ✅ PASS | បដិសេធដោយ `401 Unauthorized` |
| **UT-02** | `Auth` | ផ្ទៀងផ្ទាត់ Token ក្លែងក្លាយ (Forged JWT) | ✅ PASS | បដិសេធដោយ `403` |
| **UT-03** | `Categories` | Slug Mapping (`starters`, `mains`, `steaks`, `pastas`...) | ✅ PASS | ផ្ទៀងផ្ទាត់ Standard Slugs ទាំង ៦ ត្រឹមត្រូវ |
| **UT-04** | `Menu` | `dish-X` String ID Resolver & Slug Category (`pastas` -> `4`) | ✅ PASS | បង្កើត និង Toggle Stock ដោយប្រើ `dish-X` បានត្រឹមត្រូវ |
| **UT-05** | `Orders` | ផ្ទៀងផ្ទាត់ Table Number Padding (`04`) & Initial Status | ✅ PASS | Table number format ជា `"04"` និង Status `"pending"` |
| **UT-06** | `Orders` | ផ្ទៀងផ្ទាត់ Invalid Status (`"teleported"`) | ✅ PASS | បដិសេធដោយ `400 Bad Request` |
| **UT-07** | `Orders` | ផ្ទៀងផ្ទាត់ Order ដែលមាន 0 Items | ✅ PASS | បដិសេធដោយ `400 Bad Request` |
| **UT-08** | `Orders` | ផ្ទៀងផ្ទាត់ Order មានមុខម្ហូបគ្មានក្នុងប្រព័ន្ធ (Non-existent dish) | ✅ PASS | បដិសេធដោយ `400 Bad Request` |
| **UT-09** | `Pricing` | Server-side Price Calculation (ការពារ Client Price Tampering) | ✅ PASS | បដិសេធតម្លៃក្លែង `$0.01`, គណនាតាម DB (`dish-1 x3 = $58.50`) |
| **UT-10** | `Vouchers` | Voucher Validation (`AURAVIP15` -> 15% & Disabled Voucher) | ✅ PASS | សកម្មសង `200` (15%), បិទសង `404` |
| **UT-11** | `Staff` | `staff-X` String ID Resolver (`staff-1`..`staff-7`) | ✅ PASS | Update/Delete ដោយ `staff-X` ដំណើរការត្រឹមត្រូវ |
| **UT-12** | `Bakong` | Input Validation ពេល `amount: 0` (`POST /api/bakong/generate`) | ✅ PASS | បដិសេធដោយ `400 Bad Request` |
| **UT-13** | `Orders` | Duplicate Order Code De-duplication | ✅ PASS | បំប្លែង `SEC-DUP-...` ទៅ `SEC-DUP-...-472` ដោយស្វ័យប្រវត្តិ |

---

## 2️⃣ Integration Testing (ការធ្វើតេស្តការភ្ជាប់ Express API + Middleware + SQLite DB)

**Test Files:** `tests/01_auth.test.js` ដល់ `tests/07_stats_analytics.test.js` និង `tests/09_security.test.js`  
**សង្ខេប:** `8 suites` | `46 tests` | **`46 passed`** | **`0 failed`**

| Suite | Test File | ចំនួន Cases | Pass | Fail | សកម្មភាព Integration ដែលបាន Test |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **1. Auth & RBAC** | `01_auth.test.js` | 7 | 7 | 0 | Login គ្រប់ Role (`admin`, `manager`, `kitchen`, `staff`), Invalid credentials (`401`), Missing token (`401`), Staff forbidden on `/categories` (`403`) |
| **2. Categories** | `02_categories.test.js` | 4 | 4 | 0 | Fetch 6 categories, Create (`#7`), Update, និង Delete cleanup ជាមួយ SQLite DB |
| **3. Menu & Dishes** | `03_menu_dishes.test.js` | 5 | 5 | 0 | Fetch 12 dishes, Create (`dish-13`), Toggle Stock, Update price (`$29.99`), Delete cleanup |
| **4. Orders & KDS** | `04_orders_kds.test.js` | 7 | 7 | 0 | Place order (`ORD-904221`, `$63.83`), KDS Queue, Transitions (`pending` → `cooking` → `ready` → `served`), Invalid status (`400`), Empty items (`400`) |
| **5. Vouchers & Promo** | `05_vouchers.test.js` | 6 | 6 | 0 | Fetch 4 active promos, Verify `AURAVIP15`, Create `TESTPROMO16` (30% OFF), Checkout verify, Disable (`404`), Delete cleanup |
| **6. Staff & HR** | `06_staff_hr.test.js` | 5 | 5 | 0 | Fetch 6 staff (`staff-1`), Create (`waiter_4293` / `staff-7`), Login as new staff, Update rate/dutyStatus, Delete cleanup |
| **7. Stats & Analytics** | `07_stats_analytics.test.js` | 2 | 2 | 0 | `/stats/summary` (Active, Completed, Total Revenue `$63.83`) និង `/tables` (8 floor plan tables) |
| **9. Security & Integrity** | `09_security.test.js` | 10 | 10 | 0 | KDS unauthenticated (`401`) & forged token (`403`), Staff roster RBAC (`401`/`403`/Admin `200`), Price tampering block, Guest PII redaction vs Staff full view, Unknown dish (`400`), Duplicate order code |

---

## 3️⃣ System Testing (ការធ្វើតេស្តប្រព័ន្ធទាំងមូល End-to-End, Server Boot & Production Build)

**Test Files:** `tests/08_e2e_workflow.test.js`, `tests/run-tests-with-server.js`, និង `vite build`  
**សង្ខេប Automated E2E:** `1 suite` | `6 tests` | **`6 passed`** | **`0 failed`** | **Total Harness Duration:** `1.34 s`

| ID | សេណារីយ៉ូ System Test (Test Scenario) | លទ្ធផល | ទិន្នន័យ និងលទ្ធផលជាក់ស្តែង (Observed Output) |
| :--- | :--- | :---: | :--- |
| **SYS-BOOT** | Isolated DB Setup (`setup-test-db.js`) & Cold Boot Server Port `5051` | ✅ PASS | Seed 6 users, 6 categories, 12 dishes, 8 tables, 4 vouchers; `/api/health` សង `200` |
| **E2E-01** | ថតទុក Baseline Analytics (`/stats/summary`) មុនលំហូរ E2E | ✅ PASS | Baseline captured: `Completed: 1, Revenue: $63.83` |
| **E2E-02** | Admin Setup: បង្កើត Category + Dish (`$20.00`) + Voucher (`20% OFF`) | ✅ PASS | បង្កើតជោគជ័យ៖ `Category #8`, `Dish dish-14`, `Voucher E2E587` |
| **E2E-03** | Customer Verify Voucher + Bakong Validation (`0`) + Place Order | ✅ PASS | ផ្ទៀងផ្ទាត់ `E2E587`, Bakong reject `0` (`400`), Place order `E2E-5461` (`$36.80`) |
| **E2E-04** | Kitchen KDS 4-Stage Lifecycle & Customer Order Tracking | ✅ PASS | `E2E-5461` ឆ្លង `pending` → `cooking` → `ready` → `served` ត្រឹមត្រូវ |
| **E2E-05** | ផ្ទៀងផ្ទាត់ Analytics & Revenue Update ក្រោយ Order បញ្ចប់ | ✅ PASS | `Completed: 1 -> 2`, `Revenue: $63.83 -> $100.63` |
| **E2E-06** | Referential Integrity Check & Temporary Data Cleanup | ✅ PASS | លុប Dish ដែលមាន Order រួចត្រូវការពារដោយ `409 Conflict`, បិទ Dish & លុប Voucher ជោគជ័យ |
| **SYS-BUILD** | Frontend Production Build (`npm --prefix frontend run build`) | ✅ PASS | `166 modules transformed` ក្នុង `4.78 s` (`dist/index.html` `1.29 kB`, CSS `72.62 kB`, JS `722.95 kB`) |

---

## 🐛 4️⃣ កំណត់ត្រាបញ្ហា និងការដោះស្រាយ (Defects & Bug Tracking Log)

| Bug ID | បញ្ហាដែលរកឃើញ (Description) | Severity | ដំណោះស្រាយ (Resolution) | ស្ថានភាព |
| :--- | :--- | :---: | :--- | :--- |
| **BUG-01** | `package.json` មាន `test:e2e` ប៉ុន្តែខ្វះឯកសារ `tests/08_e2e_workflow.test.js` | Medium | បង្កើត `08_e2e_workflow.test.js` និងភ្ជាប់ចូល `run-all-tests.js` | ✅ **Resolved** |
| **BUG-02** | E2E cleanup ព្យាយាមលុប Dish ដែលមាន Order រួច (`409`) និងលុប Voucher ដោយ Code (`404`) | Low | កែ Test ឱ្យផ្ទៀងផ្ទាត់ `409 Conflict` (Referential Integrity) និងលុប Voucher តាម ID | ✅ **Resolved** |
| **BUG-03** | ការតេស្តមុននេះរត់លើ Dev DB ផ្ទាល់ និងខ្វះ Security/Data Integrity tests | High | បន្ថែម Isolated Test DB (`restaurant.test.db` / Port `5051`) និង Suite `09_security.test.js` | ✅ **Resolved** |
| **INFO-01** | `vite build` បង្ហាញ Chunk Size Warning (`index-BY3uXXIL.js` `722.95 kB` > `500 kB`) | Info | Build ជោគជ័យ 0 errors; អាចធ្វើ Code-splitting នាពេលអនាគត | ℹ️ **Noted** |

---

## ▶️ 5️⃣ របៀបដំណើរការ Tests ឡើងវិញ (How to Re-run)

```powershell
# 1. ដំណើរការ Automated Tests ទាំង ៩ Suites (Auto-start Isolated Server + Test DB)
npm test

# 2. ដំណើរការតែ Combined E2E System Test (ត្រូវការ Server កំពុងរត់)
npm run test:e2e

# 3. ដំណើរការតែ Security & Data Integrity Test (ត្រូវការ Server កំពុងរត់)
npm run test:security

# 4. ផ្ទៀងផ្ទាត់ Frontend Production Build
npm --prefix frontend run build
```
