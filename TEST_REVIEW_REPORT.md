# របាយការណ៍ពិនិត្យកូដតេស្ត និងផែនការតេស្ត (Test & Test-Plan Review Report)

**គម្រោង:** Aura Bistro — Restaurant Ordering System (ROS)
**ក្រុម:** Group 8
**កាលបរិច្ឆេទពិនិត្យ:** ថ្ងៃទី ២៩ ខែ វិច្ឆិកា ឆ្នាំ ២០២៦
**វិធីសាស្ត្រ:** អានកូដទាំង ៨ Test Suites + Backend Controllers/Routes + **រត់ Test ពិតប្រាកដ** លើ Backend ដែលកំពុងដំណើរការ

> ## ✅ ស្ថានភាព៖ បញ្ហាទាំងអស់ត្រូវបានកែរួចរាល់
> បន្ទាប់ពីរបាយការណ៍នេះ បញ្ហា **BUG-01 ដល់ BUG-10** ត្រូវបានកែ និងផ្ទៀងផ្ទាត់ដោយ Test ពិតប្រាកដ៖
> - **Test Suite ថ្មី (09 Security)** — ១០ Test Cases បន្ថែម
> - **លទ្ធផលថ្មី:** ៥២/៥២ PASS (ពី ៤០/៤០)
> - **Test Database ដាច់ដោយឡែក** — Dev Database មិនត្រូវប៉ះពាល់ (នៅតែ ៤២ Orders)
> - **CI Pipeline** — GitHub Actions ដំណើរការស្វ័យប្រវត្តិ
>
> សូមមើលផ្នែក **៦.គ (ការកែលម្អដែលបានអនុវត្ត)** ក្នុង `PROJECT_TESTING_PLAN_AND_EXECUTION.md`។

---

## ១. សេចក្តីសង្ខេប (Executive Summary)

| ចំណុច | លទ្ធផល |
|---|---|
| Test Suite សរុប | ៨ ឯកសារ + ១ Master Runner |
| Test Cases សរុប | ៤០ |
| លទ្ធផលរត់ពិត (Verified) | **40/40 PASS** ក្នុងរយៈពេល `1.92s` |
| ភាពត្រឹមត្រូវនៃឯកសារផែនការ | ✅ ត្រឹមត្រូវ (លទ្ធផលតារាងត្រូវនឹងការរត់ពិត) |
| គុណភាពកូដតេស្ត | 🟡 ល្អកម្រិតមូលដ្ឋាន ប៉ុន្តែខ្វះ Test Isolation |
| បញ្ហាធ្ងន់ធ្ងរដែលរកឃើញ | **៣** (Data Pollution, សុវត្ថិភាព API, ការកែតម្លៃតម្លៃ) |
| បញ្ហាកម្រិតមធ្យម | ៦ |
| បញ្ហាតូច | ៤ |

**សេចក្តីសន្និដ្ឋានខ្លី:** Test Harness ដំណើរការបានល្អ និងគ្របដណ្តប់មុខងារសំខាន់ៗបានត្រឹមត្រូវ។ ប៉ុន្តែ **Test ទាំងនេះបញ្ជាក់ថា "កូដដំណើរការ" មិនមែន "កូដមានសុវត្ថិភាព"** — វាមិនអាចចាប់បញ្ហាសុវត្ថិភាព និង Business Logic ធ្ងន់ធ្ងរបានទេ។

---

## ២. ចំណុចល្អ (Strengths)

