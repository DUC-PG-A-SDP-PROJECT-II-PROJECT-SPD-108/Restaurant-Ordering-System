# មគ្គុទ្ទេសក៍ធ្វើតេស្ត — Aura Bistro ROS
### កែសម្រួលពីការណែនាំទូទៅ ឱ្យត្រូវនឹងកូដពិតរបស់គម្រោង

**Stack ពិត:** React 18 + Vite (Frontend) · Node.js + Express (Backend) · SQLite (Database)
**បញ្ជាសំខាន់:** `npm run test:unit` · `npm test` · `npm run test:load` · `npm run test:all`

---

## ០. តារាងកែតម្រូវ៖ ការណែនាំទូទៅ vs គម្រោងយើង

| ការណែនាំទូទៅ | ❌ មិនត្រូវនឹងគម្រោង | ✅ ត្រូវប្រើជំនួស |
|---|---|---|
| `flutter test` (Dart) | គម្រោងជា JavaScript | `npm run test:unit` (`node --test`) |
| Jest | គ្មានក្នុង `package.json` | `node:test` ស្តង់ដារ Node.js — គ្មាន Dependency |
| MongoDB | ប្រើ SQLite | `backend/data/restaurant.db` |
| "ចុះឈ្មោះ → ចូលគណនី" | **គ្មាន Register** — អតិថិជនទិញដោយគ្មានគណនី | "បើក Menu → បន្ថែម Cart → Checkout" |
| "បំពេញអាសយដ្ឋាន" | មានតែ Delivery | Dine-in ជ្រើសតុ · Takeaway គ្មានអាសយដ្ឋាន |
| Postman ជាភស្តុតាងសំខាន់ | យើងមាន ៥២ Automated Tests | `TEST_EXECUTION_LOG.md` ជាភស្តុតាងចម្បង · Postman គ្រាន់តែ Demo |
| "Password < ៦ តួ → Error" | **មិនមានក្នុងកូដ** (`authController` ពិនិត្យតែ មាន/គ្មាន) | កុំដាក់ក្នុងរបាយការណ៍ ឬបន្ថែម Validation ជាមុន |
| "Cart $10 + $5 = $15" | មានពន្ធ 10% + Service 5% | `$15` → ពិតជា **`$17.25`** |

---

## ១. Unit Testing — តេស្ត Function ដាច់ដោយឡែក

**គោលដៅ:** ផ្ទៀងផ្ទាត់ Logic ដោយ **មិនប៉ះ HTTP និង Database**។

**របៀបរត់:**
```bash
npm run test:unit      # → 40/40 PASS (~0.4s)
```

**Function ពិតដែលយើងតេស្ត:**

| Function | ឯកសារ | ឧទាហរណ៍ Input → Output |
|---|---|---|
| `computeTotals()` | `backend/src/lib/orderMath.js` | `{subtotal: 86.5}` → tax `8.65`, service `4.33`, total **`99.48`** |
| `computePercentDiscount()` | ដូចគ្នា | `(200, 15)` → **`30`** |
| `clampQuantity()` | ដូចគ្នា | `100` → **`99`** · `'abc'` → **`1`** |
| `computeTotals()` (edge) | ដូចគ្នា | `{subtotal:10, discountAmount:50}` → total **`0`** |
| `parseUtcDate()` | `frontend/src/utils/date.js` | `'2026-12-13 01:30:00'` → អានជា UTC |
| `formatTimeAgo()` | ដូចគ្នា | ៥ នាទីមុន → `"5 mins ago"` |

**ភស្តុតាងដាក់ក្នុងរបាយការណ៍:**
- Screenshot Terminal បង្ហាញ `# pass 40 / # fail 0`
- តារាង Input/Output (ដូចខាងលើ)
- ឯកសារ `tests/unit/orderMath.test.js` + `date.utils.test.js`

> ⚠️ **កុំចាត់ `UT-01..UT-13` ជា Unit Test** — ពួកវារត់តាម HTTP ពិត ដូច្នេះជា **Integration**។ បើគ្រូសួរ "Unit Test ឯណា?" ត្រូវបង្ហាញ `tests/unit/`។

---

## ២. Integration Testing — Frontend ↔ API ↔ Database

**គោលដៅ:** ផ្ទៀងផ្ទាត់ថា Request ពិតៗ ទៅដល់ Database ហើយត្រឡប់មកវិញត្រឹមត្រូវ។

**របៀបរត់:**
```bash
npm test               # → 52/52 PASS (បើក Server និង Test DB ស្វ័យប្រវត្តិ)
```

