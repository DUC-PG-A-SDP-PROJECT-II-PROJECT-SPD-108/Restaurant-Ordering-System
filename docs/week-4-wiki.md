# 🔧 Week 4: Native SQLite Migration, Backend Security Hardening & UI/UX Redesign
## 🍽️ Project Name: Restaurant Ordering System (ROS) — Aura Bistro
**Course / Topic:** Topic 5: Software Project Development (Year 3, Semester 2)  
**Document Version:** 1.0.0  
**Date:** December 2026  
**Tech Stack:** React 18, Vite 5, Node.js (v24 `node:sqlite`), Express.js, JWT, CSS3 Design System  

> 📚 **Wiki Navigation:** [Week 1](./week-1-wiki.md) &bull; [Week 2](./week-2-wiki.md) &bull; [Week 3](./week-3-wiki.md) &bull; **Week 4** &bull; [Week 5 →](./week-5-wiki.md)

---

## 📑 តារាងមាតិកា (Table of Contents)
1. [១. សង្ខេបសមិទ្ធផលក្នុងសប្តាហ៍ទី ៤ (Week 4 Executive Summary & Milestones)](#1-executive-summary--milestones)
2. [២. ការពង្រឹងសុវត្ថិភាព Backend API និងទិន្នន័យ (Backend Security & Data Integrity)](#2-backend-security--data-integrity)
3. [៣. ស្ថាបត្យកម្ម Native SQLite និងការបង្កើនល្បឿន Indexes (SQLite & Index Optimization)](#3-sqlite-architecture--index-optimization)
4. [៤. ការរចនា Customer UI/UX ឡើងវិញ (Customer Flow & Modal Redesign)](#4-customer-uiux-redesign)
5. [៥. ការរចនា Kitchen KDS ឡើងវិញ និងការជួសជុល State Sync (Kitchen KDS & Real-Time Sync)](#5-kitchen-kds-redesign--state-sync)
6. [៦. ការជួសជុលរូបភាព និងទិន្នន័យ Database (Image & Seed Data Fixes)](#6-image--seed-data-fixes)

---

## 1. Executive Summary & Milestones

នៅក្នុងសប្តាហ៍ទី ៤ (Week 4) ក្រុមការងារបានផ្តោតលើការ **ពង្រឹងសុវត្ថិភាពកម្រិត Production**, **ការបង្កើនល្បឿន SQLite Database**, និង **ការកែលម្អបទពិសោធន៍អ្នកប្រើប្រាស់ (UI/UX)** ទាំងនៅផ្នែកភ្ញៀវ (Customer) និងផ្នែកផ្ទះបាយ (Kitchen KDS)។

### 🎯 សមិទ្ធផលសំខាន់ៗ (Key Milestones Achieved):
* **Backend Security Hardening:** បន្ថែម JWT verification (`verifyToken`, `requireRole`, `optionalAuth`) លើ Endpoints សំខាន់ៗ ការពារការក្លែងបន្លំតម្លៃ (Price Tampering) និងលាក់ព័ត៌មានផ្ទាល់ខ្លួនភ្ញៀវ (PII Redaction)។
* **SQLite Index Optimization:** សម្អាត Index ជាន់គ្នា និងបន្ថែម Indexes ថ្មីចំនួន ៦ ដើម្បីបង្កើនល្បឿន KDS Polling, Order Lookup, និង Menu/Voucher Search។
* **Customer Flow & Modal UX:** លាក់ Floating Cart Bar ពេលកន្ត្រកទទេ, បង្កើត `ConfirmModal.jsx` ជំនួស `window.confirm()`, និងបង្រួម `OrderReceiptModal.jsx` ឱ្យបង្ហាញពេញក្នុងអេក្រង់តែមួយ។
* **Kitchen KDS Redesign & Bug Fix:** រចនា KDS Order Card ឱ្យមានកម្ពស់ថេរ (`490px`), បង្ហាញរូបភាពម្ហូប, អាច scroll បាន, រៀប Header ជា ២ ជួរ, និងជួសជុល Race Condition ពេលចុច `Start Cooking`។

---

## 2. Backend Security & Data Integrity

ដើម្បីការពារប្រព័ន្ធពីការវាយប្រហារ ឬការបញ្ជូនទិន្នន័យមិនត្រឹមត្រូវពី Client យើងបានអនុវត្តវិធានការសុវត្ថិភាពដូចខាងក្រោម៖

### 2.1 Route Authentication & Authorization (`backend/src/middlewares/authMiddleware.js`)
| Endpoint | Middleware | តួនាទីដែលអនុញ្ញាត | គោលបំណងសុវត្ថិភាព |
| :--- | :--- | :--- | :--- |
| `PATCH /api/orders/:id/status` | `verifyToken`, `requireRole(...)` | `admin`, `manager`, `kitchen`, `staff` | ការពារកុំឱ្យភ្ញៀវទូទៅ ឬអ្នកគ្មាន Token ប្តូរស្ថានភាព Order |
| `GET /api/staff` | `verifyToken`, `requireRole(...)` | `admin`, `manager` | ការពារទិន្នន័យបុគ្គលិក និងប្រាក់ឈ្នួល (`hourlyRate`, `phone`, `email`) |
| `GET /api/orders` | `optionalAuth` | Public / Staff | បង្ហាញទិន្នន័យពេញសម្រាប់ Staff តែលាក់ `phone` & `address` សម្រាប់ Guest |

### 2.2 Server-Authoritative Pricing & Order Integrity (`backend/src/controllers/orderController.js`)
1. **ការគណនាតម្លៃពី Database ជានិច្ច (`resolveDish`):**
   - ប្រព័ន្ធ **មិនជឿទុកចិត្តតម្លៃ (`price`/`unitPrice`) ដែលផ្ញើពី Client ឡើយ**។ តម្លៃមុខម្ហូបត្រូវទាញផ្ទាល់ពីតារាង `menu_items` ក្នុង SQLite។
   - ប្រសិនបើ Client ផ្ញើមុខម្ហូបដែលមិនមានក្នុង `menu_items` ប្រព័ន្ធនឹងបដិសេធជាមួយ HTTP `400 Bad Request` (ជំនួសឱ្យការប្រើ fallback price)។
2. **Unique `orderCode` Protection:**
   - បង្កើត `UNIQUE INDEX idx_orders_orderCode_unique ON orders(orderCode)` និងពិនិត្យការជាន់គ្នាក្នុង `createOrder` ដើម្បីធានាថា `GET /api/orders/:id` និង `PATCH /api/orders/:id/status` កំណត់អត្តសញ្ញាណ Order បានត្រឹមត្រូវ។

---

## 3. SQLite Architecture & Index Optimization

ប្រព័ន្ធប្រើប្រាស់ Node.js Native `node:sqlite` (`DatabaseSync`) ជាមួយការបំបែក File Database តាម Environment (`backend/database/db.js`)៖
- **Production / Dev:** `backend/data/restaurant.db`
- **Automated Testing (`NODE_ENV=test`):** `backend/data/restaurant.test.db` (មិនប៉ះពាល់ទិន្នន័យពិតឡើយ)

### 3.1 តារាង Indexes ក្នុង `backend/database/schema.sql`
```text
Query / Operation                                    SQLite Index Used
───────────────────────────────────────────────────  ──────────────────────────────────────────────
GET  /api/orders (KDS & Customer Polling 3.5s)   ──▶ idx_orders_createdAt & idx_orders_status_createdAt
PATCH /api/orders/:id/status (Table Free Check)  ──▶ idx_orders_table_status
DELETE /api/menu/:id (FK Restrict Check)         ──▶ idx_order_items_menuItemId
POST /api/orders (Dish Name Lookup LOWER)        ──▶ idx_menu_items_name_lower
POST /api/vouchers/verify (Code Lookup UPPER)    ──▶ idx_vouchers_code_upper
```

| Index Name | Table & Columns | មូលហេតុបន្ថែម / កែលម្អ |
| :--- | :--- | :--- |
| `idx_orders_orderCode_unique` | `orders(orderCode)` (`UNIQUE`) | លុប `idx_orders_orderCode` ដែលជាន់គ្នាចោល ហើយរក្សា Index តែមួយគត់ |
| `idx_orders_createdAt` | `orders(createdAt DESC)` | បង្កើនល្បឿន `ORDER BY createdAt DESC` ពេល Poll ទិន្នន័យ |
| `idx_orders_status_createdAt` | `orders(status, createdAt DESC)` | ជួយ Filter តាម Status ក្នុង KDS និង Stats Summary |
| `idx_orders_table_status` | `orders(tableNumber, status)` | ជួយពិនិត្យតុទំនេរលឿនពេលបិទ Order |
| `idx_order_items_menuItemId` | `order_items(menuItemId)` | បង្កើនល្បឿនពិនិត្យ Foreign Key (`ON DELETE RESTRICT`) |
| `idx_menu_items_name_lower` | `menu_items(LOWER(name))` | គាំទ្រ Case-insensitive search ពេលបង្កើត Order |
| `idx_vouchers_code_upper` | `vouchers(UPPER(code))` | គាំទ្រ Case-insensitive voucher verification |

---

## 4. Customer UI/UX Redesign

### 4.1 Floating Cart Bar & Custom Confirmation Modal
- **`frontend/src/pages/CustomerMenu.jsx`:**
  - របារកន្ត្រកខាងក្រោម (`mobile-floating-cart-bar`) បង្ហាញ **តែពេល `items.length > 0`** ប៉ុណ្ណោះ ដើម្បីកុំឱ្យបាំងមុខម្ហូបពេលកន្ត្រកទទេ។
- **`frontend/src/components/ConfirmModal.jsx`:**
  - បង្កើត Reusable Modal ជំនួស `window.confirm()` សម្រាប់បញ្ជាក់ពេលចុច `Clear Cart`។
  - គាំទ្រ ២ ភាសា (`km` / `en`), Dark/Light Mode, ចុចផ្ទៃខាងក្រៅ ឬ key `Escape` ដើម្បីបិទ។

### 4.2 Compact Order Confirmed / Receipt Modal (`OrderReceiptModal.jsx`)
- កំណត់ `.modal-receipt` ឱ្យមាន `max-height: 92vh; overflow: hidden; display: flex; flex-direction: column;` ដើម្បីឱ្យបង្ហាញពេញក្នុងអេក្រង់ **ដោយមិនបាច់ Scroll Modal ទាំងមូល**។
- បន្ថែម `.receipt-items-scroll` (`max-height: 145px; overflow-y: auto;`) តែលើបញ្ជីមុខម្ហូប (និងដោះចេញពេល Print `@media print`)។
- រៀបប៊ូតុង `Print 80mm Receipt` និង `Track Order Live` នៅជួរដេកជាមួយគ្នា (**២ Columns**)។

---

## 5. Kitchen KDS Redesign & State Sync

### 5.1 KDS Ticket Card Redesign (`KitchenDashboard.jsx` & `index.css`)
- លុប `LIVE KDS` badge ចេញពី Header ខាងលើ។
- កំណត់កម្ពស់ថេរ `height: 490px` លើ `.kds-ticket-card` និង `flex: 1; min-height: 0; overflow-y: auto;` លើ `.kds-items-list` ដើម្បីឱ្យគ្រប់ Card មានកម្ពស់ស្មើគ្នាជានិច្ច និងអាច scroll បានពេលមានមុខម្ហូបច្រើន។
- បង្ហាញរូបភាពម្ហូបតូច (`36px × 36px`, `border-radius: 8px`) នៅពីមុខមុខម្ហូបនីមួយៗ ជាមួយ fallback ពី `useMenu()` និង `onError`។
- រៀប Header របស់ Card ជា ២ ជួរ៖
  - **ជួរលើ៖** `ORD-XXXX` + Status Badge (ឆ្វេង) | ប៊ូតុង `Print` (ស្តាំ)
  - **ជួរក្រោម៖** `OVERDUE` Badge (ឆ្វេង) | ពេលវេលា `... ago` (ស្តាំ)

### 5.2 ជួសជុល Race Condition ពេលប្តូរ Status (`OrderContext.jsx`)
```text
[KitchenDashboard]           [OrderContext]                [Express Backend]
        │                          │                               │
        ├─ await updateOrderStatus─▶                               │
        │                          ├─ Optimistic UI ('cooking')    │
        │                          ├─ PATCH /orders/:id/status ───▶│
        │                          │                               │
        │         ┌────────────────┴────────────────┐              │
        │         │ Case A: 200 OK                  │              │
        │         │  ◀── true ──────────────────────┼──────────────┤
        │         │  ├─ Dispatch 'bistro_order_updated'            │
        │         │  ◀── true (Show Info Toast)     │              │
        │         ├─────────────────────────────────┤              │
        │         │ Case B: 401 / 403 / 500         │              │
        │         │  ◀── false ─────────────────────┼──────────────┤
        │         │  ├─ Revert back to 'pending'    │              │
        │         │  ◀── false (Show Error Toast)   │              │
        │         └─────────────────────────────────┘              │
```

---

## 6. Image & Seed Data Fixes

- **សម្អាត Database (`backend/data/restaurant.db`):** លុបទិន្នន័យ E2E test ចាស់ៗ (`E2E Grilled Salmon`, `E2E Specials ...`, `E2E-*` orders/vouchers) ចេញពី database អភិវឌ្ឍន៍។
- **ជួសជុល Link `404`:** ប្តូរ URL រូបភាពដែលខូច (`404`) របស់ `Wild Forest Truffle Tagliatelle` និង `Wood-Fired Burrata & Heirloom Fig` ទៅជា URL Unsplash ថ្មី (`200 OK`) ក្នុង `restaurant.db`, `backend/database/seed.js`, `frontend/src/data/mockData.js`, និង `frontend/src/components/DishFormModal.jsx`។
- **ការពារ Image Error Loop:** បន្ថែម `e.target.onerror = null;` ក្នុង `DishCard.jsx` និង `Culinary Highlights` នៃ `AdminMenu.jsx`។

---

> 📚 **បន្តអាន៖** [← ត្រឡប់ទៅ Week 3](./week-3-wiki.md) &nbsp;|&nbsp; [បន្តទៅ Week 5: Split Architecture & Testing →](./week-5-wiki.md)
