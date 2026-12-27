# 🏗️ 01. System Architecture — Restaurant Ordering System (Aura Bistro)

> [← ត្រឡប់ទៅ Project Document Index](../README.md) &bull; [02. User Requirements →](../02-user-requirements/USER_REQUIREMENTS.md)

---

## ១. ស្ថាបត្យកម្មទូទៅ (High-Level Client-Server Architecture)
ប្រព័ន្ធត្រូវបានរចនាតាមគោលការណ៍ **Split Architecture** ដោយបំបែកដាច់រវាង **Frontend (React SPA)**, **Backend (Express REST API)**, និង **Database (SQLite)**៖

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                    FRONTEND (React 18 + Vite @ :5173)                   │
│  ┌───────────────────┐  ┌───────────────────┐  ┌─────────────────────┐  │
│  │ Customer Store    │  │ Kitchen KDS       │  │ Admin Console       │  │
│  │ - CustomerMenu    │  │ - KitchenDashboard│  │ - AdminMenu (Shell) │  │
│  │ - CartPage        │  │ - Live Order Sync │  │ - 8 Feature Tabs    │  │
│  │ - TrackOrder      │  │ - 80mm Chit Print │  │ - .xlsx & Print     │  │
│  └─────────┬─────────┘  └─────────┬─────────┘  └──────────┬──────────┘  │
│            └──────────────────────┼───────────────────────┘             │
│                                   │ Axios + JWT Bearer Token            │
└───────────────────────────────────┼─────────────────────────────────────┘
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                  BACKEND API (Node.js + Express @ :5050)                │
│  ┌──────────────┐   ┌───────────────────────┐   ┌────────────────────┐  │
│  │ Routes       │──▶│ Middlewares           │──▶│ Controllers        │  │
│  │ /api/auth    │   │ - verifyToken (JWT)   │   │ - authController   │  │
│  │ /api/menu    │   │ - requireRole (RBAC)  │   │ - menuController   │  │
│  │ /api/orders  │   │ - optionalAuth (PII)  │   │ - orderController  │  │
│  │ /api/vouchers│   └───────────────────────┘   │ - statsController  │  │
│  │ /api/staff   │                               │ - staffController  │  │
│  └──────────────┘                               └─────────┬──────────┘  │
└───────────────────────────────────────────────────────────┼─────────────┘
                                                            ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                  DATABASE (SQLite Native node:sqlite)                   │
│  - Production/Dev: backend/data/restaurant.db                           │
│  - Automated Test: backend/data/restaurant.test.db (NODE_ENV=test)      │
│  - 7 Tables + 3 Category Count Triggers + 7 Performance Indexes         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## ២. Frontend Split Architecture (`frontend/src/`)

ដើម្បីចៀសវាង Monolithic Code និងបង្កើនល្បឿនថែទាំ `AdminMenu.jsx` (ពី 4,452 បន្ទាត់ ➔ 1,428 បន្ទាត់) ត្រូវបានបំបែកជា **Shell + Feature Tabs + Utilities**៖

```text
frontend/src/
├── context/
│   ├── AuthContext.jsx          # JWT Login/Logout, RBAC Permission Matrix
│   ├── CartContext.jsx          # Cart Items, Totals, Dining Mode, Table #
│   ├── MenuContext.jsx          # Dishes & Categories CRUD + Sync
│   ├── OrderContext.jsx         # Orders, KDS Polling (3.5s), Async Status Sync
│   └── LanguageContext.jsx      # Bilingual Support (Khmer 'km' / English 'en')
├── components/
│   ├── ConfirmModal.jsx         # Reusable Bilingual Confirmation Modal
│   ├── OrderReceiptModal.jsx    # Compact 80mm Receipt & Order Confirmed Modal
│   ├── DishCard.jsx             # Menu Card with onError Image Fallback
│   └── DishFormModal.jsx        # Add/Edit Dish Modal with Verified Image Presets
├── pages/
│   ├── CustomerMenu.jsx         # Customer Menu + Conditional Floating Cart Bar
│   ├── KitchenDashboard.jsx     # KDS Fixed-Height Cards (490px) + Item Thumbs
│   └── AdminMenu.jsx            # Admin Console Shell (Sidebar, TopBar, Modals)
└── features/admin/
    ├── utils/
    │   └── salesExcelExport.js  # Lazy-loaded xlsx-js-style Excel (.xlsx) Export
    └── tabs/
        ├── AdminDashboardTab.jsx
        ├── AdminMenuTab.jsx
        ├── AdminCategoriesTab.jsx
        ├── AdminFloorPlanTab.jsx
        ├── AdminVouchersTab.jsx
        ├── AdminTableQrTab.jsx
        ├── AdminSalesReportTab.jsx
        └── AdminStaffHrTab.jsx
```