**ឧទាហរណ៍ពិតក្នុងគម្រោងយើង:**

| # | សកម្មភាព | លទ្ធផលរំពឹងទុក |
|---|---|---|
| 1 | `POST /api/auth/login` (`admin`/`admin123`) | `200 OK` + JWT Token + `role: "admin"` |
| 2 | `POST /api/auth/login` (password ខុស) | `401 Unauthorized` |
| 3 | `POST /api/orders` (ម្ហូបពិត ២ មុខ) | `201` និង **មាន Row ថ្មីក្នុង Table `orders`** |
| 4 | `GET /api/orders` (ជា Guest) | `200` តែ `phone` និង `address` ត្រូវលាក់ (`""`) |
| 5 | `PATCH /api/orders/:id/status` (គ្មាន Token) | `401` |
| 6 | `GET /api/staff` (Role `staff`) | `403` |
| 7 | `POST /api/bakong/generate` (`amount: 0`) | `400` "Valid payment amount required" |
| 8 | `DELETE /api/menu/:id` (ម្ហូបដែលមាន Order) | `409 Conflict` (Foreign Key) |

**ភស្តុតាង:**
- Screenshot Terminal បង្ហាញ ៥២ PASS
- `TEST_EXECUTION_LOG.md` (Run ID, Branch, Commit, Passed/Failed, Duration)
- ផ្ទាំង DB បង្ហាញ Row ថ្មី (បើប្រើ DB Browser for SQLite)
- Postman: ថត ២-៣ Request សំខាន់ជា Demo (មិនចាំបាច់ទាំង ៥២)

---

## ៣. System Testing — លំហូរពេញលេញ E2E

**គោលដៅ:** ដើរតាមលំដាប់ការងារពិត ដូចអ្នកប្រើ។

### ក. Positive Flow (ផ្លូវត្រូវ)

| ជំហាន | តួនាទី | សកម្មភាព |
|---|---|---|
| 1 | Admin | Login → Menu & Stock → បន្ថែមម្ហូប + បង្កើត Voucher |
| 2 | Customer | បើក Menu → បន្ថែម Cart → បញ្ចូល Voucher → Checkout |
| 3 | Customer | មើល Receipt → Print |
| 4 | Kitchen | Login `kitchen` → Order Receiving → `Start Cooking` → `Ready` → `Served` |
| 5 | Customer | Track Order ឃើញប្តូរដំណាក់កាល |
| 6 | Admin | Sales Reports → ចំណូលកើន → Export Excel |

> Suite 08 (`08_e2e_workflow.test.js`) រត់លំហូរនេះដោយស្វ័យប្រវត្តិ ៦ ជំហាន។

### ខ. Negative Flow (ផ្លូវខុស) — សំខាន់ខ្លាំង

| ករណី | លទ្ធផលដែលគួរកើតឡើង | ស្ថានភាពពិត |
|---|---|---|
| ចុចប៊ូតុងបញ្ជាទិញ ២ ដងលើក | គួរបង្កើត Order តែ ១ | ⚠️ **បង្កើត ២ Orders** (គ្មាន Idempotency) |
| បិទអ៊ីនធឺណិតពេល Checkout | សារជូនដំណឹង មិន Crash | បង្ហាញ Toast Error |
| បញ្ជាទិញម្ហូបដែលលុបរួច | `400` + សារ Error | `400 invalidItems` |
| កែតម្លៃ `price` ក្នុង Request | គិតតាមតម្លៃ DB | គិតតាម DB (បានកែរួច) |
| Voucher ដែលបិទដំណើរការ | បដិសេធ | `404` |
| Login Kitchen រួចចូល `/sales` | មិនឃើញ Menu | ឃើញតែ ២ Station |

**ភស្តុតាង:** Screenshot អេក្រង់ App តាម TC នីមួយៗ + Test Record តាមទម្រង់ `TC-01, TC-02...`

---

## ៤. UAT — អ្នកប្រើពិតសាកល្បង

**ឯកសារយោង:** `UAT_PLAN.md` (១៧ សេណារីយ៉ូ, តារាង Sign-off)

**របៀប:**
1. អញ្ជើញ **៣–៥ នាក់** ដែល **មិនបានសរសេរកូដ**
2. ពន្យល់ប្រព័ន្ធ ១០ នាទី — **កុំបង្ហាញរបៀបចុច**
3. ឱ្យពួកគេធ្វើតាម UAT-01…UAT-17
4. ពេលជាប់ → **កុំជួយ** សរសេរទុកជា Usability Finding
5. បំពេញ Feedback Form + ហត្ថលេខា