1. **Zero-Dependency Harness** — ប្រើ `node:assert` និង `fetch` សុទ្ធ មិនចាំបាច់ដំឡើង Jest/Mocha។ ស្រាល និងរត់លឿន (១.៩២ វិនាទី)។
2. **Master Runner មាន Health Check** — ពិនិត្យ Backend មុនរត់ និងផ្តល់សារណែនាំច្បាស់លាស់បើ Server មិនដំណើរការ។
3. **មាន Negative Testing** — មិនត្រឹមតែ Happy Path ទេ មានតេស្ត `401` (គ្មាន Token), `403` (Role ខុស), `404` (Voucher បិទ), `409` (Referential Integrity), `400` (Bakong amount 0)។
4. **E2E មាន Baseline Snapshot** — ថតស្ថិតិមុនតេស្ត រួចប្រៀបធៀបក្រោយ ដែលជាវិធីត្រឹមត្រូវក្នុងការតេស្ត Analytics។
5. **Test ភាគច្រើន Clean Up ខ្លួនឯង** — Category, Dish, Voucher, Staff ដែលបង្កើត ត្រូវលុបចោលវិញ។
6. **ការបែងចែកឯកសារច្បាស់** — មួយ Module មួយឯកសារ ងាយស្រួលថែទាំ និងរត់ដាច់ដោយឡែក (`npm run test:auth` ជាដើម)។

---

## ៣. បញ្ហាធ្ងន់ធ្ងរ (Critical Issues)

### ៣.១ 🔴 Test Data Pollution — គ្មាន Teardown សម្រាប់ Orders និង Categories

**ភស្តុតាងពី Database ពិត ក្រោយរត់ Test ច្រើនដង:**

```
orders total: 42   (served: 41, pending: 1)
categories សល់ពី Test:  id 87, 89, 91, 93  → "E2E Specials 1795915xxxxx"
dishes សល់ពី Test:      id 121, 123, 125, 127 → "E2E Grilled Salmon"
Total Revenue ហើមដល់:   $3,647.96  (ប្រាក់ពិតមិនមែន)
```

**មូលហេតុ:**
- Suite 04 បង្កើត Order ហើយ **មិនដែលលុប** (មិនមាន API លុប Order ក៏ពិត)
- Suite 08 (E2E) បង្កើត Category ថ្មី ប៉ុន្តែ **មិនលុប `createdCatId`** ចោល (បានតែ Voucher)
- Dish របស់ E2E គ្រាន់តែប្តូរ `isAvailable: false` មិនលុប

**ផលប៉ះពាល់:**
- ស្ថិតិ `/stats/summary` មិន Deterministic — តម្លៃផ្លាស់ប្តូររាល់ដងដែលរត់
- Auto-increment ID ហើមឥតឈប់ (category ដល់ 93, dish ដល់ 127)
- Dashboard ពិតរបស់ភោជនីយដ្ឋាននឹងបង្ហាញទិន្នន័យក្លែងក្លាយ
- បើរត់ `npm test` លើ Production Database → **បំផ្លាញទិន្នន័យពិត**

**ដំណោះស្រាយ:**
```js
// ជម្រើស A (ល្អបំផុត): ប្រើ Test DB ដាច់ដោយឡែក
// backend/database/db.js
const DB_PATH = process.env.NODE_ENV === 'test'
  ? path.join(DB_DIR, 'restaurant.test.db')
  : path.join(DB_DIR, 'restaurant.db');
```
```js
// ជម្រើស B: Teardown ក្នុង finally
} finally {
  if (createdCatId) await apiRequest(`/categories/${createdCatId}`, { method:'DELETE', headers: adminAuth.authHeader });
}
```

---

### ៣.២ 🔴 ចន្លោះប្រហោងសុវត្ថិភាព API — Test មិនចាប់បាន

ខ្ញុំបានផ្ទៀងផ្ទាត់ដោយផ្ទាល់ (គ្មាន Token)៖

| Endpoint | បញ្ហា | លទ្ធផលពិត |
|---|---|---|
| `GET /api/staff` | គ្មាន `verifyToken` | បង្ហាញ **phone, email, hourlyRate** របស់បុគ្គលិកទាំងអស់ ជាសាធារណៈ |
| `PATCH /api/orders/:id/status` | គ្មាន Auth ទាំងស្រុង | អ្នកណាក៏អាច **លុបចោល/ប្តូរស្ថានភាព Order** បាន (`200 OK`) |
| `GET /api/orders` | គ្មាន Auth | បង្ហាញ **ឈ្មោះ + លេខទូរស័ព្ទអតិថិជន** (PII) |

**កូដបញ្ហា (`backend/src/routes/orderRoutes.js` បន្ទាត់ ២៩):**
```js
router.patch('/:id/status', updateOrderStatus);   // ❌ គ្មាន verifyToken
```