---

## ៣. Backend Layered MVC & Security Architecture (`backend/src/`)

| ស្រទាប់ (Layer) | តួនាទី និងឯកសារសំខាន់ៗ |
| :--- | :--- |
| **Routes** | កំណត់ API Endpoints (`authRoutes.js`, `menuRoutes.js`, `orderRoutes.js`, `voucherRoutes.js`, `staffRoutes.js`, `statsRoutes.js`) |
| **Middlewares** | `authMiddleware.js`: `verifyToken` (ផ្ទៀងផ្ទាត់ JWT), `requireRole(...)` (RBAC), `optionalAuth` (បែងចែក Guest vs Staff) |
| **Controllers** | `orderController.js` (Server-authoritative pricing, unique `orderCode`, PII redaction), `menuController.js`, `staffController.js`, `voucherController.js`, `statsController.js` |
| **Database** | `db.js` (Environment-isolated DB selection), `schema.sql` (Tables, Triggers, Indexes), `seed.js` (Initial sample data) |

---

## ៤. Database Schema & Performance Indexes (`backend/database/schema.sql`)

### ៤.១ តារាងទាំង ៧ (Core Tables)
1. **`users`** — គណនីបុគ្គលិក និងសិទ្ធិ (`admin`, `manager`, `staff`, `kitchen`), ប្រាក់ឈ្នួល, វេនធ្វើការ, ស្ថានភាព Duty។
2. **`categories`** — ប្រភេទម្ហូប (មាន SQLite Triggers ធ្វើបច្ចុប្បន្នភាព `count` ស្វ័យប្រវត្តិ)។
3. **`menu_items`** — មុខម្ហូប (`price >= 0`, `isAvailable`, `isSpicy`, `isVegetarian`, `isChefPick`, FK ➔ `categories`)។
4. **`orders`** — ការបញ្ជាទិញ (`orderCode` UNIQUE, `orderType`, `subtotal`, `tax`, `serviceFee`, `discountAmount`, `totalAmount`, `status`)។
5. **`order_items`** — មុខម្ហូបលម្អិតក្នុង Order (`ON DELETE CASCADE` លើ `orders`, `ON DELETE RESTRICT` លើ `menu_items`)។
6. **`restaurant_tables`** — ប្លង់តុលេខ ១ ដល់ ៨ (`available`, `occupied`, `reserved`, `cleaning`)។
7. **`vouchers`** — កូដបញ្ចុះតម្លៃ (`code` UNIQUE, `discountPercent` 0–100, `isActive`, `isFeatured`)។