**សំណួរត្រូវសួរ (ជាក់ស្តែងសម្រាប់ហាងយើង):**
- តើអ្នករកម្ហូបឃើញលឿនប៉ុណ្ណា? (គិតជាវិនាទី)
- តើអ្នកយល់ពីភាពខុសគ្នា Dine-in និង Takeaway ទេ?
- តើប៊ូតុង `Call Waiter` ច្បាស់ទេ?
- តើអ្នកចង់បន្ថែមអ្វី ដើម្បីឱ្យការទិញលឿនជាងនេះ?

**ភស្តុតាង:** Feedback Form បំពេញរួច + ឈ្មោះ/ហត្ថលេខាអ្នកសាកល្បង + តារាង UAT

---

## ៥. តារាងភស្តុតាងសរុប (ដាក់ក្នុងរបាយការណ៍)

| កម្រិត | អ្នកតេស្ត | បញ្ជា | លទ្ធផល | ភស្តុតាង |
|---|---|---|---|---|
| **Unit** | Developer | `npm run test:unit` | 40/40 | Screenshot Terminal + `tests/unit/*` |
| **Integration** | Developer | `npm test` | 52/52 | `TEST_EXECUTION_LOG.md` + Postman Demo |
| **System** | Developer/Tester | `npm test` (Suite 08) + Manual | 6/6 + TC Record | Screenshot App តាម TC |
| **Performance** | Developer | `npm run test:load` | 4/4 Scenarios | តារាង RPS/p95 + `test-history.json` |
| **UAT** | អ្នកប្រើ ៣–៥ នាក់ | Manual | ១៧ សេណារីយ៉ូ | `UAT_PLAN.md` បំពេញ + Feedback Form |

---

## ៦. អ្វីដែលបន្ថែមពីការណែនាំដើម (សម្រាប់ពិន្ទុបន្ថែម)

ការណែនាំដើមមិនបាននិយាយអំពី ៤ ចំណុចនេះ តែគ្រូតែងតែសួរ៖

1. **Regression Testing** — រត់ `npm test` ឡើងវិញរាល់ពេលកែកូដ។ ភស្តុតាង៖ `TEST_EXECUTION_LOG.md` បង្ហាញ Run ច្រើន (RUN-001…RUN-012)
2. **Test Isolation** — Test ប្រើ `restaurant.test.db` ដាច់ដោយឡែក ដូច្នេះ **Database ពិតមិនត្រូវបំផ្លាញ**
3. **CI/CD** — `.github/workflows/test.yml` រត់ស្វ័យប្រវត្តិលើ GitHub
4. **Security Testing** — Suite 09៖ Price Tampering, RBAC `403`, PII Redaction, Forged JWT

---

## ៧. Known Issues (សរសេរក្នុង Defect Log)

បញ្ហាពិតដែលរកឃើញពេលតេស្ត — ការសរសេរវាចេញ បង្ហាញថាក្រុមយើងតេស្តយ៉ាងជ្រៅ៖

| ID | បញ្ហា | កម្រិត | ស្ថានភាព |
|---|---|---|---|
| BUG-005 | Cart (Frontend) និង Backend គណនាតម្លៃខុសគ្នា ១ សេន ក្នុង ១៦% នៃករណី | Medium | Open |
| BUG-006 | ចុចបញ្ជាទិញ ២ ដង បង្កើត Order ២ (គ្មាន Idempotency Key) | High | Open |
| BUG-007 | Supabase Realtime ភ្ជាប់ទៅ Project ដែលលែងមាន (DNS Error) | Low | Open |

---

## ៨. លំដាប់ធ្វើតេស្តមុនបង្ហាញគ្រូ

```bash
# ១. Unit (0.4s)
npm run test:unit

# ២. Integration + System E2E (3.5s)
npm test

# ៣. Performance (12s)
npm run test:load

# ៤. ឬមួយបញ្ជាតែម្តង
npm run test:all
```

បន្ទាប់មក ថតរូប Terminal ទាំង ៣ → ដាក់ក្នុងរបាយការណ៍ → បន្ថែម UAT Form។

---

*ឯកសារនេះកែសម្រួលពីការណែនាំទូទៅ ដើម្បីឱ្យត្រូវនឹង Stack, ឯកសារ និងចំនួន Test ពិតរបស់ Aura Bistro ROS។*
