# 📋 02. User Requirements Specification — Restaurant Ordering System

> [← 01. Architecture](../01-architecture/SYSTEM_ARCHITECTURE.md) &bull; [Project Index](../README.md) &bull; [03. Test Results →](../03-test-results/TEST_RESULTS_SUMMARY.md)

---

## ១. តួនាទីអ្នកប្រើប្រាស់ (User Roles & Access Matrix)

| តួនាទី (Role) | ការពិពណ៌នា | សិទ្ធិប្រើប្រាស់ (Permissions) |
| :--- | :--- | :--- |
| **Customer (Guest)** | អតិថិជនស្កេន QR នៅតុ ឬ Takeaway | មើល Menu, Filter/Search, Add to Cart, ប្រើ Voucher, Checkout, Print/Track Order, ហៅ Waiter |
| **Kitchen** | មេចុងភៅ និងផ្នែកផ្ទះបាយ | មើល KDS Orders, ប្តូរស្ថានភាព (`Pending` ➔ `Cooking` ➔ `Ready` ➔ `Served`), Print 80mm Kitchen Chit |
| **Staff** | បុគ្គលិករត់តុ និងគិតលុយ | មើល Floor Plan, ដោះស្រាយ Call Waiter Requests, មើល Orders (រួមទាំង `phone`/`address`), Print Bill |
| **Manager** | អ្នកគ្រប់គ្រងប្រតិបត្តិការ | សិទ្ធិដូច Staff/Kitchen + គ្រប់គ្រង Menu, Categories, Vouchers, Sales Reports, Staff Roster |
| **Admin** | ម្ចាស់ប្រព័ន្ធ / អ្នកគ្រប់គ្រងជាន់ខ្ពស់ | សិទ្ធិពេញលេញគ្រប់ Module រួមទាំងការលុបទិន្នន័យ (`DELETE /api/staff/:id`) |

---

## ២. តម្រូវការមុខងារ (Functional Requirements)

### `FR-01`: Customer Menu, Filtering & Cart Management
- **Menu Browsing:** អតិថិជនអាចស្វែងរកតាមឈ្មោះ/ការពិពណ៌នា, Filter តាម Category & Dietary (`Vegetarian`, `Spicy`, `Chef Pick`), និង Sort តាមតម្លៃ។
- **Customizing & Cart:** កែជម្រើស Spice Level / Add-ons / Note មុនបន្ថែមចូល Cart។
- **Floating Cart Bar:** បង្ហាញរបារកន្ត្រកខាងក្រោម **តែពេលមានទំនិញក្នុងកន្ត្រក (`items.length > 0`)**។
- **Clear Cart Confirmation:** ពេលចុច `Clear Cart` ត្រូវបង្ហាញ Custom Modal (`ConfirmModal.jsx`) បញ្ជាក់ជា ២ ភាសា (`km`/`en`) មុននឹងលុប។