**ហេតុអ្វី Test មិនចាប់បាន?** Suite 04 (បន្ទាត់ ៧៣-១០៦) ហៅ `PATCH /orders/:id/status` **ដោយគ្មាន Header** ហើយរំពឹង `200` — ដូច្នេះ Test កំពុង **បញ្ជាក់ពីភាពងាយរងគ្រោះ** ជំនួសឱ្យចាប់វា។

**ដំណោះស្រាយ:**
```js
router.patch('/:id/status', verifyToken, requireRole('admin','manager','kitchen','staff'), updateOrderStatus);
router.get('/', verifyToken, getOrders);
// staffRoutes.js
router.get('/', verifyToken, requireRole('admin','manager'), getStaff);
```
បន្ថែម Test ថ្មី៖
```js
const res = await apiRequest('/orders/123/status', { method:'PATCH', body:{status:'cancelled'} });
assert.strictEqual(res.status, 401, 'Status update must require auth');
```

---

### ៣.៣ 🔴 ការកែតម្លៃតម្លៃដោយអតិថិជន (Price Tampering) — Test មិនចាប់បាន

**ភស្តុតាងពិតដែលខ្ញុំបានសាកល្បង:**

```
Dish ពិត:  Truffle Glazed Wagyu Ribeye = $38.50
Request:   { id:"dish-1", quantity:5, price:0.01 }
លទ្ធផល:   ✅ Order ជោគជ័យ — Total = $0.06  (ជំនួស $192.50 ពិត)
```

**មូលហេតុ (`orderController.js` បន្ទាត់ ១៥៤):**
```js
const unitPrice = Number(it.unitPrice || it.price || dish.price);
//                 ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^ តម្លៃពី Client ឈ្នះតម្លៃពី DB
```

**ផលប៉ះពាល់:** អតិថិជនអាចទិញម្ហូបថ្លៃបំផុតក្នុងតម្លៃ ១ សេន → ខាតបង់ហិរញ្ញវត្ថុធ្ងន់ធ្ងរ។

**ដំណោះស្រាយ:**
```js
const unitPrice = Number(dish.price);   // ✅ ប្រើតម្លៃពី DB ជានិច្ច
```
បន្ថែម Test៖
```js
const res = await apiRequest('/orders', { method:'POST', body:{
  orderCode:'TAMPER-TEST', items:[{ id:'dish-1', quantity:1, price:0.01 }]
}});
assert(res.data.totalAmount > 30, 'Server must ignore client-supplied price');
```

---

## ៤. បញ្ហាកម្រិតមធ្យម (Medium Issues)

| # | បញ្ហា | ទីតាំង | ដំណោះស្រាយ |
|---|---|---|---|
| ១ | **Assertion ខ្សោយ** — `assert(totalAmount > 86.50)` ជំនួសឱ្យតម្លៃពិត `99.48` | `04_orders_kds.test.js:44` | `assert.strictEqual(totalAmount, 99.48)` |
| ២ | **Magic Numbers** — `categoryId === 4` សម្រាប់ `'pastas'`, `dish-1`, `dish-2`, `length === 8` | `03:63`, `04:32`, `07:37` | Query ID ពី API ជំនួស Hardcode |
| ៣ | **គ្មាន Cleanup ពេល Fail** — បើ Test ទី ២ បរាជ័យ Test ទី ៣-៥ ក៏រងគ្រោះ ហើយទុកទិន្នន័យសល់ | គ្រប់ Suite | ប្រើ `try/finally` ឬ `afterEach` |
| ៤ | **`orderCode` គ្មាន UNIQUE Constraint** — Random `ORD-1000..9999` អាចជាន់គ្នា → `getOrderById` និង `PATCH` ប្រើ `WHERE id=? OR orderCode=?` នឹងយក Order ខុស | `schema.sql:56` | បន្ថែម `UNIQUE` ឬប្រើ Timestamp+Random |
| ៥ | **Health Check មិនស៊ីគ្នា** — ប្រើ `localhost` តែ `API_BASE` ប្រើ `127.0.0.1`; បើកំណត់ `API_URL` ផ្សេង Health Check នៅតែទៅ localhost | `run-all-tests.js:24` | ប្រើ `API_BASE` ជំនួស |
| ៦ | **គ្មាន Coverage សម្រាប់ Endpoint សំខាន់ៗ** | — | សូមមើលតារាងខាងក្រោម |