### ៤.២ Performance Indexes
| Index | Columns | គោលបំណង |
| :--- | :--- | :--- |
| `idx_orders_orderCode_unique` | `orders(orderCode)` (`UNIQUE`) | Lookup តាម Order Code និងការពារស្ទួន |
| `idx_orders_createdAt` | `orders(createdAt DESC)` | បង្កើនល្បឿន KDS & Order Polling |
| `idx_orders_status_createdAt` | `orders(status, createdAt DESC)` | Filter តាម Status ក្នុង KDS & Analytics |
| `idx_orders_table_status` | `orders(tableNumber, status)` | ពិនិត្យតុទំនេរពេលបិទ Order |
| `idx_order_items_orderId` | `order_items(orderId)` | ទាញយកមុខម្ហូបតាម Order |
| `idx_order_items_menuItemId` | `order_items(menuItemId)` | ពិនិត្យ Foreign Key ពេលលុបម្ហូប |
| `idx_menu_items_name_lower` | `menu_items(LOWER(name))` | Case-insensitive dish lookup |
| `idx_vouchers_code_upper` | `vouchers(UPPER(code))` | Case-insensitive voucher verify |

---

## ៥. វដ្តជីវិតនៃ Request និង Security Cross-Cutting Layer (Request Lifecycle)

សុវត្ថិភាព (Security) នៅក្នុងប្រព័ន្ធមិនមែនជា Module ដាច់ដោយឡែកទេ ប៉ុន្តែជា **Cross-cutting Layer** ដែលកាត់គ្រប់ស្រទាប់ចាប់ពី Client រហូតដល់ Database៖
- **Authentication & Authorization:** `verifyToken` (ផ្ទៀងផ្ទាត់ JWT), `requireRole(...)` (RBAC), និង `optionalAuth` (បែងចែកកម្រិតទិន្នន័យ Guest vs Staff — លាក់ `phone`/`address` របស់អតិថិជនពេល Guest ហៅ `GET /api/orders`)។
- **Rate Limiting (`rateLimiter.js`):** ការពារ Brute-force និង Spam ដោយកំណត់ `30 requests/min` លើ `/api/auth/login` និង `40 requests/min` លើ `/api/vouchers/verify`។
- **Server-Authoritative Pricing:** Backend មិនទុកចិត្តតម្លៃពី Client ឡើយ — `orderController.js` ទាញតម្លៃពិតពី SQLite រួចគណនាតាម `orderMath.js`។

### ៥.១ Component Interaction Diagram

```mermaid
flowchart LR
  subgraph Client["Frontend (React SPA)"]
    UI["Pages & Tabs\n(Customer / KDS / Admin)"]
    CTX["Contexts\n(Auth / Cart / Menu / Order)"]
    API["services/api.js\n(Axios + JWT + 401 Interceptor)"]
    UI --> CTX --> API
  end

  subgraph Server["Backend (Express API)"]
    RT["Routes\n(/auth, /menu, /orders, /vouchers, /staff, /stats, /bakong)"]
    MW["Security Layer\n(rateLimiter, verifyToken, optionalAuth, requireRole)"]
    CTRL["Controllers\n(order, menu, auth, voucher, staff, stats, bakong)"]
    MATH["lib/orderMath.js\n(Pure Pricing Engine)"]
    RT --> MW --> CTRL
    CTRL --> MATH
  end

  subgraph Data["Storage & External"]
    DB[("SQLite\n(restaurant.db / test.db)")]
    KHQR["Lorndavid Bakong Gateway"]
  end

  API -->|HTTP JSON + Bearer JWT| RT
  CTRL --> DB
  CTRL -->|Generate & Check MD5| KHQR
```

### ៥.២ Sequence Diagram — លំហូរ Request បង្កើត Order (`POST /api/orders`)