### `FR-02`: Checkout, Promo Vouchers & Compact Receipt Modal
- **Promo Verification:** ផ្ទៀងផ្ទាត់លេខកូដ Voucher (`POST /api/vouchers/verify`) និងគណនាបញ្ចុះតម្លៃ។
- **Order Submission:** គាំទ្រ Dine-In (Table #) និង Takeaway, ទូទាត់ដោយ Cash ឬ Bakong KHQR, គណនា Subtotal + 10% VAT + 5% Service Fee នៅ Backend។
- **Order Confirmed / Receipt Modal:** បង្ហាញវិក្កយបត្រសមល្មមក្នុងអេក្រង់ (`max-height: 92vh`) ដោយមិនបាច់ scroll Modal ទាំងមូល, Scroll តែក្នុងតារាងម្ហូប, និងប៊ូតុង `Print 80mm Receipt` + `Track Order Live` ជា ២ Columns។

### `FR-03`: Kitchen Display System (KDS)
- **Order Cards:** គ្រប់ KDS Card មានកម្ពស់ថេរ (`490px`) ជាមួយបញ្ជីម្ហូបដែលអាច Scroll បាន, បង្ហាញរូបភាពម្ហូបតាមមុខនីមួយៗ, និង Header ២ ជួរ (`Print` ខាងស្តាំលើ, ពេលវេលា/Overdue នៅជួរក្រោម)។
- **Status Lifecycle:** `Pending` ➔ `Cooking` ➔ `Ready` ➔ `Served` ជាមួយ JWT authentication និងការ Sync ពេលវេលាជាក់ស្តែង (គ្មាន Race Condition)។

### `FR-04`: Admin Operations & Management
- **Dashboard:** KPIs សង្ខេប, Culinary Highlights (មាន Fallback image), Floor Plan Quick Glance។
- **Menu & Categories:** បង្កើត/កែ/លុប មុខម្ហូប និងប្រភេទម្ហូប, Toggle Out-of-Stock, រក្សា Referential Integrity (`409 Conflict` បើម្ហូបធ្លាប់មានក្នុង Order)។
- **Floor Plan & QR Cards:** មើលស្ថានភាពតុទាំង ៨, ដោះស្រាយ Bell Requests, និង Print Table QR Placards។
- **Staff & HR:** គ្រប់គ្រងបុគ្គលិក, Role, ប្រាក់ឈ្នួល, និង Duty Status (`on_duty` / `off_duty`)។

### `FR-05`: Financial Sales Reports, Print & Excel Export
- **Accurate Metrics:** ដក Order ដែល `cancelled` ចេញពីការគណនាចំណូល និង Top Selling Dishes។
- **Order Transactions Ledger:** បង្ហាញ `Date & Time`, Scrollable Table (`640px` + sticky header), ជួរ `Items` កាត់ `...` (ចុចពង្រីក ១ មុខ ១ បន្ទាត់), និង **`Full Screen`** mode (`Esc` ដើម្បីចេញ)។
- **Print Sales Report:** Print ជា **ក្រដាសផ្តេក A4 Landscape** ពណ៌ Minimal Monochrome, KPI ៤ Columns, និងម្ហូប ១ មុខ ១ បន្ទាត់។
- **Export Excel (`.xlsx`):** ទាញយក File `.xlsx` ពិតប្រាកដ ដែលរក្សាទទឹង Column (`Date` មិនចេញ `########`), Text format (`Phone` `096...` មិនចេញ `9.7E+08`), Currency `$#,##0.00`, `wrapText`, និងជួរ `TOTAL`។

### `FR-06`: Voucher & Discount Management (Admin / Manager)
- **CRUD & Activation:** `Admin` និង `Manager` អាចបង្កើត កែប្រែ លុប និងបិទ/បើក (`isActive`, `isFeatured`) កូដបញ្ចុះតម្លៃនៅក្នុង `AdminVouchersTab` (`POST/PUT/DELETE /api/vouchers`)។
- **Validation:** ភាគរយបញ្ចុះតម្លៃត្រូវស្ថិតក្នុងចន្លោះ `0–100%` និង `code` មិនអាចស្ទួនគ្នា (`UNIQUE`)។

---

## ៣. តម្រូវការមិនមែនមុខងារ (Non-Functional Requirements)

| ប្រភេទ (Category) | តម្រូវការ (Requirement) |
| :--- | :--- |
| **Security** | គ្រប់ Mutation/Staff Endpoints ត្រូវការ JWT Token + RBAC; តម្លៃម្ហូបគណនាពី Database ជានិច្ច; លាក់ `phone` & `address` ចំពោះ Guest |
| **Performance** | SQLite Indexes គ្របដណ្តប់ Query សំខាន់ៗ; Read Spike `p95 < 300ms`, KDS Polling `p95 < 200ms`, Concurrent Writes `p95 < 400ms`, Mixed Workload `p95 < 500ms` (ស្របតាម `tests/load-test.js` SLA) ជាមួយ `0%` Error Rate |
| **Usability & i18n** | គាំទ្រ ២ ភាសា (ខ្មែរ / អង់គ្លេស), Light / Dark Mode, និង Responsive Layout (Mobile, Tablet, Desktop) |
| **Maintainability** | Frontend Admin Console ប្រើ Split Architecture (`features/admin/tabs/`) ងាយថែទាំ និង Lazy-load `.xlsx` library |
| **Testability** | មាន Automated Test Suite (52 Tests), Unit Tests (40 Tests), Load Test, Isolated `restaurant.test.db`, និង Automated Test Record Logger |
| **Compatibility** | ដំណើរការរលូនលើ Chrome, Edge, និង Safari ជំនាន់ថ្មី ទាំងលើ Mobile (iOS/Android), Tablet និង Desktop |
| **Reliability** | គ្មាន Data Loss ពេល Refresh (រក្សា Cart/Session ក្នុង `localStorage` និង Orders ក្នុង SQLite WAL) · Order មិនចាត់ចែងស្ថានភាពខុស |
| **Accessibility** | អក្សរខ្មែរនិងអង់គ្លេសច្បាស់ (Noto Sans Khmer / Inter), កម្រិតពណ៌ផ្ទុយគ្នាគ្រប់គ្រាន់ទាំង Light និង Dark Mode |
| **Data Integrity** | Foreign Key Protection (`409 Conflict` ពេលលុបម្ហូប/ប្រភេទដែលជាប់ក្នុង Order), `orderCode` UNIQUE, តម្លៃគណនាតែមួយកន្លែងតាម `orderMath.js` |

---

## ៤. ភាគីពាក់ព័ន្ធ និងបុគ្គលិកលក្ខណៈអ្នកប្រើ (Stakeholders & Personas)

| តួនាទី (Persona) | គោលដៅចម្បង (Goals) | បញ្ហាដែលជួបប្រទះមុនប្រើប្រព័ន្ធ (Pain Points) |
| :--- | :--- | :--- |
| **Customer (Guest)** | កុម្ម៉ង់ម្ហូបលឿនតាមទូរស័ព្ទ ប្រើ Promo Code និងតាមដានថាមុខម្ហូបជិតរួចឬនៅ | រង់ចាំបុគ្គលិកយូរ, ពិបាកដឹងតម្លៃសរុបក្រោយបញ្ចុះតម្លៃ, មិនដឹងស្ថានភាពម្ហូបក្នុងផ្ទះបាយ |
| **Kitchen Chef** | ទទួល Order ថ្មីភ្លាមៗ ដឹងច្បាស់ពី Spice Level / Notes និង Print វិក្កយបត្រផ្ទះបាយ | ក្រដាសកុម្ម៉ង់បាត់ឬរហែក, អានអក្សរដៃមិនច្បាស់, ភ្លេចលំដាប់ Order មុន-ក្រោយ |
| **Floor Staff / Cashier** | គ្រប់គ្រងតុទំនេរ/កំពុងអង្គុយ ឆ្លើយតបការហៅពីតុ និងចេញវិក្កយបត្រត្រឹមត្រូវ | មិនដឹងតុណាទំនេរឬជាប់, ខកខានការហៅទឹក/គិតលុយពីអតិថិជន, គណនាវិក្កយបត្រខុស |
| **Manager** | តាមដានលំហូរប្រតិបត្តិការ កែសម្រួលម៉ឺនុយ/ស្តុក/Voucher និងពិនិត្យរបាយការណ៍លក់ | ចំណាយពេលយូរបូកសរុបចំណូលប្រចាំថ្ងៃ, ម្ហូបអស់ពីស្តុកតែភ្ញៀវនៅតែកុម្ម៉ង់ |
| **Admin (Owner)** | គ្រប់គ្រងសុវត្ថិភាពប្រព័ន្ធ គ្រប់គ្រងបុគ្គលិក/ប្រាក់ឈ្នួល និងធានាភាពត្រឹមត្រូវនៃទិន្នន័យ | ខ្វះការបែងចែកសិទ្ធិតាមតួនាទី និងពិបាកគ្រប់គ្រងទិន្នន័យបុគ្គលិកជាប្រព័ន្ធ |

---

## ៥. Use Case Diagram

```text
                       AURA BISTRO (ROS) — USE CASE DIAGRAM
┌───────────────────────────────────────────────────────────────────────────────┐
│                                                                               │
│   [Customer] ───▶ (UC-01: Browse Menu, Filter & Manage Cart)                  │
│       │─────────▶ (UC-02: Apply Voucher, Checkout & Track Order)              │
│       └─────────▶ (UC-03: Call Waiter / Request Service)                      │
│                                                                               │
│   [Kitchen]  ───▶ (UC-04: View KDS Queue & Update Order Status)               │
│       └─────────▶ (UC-05: Toggle Dish Stock Availability)                     │
│                                                                               │
│   [Staff]    ───▶ (UC-06: Manage Floor Plan & Resolve Service Calls)          │
│       └─────────▶ (UC-04: View Orders & Print 80mm Receipt)                   │
│                                                                               │
│   [Manager]  ───▶ (UC-07: Manage Menu, Categories & Vouchers)                 │
│       └─────────▶ (UC-08: View Sales Reports, Print A4 & Export .xlsx)        │
│                                                                               │
│   [Admin]    ───▶ (UC-09: Manage Staff Roster, HR & Permissions)              │
│       └─────────▶ (Includes all Manager, Staff & Kitchen Use Cases)           │
│                                                                               │
└───────────────────────────────────────────────────────────────────────────────┘
```

---

## ៦. សេចក្តីលម្អិតនៃ Use Cases សំខាន់ៗ (Use Case Specifications)

### `UC-02`: Apply Voucher, Checkout & Track Order
- **Primary Actor:** Customer (Guest)
- **Precondition:** មានមុខម្ហូបយ៉ាងតិច ១ មុខក្នុងកន្ត្រក (`items.length > 0`)។
- **Main Flow:**
  1. អតិថិជនបើក `CartPage` ហើយបញ្ចូលកូដ Voucher (ឧ. `AURAVIP15`) ➔ ប្រព័ន្ធផ្ទៀងផ្ទាត់តាម `POST /api/vouchers/verify`។
  2. អតិថិជនចុច `Proceed to Checkout`, ជ្រើស Dine-In (Table #) ឬ Takeaway និងជ្រើសវិធីទូទាត់ (Cash ឬ Bakong KHQR)។
  3. Backend គណនាតម្លៃពិតពី Database (`orderMath.js`), រក្សាទុក Order ជា `pending`, និងប្តូរស្ថានភាពតុទៅ `occupied` (បើ Dine-In)។
  4. ប្រព័ន្ធបង្ហាញ Order Confirmed Receipt Modal និងអនុញ្ញាតឱ្យតាមដានក្នុង `TrackOrder`។
- **Alternate Flow:**
  - *A1 (Invalid/Disabled Voucher):* Backend ត្រឡប់ `404` ➔ UI បង្ហាញសារជូនដំណឹង និងមិនបញ្ចុះតម្លៃ។
  - *A2 (Bakong Gateway ដាច់បណ្តាញ):* `bakongService.js` ប្រើ Fallback QR ដើម្បីកុំឱ្យរាំងស្ទះការ Checkout។
- **Postcondition:** Order ត្រូវបានរក្សាទុកក្នុង `orders` & `order_items` ហើយបង្ហាញលើ KDS ក្នុងរយៈពេល < 3.5 វិនាទី។

### `UC-04`: View KDS Queue & Update Order Status
- **Primary Actor:** Kitchen Chef (ឬ Staff/Manager/Admin)
- **Precondition:** បាន Login ដោយជោគជ័យជាមួយ JWT Role (`kitchen`, `staff`, `manager`, ឬ `admin`)។
- **Main Flow:**
  1. បើក `KitchenDashboard` ➔ ទាញយក Order សកម្ម (`pending`, `cooking`, `ready`)។
  2. ចុងភៅចុចប៊ូតុងប្តូរស្ថានភាពតាមលំដាប់៖ `pending` ➔ `cooking` ➔ `ready` ➔ `served` (`PATCH /api/orders/:id/status`)។
  3. ពេល Order ចុងក្រោយនៅតុឈានដល់ `served` ➔ Backend ប្តូរស្ថានភាពតុត្រឡប់ទៅ `available` ដោយស្វ័យប្រវត្តិ។
- **Alternate Flow:**
  - *A1 (Invalid Status ឬ គ្មាន JWT Token):* Backend បដិសេធដោយ `400` ឬ `401`/`403`។
- **Postcondition:** ស្ថានភាព Order ត្រូវបាន Update ក្នុង SQLite និងបង្ហាញលើ Customer `TrackOrder`។

### `UC-07` & `UC-08`: Manage Vouchers, Menu & Export Sales Report
- **Primary Actor:** Manager / Admin
- **Precondition:** Login ជា `manager` ឬ `admin`។
- **Main Flow:**
  1. គ្រប់គ្រង Menu, Categories, និង Vouchers (`AdminVouchersTab`) ដោយប្រើ JWT Protected APIs។
  2. បើក `AdminSalesReportTab` ដើម្បីមើល KPI, ចុច Print A4 Landscape ឬ Export `.xlsx`។
- **Alternate Flow:**
  - *A1 (លុបម្ហូបដែលធ្លាប់មានក្នុង Order):* Database FK Restriction ត្រឡប់ `409 Conflict` ការពារការបាត់បង់ប្រវត្តិវិក្កយបត្រ។
- **Postcondition:** ទិន្នន័យ Menu/Voucher ថ្មីបង្ហាញភ្លាមៗលើ Customer Store ឬឯកសារ `.xlsx` ត្រូវបានទាញយក។

---

## ៧. User Stories & Acceptance Criteria

- **`US-01` (Menu & Filter):** ក្នុងនាមជាអតិថិជន ខ្ញុំចង់ស្វែងរក និង Filter មុខម្ហូបតាមប្រភេទ ឬ Dietary ដើម្បីរកមុខម្ហូបដែលខ្ញុំត្រូវការបានលឿន។
  - `AC-01.1`: **Given** ខ្ញុំនៅលើទំព័រ Menu — **When** ខ្ញុំជ្រើស Category ឬវាយឈ្មោះម្ហូប — **Then** បញ្ជីម្ហូបត្រូវបាន Filter ភ្លាមៗ ដោយលាក់មុខម្ហូបមិនពាក់ព័ន្ធ។
- **`US-02` (Cart & Clear Guard):** ក្នុងនាមជាអតិថិជន ខ្ញុំចង់កែចំនួនម្ហូប និងមានការបញ្ជាក់មុនពេលលុបកន្ត្រក ដើម្បីកុំឱ្យច្រឡំដៃបាត់ការកុម្ម៉ង់។
  - `AC-02.1`: **Given** កន្ត្រកមានទំនិញ — **When** ខ្ញុំចុច `Clear Cart` — **Then** ប្រព័ន្ធបង្ហាញ `ConfirmModal` ជា ២ ភាសា មុននឹងសម្អាតកន្ត្រក។
- **`US-03` (Promo Voucher):** ក្នុងនាមជាអតិថិជន ខ្ញុំចង់ប្រើកូដបញ្ចុះតម្លៃ ដើម្បីទទួលបានតម្លៃថោកជាង។
  - `AC-03.1`: **Given** ខ្ញុំមានទំនិញក្នុងកន្ត្រក និងកូដ `AURAVIP15` ត្រឹមត្រូវ — **When** ខ្ញុំបញ្ចូលកូដ — **Then** ប្រព័ន្ធបង្ហាញបញ្ចុះតម្លៃ `15%` និងតម្លៃសរុបថ្មីភ្លាមៗ។
- **`US-04` (KDS Lifecycle):** ក្នុងនាមជាមេចុងភៅ ខ្ញុំចង់ប្តូរស្ថានភាព Order តាមដំណាក់កាល ដើម្បីឱ្យភ្ញៀវ និង Staff ដឹងថាម្ហូបរួចរាល់។
  - `AC-04.1`: **Given** Order ស្ថិតក្នុង `pending` — **When** ខ្ញុំចុច `Start Cooking` ➔ `Ready` ➔ `Served` — **Then** ស្ថានភាពផ្លាស់ប្តូរតាមលំដាប់ និងតុ Dine-In ត្រឡប់ជា `available` ពេលគ្មាន Order សកម្ម។
- **`US-05` (Admin Voucher & Report):** ក្នុងនាមជា Manager/Admin ខ្ញុំចង់គ្រប់គ្រង Voucher និង Export របាយការណ៍លក់ជា `.xlsx` ដើម្បីគ្រប់គ្រងប្រាក់ចំណូលបានត្រឹមត្រូវ។
  - `AC-05.1`: **Given** មាន Order ដែល `served` និង `cancelled` — **When** ខ្ញុំបើក Sales Report និង Export Excel — **Then** Order `cancelled` មិនត្រូវបានរាប់បញ្ចូលក្នុងចំណូលទេ ហើយ File `.xlsx` បង្ហាញទិន្នន័យ និងជួរ `TOTAL` ត្រឹមត្រូវ។

---

## ៨. ការរៀបចំអាទិភាពតាម MoSCoW (MoSCoW Prioritization)

| កម្រិតអាទិភាព | មុខងារ (Features) |
| :--- | :--- |
| **Must Have** | Customer Menu & Cart (`FR-01`), Checkout + Server-Authoritative Pricing + Voucher (`FR-02`), KDS 4-Stage Lifecycle (`FR-03`), JWT Auth & RBAC Matrix, Database Integrity |
| **Should Have** | Bilingual UI (`km`/`en`), Dark/Light Mode, Floor Plan & Call Waiter (`FR-04`), Admin Voucher CRUD (`FR-06`), Sales Report Print A4 & `.xlsx` Export (`FR-05`), Bakong KHQR |
| **Could Have** | Real-time Push via SSE (`GET /api/orders/stream`), Cross-device WebSocket Sync |
| **Won't Have (Current Scope)** | ប្រព័ន្ធដឹកជញ្ជូន GPS ផ្ទាល់ខ្លួន, Multi-branch Inventory Sync, ប្រព័ន្ធគណនេយ្យពន្ធដារស្វ័យប្រវត្តិ |

---

## ៩. ច្បាប់អាជីវកម្ម (Business Rules)

1. **ពន្ធ និងថ្លៃសេវា (`orderMath.js`):** គណនា VAT `10%` និង Service Fee `5%` លើ `discountedSubtotal` (តម្លៃក្រោយដក Voucher Discount) មិនមែនលើ Gross Subtotal ទេ។
2. **Voucher Rules:** ការបញ្ចុះតម្លៃត្រូវស្ថិតក្នុង `0–100%`, តម្លៃក្រោយបញ្ចុះមិនអាចក្រោម `$0.00`, និងត្រូវផ្ទៀងផ្ទាត់សុពលភាព (`isActive = 1`) លើ Server។
3. **Server-Authoritative Pricing:** តម្លៃម្ហូបដែល Client ផ្ញើមកមិនត្រូវបានជឿទុកចិត្តឡើយ — Server ទាញតម្លៃពិតពី `menu_items` ក្នុង SQLite។
4. **Order & Table Rules:** Order Dine-In ថ្មីប្តូរតុទៅ `occupied`; ពេល Order ឈានដល់ `served` ឬ `cancelled` ហើយគ្មាន Order សកម្មផ្សេងនៅតុដដែល តុត្រឡប់ទៅ `available`។
5. **Revenue & RBAC Rules:** Order `cancelled` ត្រូវដកចេញពីចំណូលសរុប; មិនអនុញ្ញាតឱ្យលុបគណនី `admin` ចុងក្រោយគេក្នុងប្រព័ន្ធ; Guest មិនអាចមើល `phone`/`address` របស់អ្នកដទៃបានទេ។

---

## ១០. ដែនកំណត់ សម្មតិកម្ម និងក្រៅវិសាលភាព (Constraints, Assumptions & Out of Scope)

### ១០.១ Constraints & Assumptions
- **Runtime & Hardware:** Backend ប្រើ `node:sqlite` ដែលតម្រូវឱ្យមាន **Node.js `>= 22.5`** (ដំណើរការលើ Windows/Linux/macOS)។
- **Network:** ការប្រើប្រាស់ក្នុងហាងពឹងផ្អែកលើ Local Wi-Fi (LAN IP Resolver) និង Internet សម្រាប់ភ្ជាប់ Bakong Gateway ឬ Supabase ប្រសិនបើបើកប្រើ។
- **Database Scale:** SQLite (WAL Mode) សមស្របសម្រាប់ភោជនីយដ្ឋាន ១ សាខា (Single-node restaurant deployment)។

### ១០.២ Out of Scope (អ្វីដែលមិនធ្វើក្នុងកំណែនេះ)
- មិនមាន Mobile Native App (iOS/Android `.ipa`/`.apk`) — ប្រើ Responsive Web App (SPA)។
- មិនមានប្រព័ន្ធគ្រប់គ្រងស្តុកគ្រឿងផ្សំ (Ingredient-level Inventory / Recipe BOM) — មានតែ Stock Toggle កម្រិតមុខម្ហូប (`inStock`)។
- មិនមាន Multi-Branch Central Synchronization ឬការទូទាត់ Credit/Debit Card ផ្ទាល់ (Stripe/Visa)។

---

## ១១. តារាងតាមដានតម្រូវការ និងលទ្ធផលតេស្ត (Requirements Traceability Matrix)

| FR | សេណារីយ៉ូសង្ខេប | Automated Test Suites | UAT Scenarios | លទ្ធផលបច្ចុប្បន្ន |
| :--- | :--- | :--- | :--- | :---: |
| **`FR-01`** | Menu, Filter, Cart, Clear Guard | `02_categories`, `03_menu_dishes` | `UAT-01`, `UAT-02` | ✅ **PASS** |
| **`FR-02`** | Checkout, Voucher, Pricing, Receipt | `04_orders_kds`, `05_vouchers`, `08_e2e`, `09_security`, `unit/orderMath` | `UAT-03`, `UAT-04`, `UAT-05` | ✅ **PASS** |
| **`FR-03`** | KDS 4-Stage Lifecycle & Live Sync | `04_orders_kds`, `08_e2e`, `09_security` | `UAT-06`, `UAT-07` | ✅ **PASS** |
| **`FR-04`** | Admin Operations, Floor, Staff & RBAC | `01_auth`, `02`, `03`, `06_staff_hr`, `07_stats`, `09_security` | `UAT-08`–`UAT-10`, `UAT-13`–`UAT-14` | ✅ **PASS** |
| **`FR-05`** | Sales Report, Print A4 & `.xlsx` Export | `07_stats_analytics`, `08_e2e` | `UAT-12` | ✅ **PASS** |
| **`FR-06`** | Admin Voucher & Discount CRUD | `05_vouchers`, `08_e2e` | `UAT-11` | ✅ **PASS** |