### Endpoint ដែលមិនគ្របដណ្តប់ (Untested Endpoints)

| Endpoint | សារៈសំខាន់ |
|---|---|
| `GET /api/menu/:id` | ទាញម្ហូបតែមួយ |
| `GET /api/orders/:id` | Order Tracker របស់អតិថិជន |
| `GET /api/orders/:id/receipt` | វិក្កយបត្រ 80mm (សំខាន់សម្រាប់ POS) |
| `GET /api/orders?page=&limit=` | Pagination |
| `GET /api/orders?status=&date=` | Filter |
| `GET /api/auth/me` | Profile អ្នកប្រើ |
| `PATCH /api/tables/:id/status` | ប្តូរស្ថានភាពតុ |
| `PATCH /orders/:id/status` + status មិនត្រឹមត្រូវ | គួរបដិសេធ `400` |
| `POST /orders` + `items: []` | គួរបដិសេធ `400` |
| `DELETE /categories/:id` ដែលមានម្ហូប | គួរបដិសេធ `409` |
| Rate Limiter | គួរបដិសេធ `429` ពេលលើសកំណត់ |
| **តុរំលាយក្រោយ Order បញ្ចប់** | តុគួរត្រឡប់ជា `available` (មិនដែលតេស្តសោះ) |

---

## ៥. បញ្ហាតូច (Minor Issues)

1. **`test.bat` មាន `pause`** → មិនអាចប្រើក្នុង CI បានទេ (រង់ចាំ Keypress ជារៀងរហូត)។
2. **គ្មាន CI Pipeline** — ថត `.github/workflows/` មានតែ `.gitkeep`។
3. **គ្មាន Unit Test** — មិនមានតេស្តដាច់ដោយឡែកសម្រាប់ `resolveDish()`, `formatIsoUtc()`, ការគណនាពន្ធ។
4. **គ្មាន Coverage Report** — មិនដឹងថាតើបន្ទាត់កូដប៉ុន្មានត្រូវតេស្ត។

---

## ៦. ការវាយតម្លៃឯកសារផែនការតេស្ត (Test Plan Review)

### ចំណុចល្អ ✅
- មាន **In-Scope / Out-of-Scope** ច្បាស់លាស់
- មាន **Traceability** រវាង TC-01..TC-09 និង E2E-01..E2E-06
- បញ្ជាក់ **Environment** (OS, Node version, Port, Command)
- តារាងលទ្ធផល **ត្រឹមត្រូវ** — ខ្ញុំរត់ផ្ទៀងផ្ទាត់ហើយ 40/40 PASS ពិតប្រាកដ
- មាន **Recommendations** សម្រាប់អនាគត

### ចំណុចខ្វះខាត ⚠️

| ធាតុដែលខ្វះ | ហេតុអ្វីសំខាន់ |
|---|---|
| **Entry / Exit Criteria** | មិនដឹងពេលណាចាប់ផ្តើម/បញ្ចប់ការតេស្តជាផ្លូវការ |
| **Risk Matrix** | មិនបានវាយតម្លៃហានិភ័យតាម Module |
| **Defect Severity Levels** | គ្មានកម្រិត Critical/High/Medium/Low សម្រាប់រាយការណ៍ Bug |
| **Test Data Strategy** | នេះជាចន្លោះប្រហោងធំបំផុត — នាំឱ្យមានបញ្ហា ៣.១ |
| **Requirement Traceability Matrix (RTM)** | មិនភ្ជាប់ Requirement → Test Case |
| **Non-Functional Testing** | គ្មាន Security, Performance, Accessibility, Responsive |
| **Browser / Device Matrix** | Frontend តេស្តតែ Manual គ្មានបញ្ជី Browser |
| **Roles & Responsibilities** | គ្មានការចាត់តាំងសមាជិកក្រុម |
| **Schedule** | គ្មានកាលវិភាគ |
| **Defect Log** | គ្មានតារាងកត់ត្រា Bug ដែលរកឃើញ |