```mermaid
sequenceDiagram
  autonumber
  actor Guest as Customer (Browser)
  participant API as Axios (api.js)
  participant Route as orderRoutes.js
  participant Ctrl as orderController.js
  participant Math as orderMath.js
  participant DB as SQLite (WAL)

  Guest->>API: ចុច Confirm Order (items, voucherCode, tableNumber)
  API->>Route: POST /api/orders (ភ្ជាប់ JWT ប្រសិនបើមាន)
  Route->>Ctrl: createOrder(req, res)
  Ctrl->>DB: ផ្ទៀងផ្ទាត់មុខម្ហូប និងតម្លៃពិតពី menu_items
  Ctrl->>DB: ផ្ទៀងផ្ទាត់ Voucher ពី vouchers (បើមាន)
  Ctrl->>Math: sumLineItems() → computePercentDiscount() → computeTotals()
  Math-->>Ctrl: subtotal, discountAmount, tax (10%), serviceFee (5%), totalAmount
  Ctrl->>DB: BEGIN TRANSACTION → INSERT orders + order_items
  Ctrl->>DB: បើ dine_in → UPDATE restaurant_tables SET status = 'occupied'
  DB-->>Ctrl: COMMIT
  Ctrl-->>API: 201 Created (orderCode, totals, timestamp)
  API-->>Guest: បង្ហាញ Receipt Modal & ធ្វើបច្ចុប្បន្នភាព Live Tracker
```

---

## ៦. តារាងសិទ្ធិប្រើប្រាស់តាមតួនាទី (Auth & RBAC Matrix)

ប្រព័ន្ធប្រើ Role-Based Access Control (RBAC) ទាំងនៅ **Frontend (`AuthContext.jsx`)** សម្រាប់បង្ហាញ/លាក់ Stations និងនៅ **Backend (`authMiddleware.js`)** សម្រាប់ការពារ API Endpoints៖

### ៦.១ សិទ្ធិចូលប្រើប្រាស់ Stations (4 Roles × 9 Stations)

| Station | `admin` | `manager` | `staff` | `kitchen` |
| :--- | :---: | :---: | :---: | :---: |
| `dashboard` (ទិដ្ឋភាពទូទៅ) | ✅ | ✅ | ❌ | ❌ |
| `orders` (KDS & ការកុម្ម៉ង់) | ✅ | ✅ | ✅ | ✅ |
| `menu` (ម៉ឺនុយ & ស្តុក) | ✅ | ✅ | ✅ *(Stock only)* | ✅ *(Stock only)* |
| `categories` (ប្រភេទម្ហូប) | ✅ | ✅ | ❌ | ❌ |
| `floor` (ប្លង់តុ & ស្ថានភាពតុ) | ✅ | ✅ | ✅ | ❌ |
| `discounts` (Vouchers) | ✅ | ✅ | ❌ | ❌ |
| `qr` (Table QR Codes) | ✅ | ✅ | ❌ | ❌ |
| `analytics` (របាយការណ៍លក់) | ✅ | ✅ | ❌ | ❌ |
| `staff_hr` (បុគ្គលិក & ប្រាក់ឈ្នួល) | ✅ | ✅ | ❌ | ❌ |

### ៦.២ Capability Flags (`ROLE_PERMISSIONS`)

| Permission Flag | `admin` | `manager` | `staff` | `kitchen` |
| :--- | :---: | :---: | :---: | :---: |
| `canEditMenu` | ✅ | ✅ | ❌ | ❌ |
| `canEditCategories` | ✅ | ✅ | ❌ | ❌ |
| `canEditDiscounts` | ✅ | ✅ | ❌ | ❌ |
| `canViewAnalytics` | ✅ | ✅ | ❌ | ❌ |
| `canViewFinancials` | ✅ | ✅ | ❌ | ❌ |
| `canManageStaff` | ✅ | ✅ | ❌ | ❌ |
| `canResetDefaults` | ✅ | ❌ | ❌ | ❌ |

---

## ៧. វដ្តជីវិតនៃ Order និងតុ (Order State Machine)

`orderController.js` គ្រប់គ្រងការផ្លាស់ប្តូរស្ថានភាព Order (`PATCH /api/orders/:id/status`) និងធ្វើសមកាលកម្មស្ថានភាពតុក្នុង `restaurant_tables` ដោយស្វ័យប្រវត្តិ (Normalize: `preparing` ➔ `cooking`, `completed`/`delivered` ➔ `served`)៖