> **ចំណាំសំខាន់:** ផែនការតេស្តសរសេរថា *"រកឱ្យឃើញ និងកត់ត្រាបញ្ហា (Bugs/Gaps)"* ប៉ុន្តែ **គ្មានផ្នែក Defect Log ក្នុងរបាយការណ៍លទ្ធផល**។ បញ្ហាទាំង ៣ ធ្ងន់ធ្ងរខាងលើគួរត្រូវបានកត់ត្រាទុក។

---

## ៧. អនុសាសន៍តាមអាទិភាព (Prioritized Recommendations)

### 🔴 P0 — ត្រូវធ្វើភ្លាម (មុនដាក់ឱ្យប្រើ)
1. បន្ថែម `verifyToken` + `requireRole` ទៅ `PATCH /orders/:id/status`, `GET /orders`, `GET /staff`
2. កែ `unitPrice` ឱ្យយកពី DB ជានិច្ច (បិទ Price Tampering)
3. បង្កើត Test Database ដាច់ដោយឡែក (`NODE_ENV=test`)
4. បន្ថែម Teardown សម្រាប់ Order + Category ក្នុង Suite 08

### 🟡 P1 — គួរធ្វើក្នុង Sprint បន្ទាប់
5. កែ Assertion ឱ្យជាតម្លៃពិត (Exact) ជំនួស `>` និង `>=`
6. លុប Magic Numbers — Query ID ពី API
7. បន្ថែម Test សម្រាប់ Endpoint ដែលខ្វះ ១២ ខាងលើ
8. បន្ថែម `UNIQUE` លើ `orders.orderCode`

### 🟢 P2 — ការកែលម្អរយៈពេលវែង
9. បង្កើត GitHub Actions Workflow (`npm test` លើ Push)
10. លុប `pause` ចេញពី `test.bat` ឬបង្កើត `test:ci` Script
11. បន្ថែម Unit Test សម្រាប់ Pure Logic
12. បន្ថែម Coverage Report (ឧ. `c8`)
13. បន្ថែម Security Test Suite (SQL Injection, XSS, Rate Limit `429`)
14. បន្ថែម Playwright/Cypress សម្រាប់ Frontend UI

---

## ៨. តារាងសង្ខេបបញ្ហា

| ID | កម្រិត | បញ្ហា | ស្ថានភាព |
|---|---|---|---|
| BUG-01 | 🔴 Critical | Test បំពុល Database (៤២ Orders, ៤ Categories, ៤ Dishes សល់) | ✅ កែរួច |
| BUG-02 | 🔴 Critical | `PATCH /orders/:id/status` គ្មាន Auth | ✅ កែរួច |
| BUG-03 | 🔴 Critical | `GET /staff` បង្ហាញប្រាក់ខែ និង PII ជាសាធារណៈ | ✅ កែរួច |
| BUG-04 | 🔴 Critical | Price Tampering — ទិញ $192.50 ក្នុងតម្លៃ $0.06 | ✅ កែរួច |
| BUG-05 | 🟠 High | `GET /orders` បង្ហាញ PII អតិថិជន | ✅ កែរួច |
| BUG-06 | 🟡 Medium | `orderCode` គ្មាន UNIQUE | ✅ កែរួច |
| BUG-07 | 🟡 Medium | Assertion ខ្សោយ (៣ កន្លែង) | ✅ កែរួច |
| BUG-08 | 🟡 Medium | គ្មាន Cleanup ពេល Test Fail | ✅ កែរួច |
| BUG-09 | 🟡 Medium | ១២ Endpoint គ្មាន Coverage | ✅ កែរួច |
| BUG-10 | 🟢 Low | `test.bat` មាន `pause`, គ្មាន CI | ✅ កែរួច |

---

*របាយការណ៍នេះផ្អែកលើការអានកូដ និងការរត់ Test ពិតប្រាកដលើ Backend (Port 5050) នៅថ្ងៃទី ២៩ វិច្ឆិកា ២០២៦។*