```mermaid
stateDiagram-v2
  [*] --> pending: POST /api/orders\n(Dine-in ➔ table = occupied)
  pending --> cooking: Kitchen ចាប់ផ្ដើមចម្អិន\n(ឬ Bakong settle)
  cooking --> ready: ចម្អិនរួចរាល់ (Plated)
  ready --> served: បានជូនភ្ញៀវ (Completed)

  pending --> cancelled: បោះបង់
  cooking --> cancelled: បោះបង់
  ready --> cancelled: បោះបង់

  served --> [*]: ពិនិត្យ activeAtTable == 0\n➔ table = available
  cancelled --> [*]: ពិនិត្យ activeAtTable == 0\n➔ table = available
```

---

## ៨. យន្តការធ្វើបច្ចុប្បន្នភាពទិន្នន័យ (Realtime & Sync Architecture)

ដើម្បីរក្សាភាពសុក្រឹតតាមស្ថានភាពកូដជាក់ស្ដែង ប្រព័ន្ធប្រើ **Polling ជាយន្តការចម្បង** និងមានជម្រើសបន្ទាប់បន្សំ៖

| យន្តការ | ទីតាំងក្នុងកូដ | ស្ថានភាពបច្ចុប្បន្ន |
| :--- | :--- | :--- |
| **HTTP Polling (Primary)** | `OrderContext.jsx` (`setInterval` រាល់ **3.5 វិនាទី**) | ✅ **កំពុងប្រើជាចម្បង** សម្រាប់ Sync រវាង KDS និង Customer Live Tracker |
| **Cross-Tab Local Sync** | `OrderContext.jsx` (`localStorage` + `bistro_order_updated` event) | ✅ **សកម្ម** សម្រាប់ Sync ភ្លាមៗរវាង Tab លើ Browser តែមួយ |
| **Server-Sent Events (SSE)** | `orderController.js` (`GET /api/orders/stream`) | ⚙️ **មានលើ Backend ជាជម្រើស** (`broadcastOrderEvent`) តែ Frontend មិនទាន់ភ្ជាប់ប្រើ |
| **Supabase Realtime** | `supabaseClient.js` + `OrderContext.jsx` | ⚠️ **កំណត់ទុកក្នុងកូដ** តែប្រើជាបន្ទាប់បន្សំ (Fallback ពឹងផ្អែកលើ Polling 3.5s) |

---

## ៩. ម៉ាស៊ីនគណនាតម្លៃ (Pricing Engine — `backend/src/lib/orderMath.js`)

`orderMath.js` ត្រូវបានរចនាជា **Pure Module** (គ្មាន Express, គ្មាន HTTP, គ្មាន SQLite) ដើម្បីអនុវត្ត **Separation of Concerns** និងអាច Unit Test ដាច់ដោយឡែកបានចំនួន **40 Test Cases** (`tests/unit/orderMath.test.js` & `date.utils.test.js`)៖

1. **`clampQuantity(value)`** — កំណត់ចំនួនមុខម្ហូបក្នុងចន្លោះ `1..99`។
2. **`sumLineItems(lines)`** — គណនា `subtotal` ដើមពីតម្លៃ `unitPrice` ដែលទាញពី Database។
3. **`computePercentDiscount(subtotal, discountPercent)`** — គណនាចំនួនបញ្ចុះតម្លៃពី Voucher ជាភាគរយ (Round 2 ខ្ទង់)។
4. **`computeTotals({ subtotal, discountAmount, deliveryFee })`** — អនុវត្តរូបមន្តអាជីវកម្ម៖
   - `discountedSubtotal = max(0, subtotal - discountAmount)`
   - `tax = round2(discountedSubtotal * 0.10)` *(ពន្ធ 10% លើទឹកប្រាក់ក្រោយបញ្ចុះតម្លៃ)*
   - `serviceFee = round2(discountedSubtotal * 0.05)` *(ថ្លៃសេវា 5%)*
   - `totalAmount = round2(discountedSubtotal + tax + serviceFee + deliveryFee)`

---

## ១០. ការតភ្ជាប់ប្រព័ន្ធខាងក្រៅ (External Integrations — Bakong KHQR)

ការទូទាត់តាម **Bakong KHQR** ឆ្លងកាត់ **Backend-Mediated Security Architecture** (`bakongController.js` ➔ `https://lorndavid.online`) ដើម្បីការពារការបង្ហាញ Logic/Config ផ្ទាល់លើ Client៖

| Endpoint | មុខងារ | ដំណើរការ |
| :--- | :--- | :--- |
| `POST /api/bakong/generate` | បង្កើត EMVCo KHQR | បញ្ជូន `amount`, `currency`, `billNumber`, `accountId` ទៅ Gateway ហើយត្រឡប់ `md5`, `qrImage`, `deeplink` *(Frontend មាន Fallback QR បើ Gateway ដាច់)* |
| `GET /api/bakong/check/:md5` | ពិនិត្យស្ថានភាពទូទាត់ | Client (`CheckoutModal.jsx`) Poll រាល់ **2.5 វិនាទី** (`responseCode === 0` = Paid) |
| `POST /api/bakong/settle` & `/webhook` | បញ្ជាក់ការទូទាត់លើ Server | ផ្ទៀងផ្ទាត់ MD5 ជាមួយ Gateway រួច Update `paymentStatus = 'paid'` និងប្តូរ `status` ពី `pending` ➔ `cooking` |

---

## ១១. បរិស្ថានប្រតិបត្តិការ និងការដាក់ឱ្យដំណើរការ (Environment & Deployment)

> 🔗 សម្រាប់ដ្យាក្រាម ERD ទាំង ៧ តារាង និងទំនាក់ទំនង Foreign Keys សូមមើល [database-analysis.md](../../docs/database-analysis.md)។

```mermaid
flowchart TB
  subgraph Dev["Local Development (npm run dev / run.bat)"]
    FE_DEV["Frontend Vite HMR\n:5173"] -->|API Calls| BE_DEV["Backend Watch Mode\n:5050"]
    BE_DEV --> DB_DEV[("restaurant.db")]
  end

  subgraph Test["Isolated Test & CI (.github/workflows/test.yml)"]
    ORCH["tests/run-tests-with-server.js\n(NODE_ENV=test)"] --> BE_TEST["Test Server\n:5051"]
    BE_TEST --> DB_TEST[("restaurant.test.db\n(Throwaway)")]
  end

  subgraph Prod["Production Hosting"]
    VERCEL["Vercel Static SPA\n(vercel.json cleanUrls + rewrites)"]
  end
```

---

## ១២. ស្ថាបត្យកម្មធ្វើតេស្ត (Testing Architecture)

ប្រព័ន្ធប្រើ **Self-Contained Test Orchestrator** (`tests/run-tests-with-server.js` តាមរយៈ `npm test`) ដើម្បីធានាថាការធ្វើតេស្តមិនប៉ះពាល់ទិន្នន័យ Development/Production៖
1. **បង្កើត Test DB ដាច់ដោយឡែក (`tests/setup-test-db.js`)៖** បង្កើត និង Seed `restaurant.test.db` ថ្មីរាល់ពេលរត់តេស្ត។
2. **បើក Isolated Server (`NODE_ENV=test`, Port `5051`)៖** រង់ចាំ `/api/health` រួចដំណើរការ Test Suites ទាំង **9 Suites (52 Tests)** រួមមាន Auth/RBAC, CRUD, KDS Lifecycle, E2E Workflow, និង Security/Price Tampering រួចបិទ Server វិញដោយស្វ័យប្រវត្តិ។
3. **Unit Tests (`npm run test:unit`)៖** រត់ Node native test runner (`node --test`) លើ `orderMath.test.js` និង `date.utils.test.js` (**40 Tests**) ដោយមិនចាំបាច់បើក Server។
