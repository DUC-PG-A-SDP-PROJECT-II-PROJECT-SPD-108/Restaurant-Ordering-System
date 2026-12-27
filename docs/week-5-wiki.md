# 🧪 Week 5: Split Architecture, Financial Reporting & Automated Testing / Record Strategy
## 🍽️ Project Name: Restaurant Ordering System (ROS) — Aura Bistro
**Course / Topic:** Topic 5: Software Project Development (Year 3, Semester 2)  
**Document Version:** 1.0.0  
**Date:** December 2026  
**Tech Stack:** React 18 (Modular Split Architecture), `xlsx-js-style`, Node.js Test Runner, GitHub Actions CI  

> 📚 **Wiki Navigation:** [Week 1](./week-1-wiki.md) &bull; [Week 2](./week-2-wiki.md) &bull; [Week 3](./week-3-wiki.md) &bull; [Week 4](./week-4-wiki.md) &bull; **Week 5**

---

## 📑 តារាងមាតិកា (Table of Contents)
1. [១. សង្ខេបសមិទ្ធផលក្នុងសប្តាហ៍ទី ៥ (Week 5 Executive Summary & Milestones)](#1-executive-summary--milestones)
2. [២. ស្ថាបត្យកម្មបំបែកផ្នែកក្នុង Frontend (Split Architecture Refactoring)](#2-frontend-split-architecture)
3. [៣. ប្រព័ន្ធរបាយការណ៍លក់ ការ Print ក្រដាសផ្តេក និង Excel Export (Sales Reports, Print & Excel)](#3-sales-reports-print--excel-export)
4. [៤. ប្រព័ន្ធធ្វើតេស្តស្វ័យប្រវត្តិ និង Load Testing (Automated Testing & Load Testing)](#4-automated-testing--load-testing)
5. [៥. យុទ្ធសាស្ត្រកត់ត្រាក្នុងការធ្វើតេស្ត (Test Record Strategy & Defect Log)](#5-test-record-strategy--defect-log)
6. [៦. លទ្ធផលផ្ទៀងផ្ទាត់សរុប និងជំហានបន្ទាប់ (Final Verification Summary)](#6-final-verification-summary)

---

## 1. Executive Summary & Milestones

នៅក្នុងសប្តាហ៍ទី ៥ (Week 5) ក្រុមការងារបានអនុវត្ត **Split Architecture** ដើម្បីរៀបចំកូដ Frontend Admin Console ឱ្យមានលក្ខណៈ Modular ងាយថែទាំ, កែលម្អមុខងារ **Sales Reports** (Full Screen, A4 Landscape Print, Real `.xlsx` Export), និងបង្កើត **Test Record Strategy** ដោយស្វ័យប្រវត្តិសម្រាប់ការត្រួតពិនិត្យគុណភាព និងការការពារគម្រោង។

### 🎯 សមិទ្ធផលសំខាន់ៗ (Key Milestones Achieved):
* **Admin Console Split Architecture:** បំបែក `AdminMenu.jsx` ពី **៤,៤៥២ បន្ទាត់** មកនៅ **១,៤២៨ បន្ទាត់** (-៦៨%) ទៅជា ៨ Tab Components និង Excel Export Utility។
* **Sales Reports & Ledger UX:** ដក `cancelled` orders ចេញពីចំណូល, ប្រើពណ៌ Brand ស្អាត, បង្ហាញ `Date & Time`, កាត់អក្សរ `Items` ជាមួយ `...` (ចុចពង្រីក ១ មុខ ១ បន្ទាត់បាន), និងបន្ថែម `Full Screen` mode (`Esc` ដើម្បីចេញ)។
* **A4 Landscape Monochrome Print:** រៀបចំ `@page sales-landscape` ឱ្យ Print ជាក្រដាសផ្តេក A4 ពណ៌ Minimal ខ្មៅ-ស-ប្រផេះ បង្ហាញគ្រប់ Column ពេញលេញ។
* **Real Excel (`.xlsx`) Export:** ប្តូរពី CSV ទៅ `.xlsx` ដោយប្រើ `xlsx-js-style` (Dynamic Import) កំណត់ទទឹង Column, Text Format (`Phone`, `Table`), Currency Format, `wrapText`, និងជួរ `TOTAL`។
* **Automated Testing, Load Test & Record Logger:** សម្រេចបាន **៥២ / ៥២ PASS** លើ Backend/E2E/Security Tests, **០% Error Rate** ក្នុង Load Test, និងប្រព័ន្ធកត់ត្រាស្វ័យប្រវត្តិទៅ `TEST_EXECUTION_LOG.md`។

---

## 2. Frontend Split Architecture

ដើម្បីដោះស្រាយបញ្ហា Monolithic File (`AdminMenu.jsx` មានទំហំធំពេក) យើងបានបំបែក Admin Console ជា **Shell + Feature Tabs + Utilities** ក្រោម `frontend/src/features/admin/`៖

```text
frontend/src/
├── pages/
│   └── AdminMenu.jsx                  # Admin Shell: Sidebar, TopBar, Auth/RBAC, Station Router & Shared Modals
└── features/
    └── admin/
        ├── utils/
        │   └── salesExcelExport.js    # Excel (.xlsx) generation with xlsx-js-style
        └── tabs/
            ├── AdminDashboardTab.jsx  # Station: 'dashboard' (KPIs, Highlights, Floor Glance)
            ├── AdminMenuTab.jsx       # Station: 'menu' (Dish CRUD & Stock Toggle)
            ├── AdminCategoriesTab.jsx # Station: 'categories' (Category CRUD)
            ├── AdminFloorPlanTab.jsx  # Station: 'floor' (Tables & Call Waiter Requests)
            ├── AdminVouchersTab.jsx   # Station: 'discounts' (Promo Codes & Featured Banner)
            ├── AdminTableQrTab.jsx    # Station: 'qr' (Table QR Placards & Printing)
            ├── AdminSalesReportTab.jsx# Station: 'analytics' (KPIs, Charts, Ledger & Exports)
            └── AdminStaffHrTab.jsx    # Station: 'staff_hr' (Staff Roster & Duty Status)
```

*(ចំណាំ៖ Station `'orders'` ត្រូវបានបំបែករួចស្រេចនៅក្នុង `frontend/src/pages/KitchenDashboard.jsx`)*

### គោលការណ៍សំខាន់ៗនៃ Split Architecture:
1. **Local State Isolation:** State ដែលប្រើតែក្នុង Tab មួយ (ឧ. `salesDateFilter`, `salesSearchQuery`, `isLedgerFullscreen`, `expandedLedgerOrderIds`) ត្រូវបានផ្លាស់ទីទៅក្នុង `AdminSalesReportTab.jsx` ផ្ទាល់។
2. **Lazy Code Splitting:** Library `xlsx-js-style` (`~627 kB`) ត្រូវបាន load តាមរយៈ Dynamic `import('xlsx-js-style')` តែពេលអ្នកប្រើចុច `Export Excel (.xlsx)` ប៉ុណ្ណោះ ធ្វើឱ្យទំព័រ Admin បើកលឿន។

---

## 3. Sales Reports, Print & Excel Export

### 3.1 ការកែលម្អទំព័រ Sales Reports (`AdminSalesReportTab.jsx`)
- **Revenue Accuracy:** ដក Order ដែលមាន `status === 'cancelled'` ចេញពីការគណនា `GROSS SALES`, `ORDER VOLUME`, `BAKONG KHQR`, `CASH COLLECTED`, និង `Top Selling Dishes` (តែនៅរក្សាបង្ហាញក្នុងតារាង Ledger សម្រាប់ Audit)។
- **Color Palette Refresh:** ដកពណ៌ក្រហម (`#e11d48`) និងបៃតង (`#10b981`) ចេញ ដោយប្រើពណ៌ Warm Amber (`#d97706`), Slate (`#475569`), និង Orange (`btn-primary`)។
- **Order Transactions Ledger:**
  - កំណត់កម្ពស់ Scroll `.sales-ledger-scroll` (`max-height: 640px`) ជាមួយ `sticky` Header (`<thead>`)។
  - ជួរ `Date & Time` បង្ហាញទាំងថ្ងៃខែ និងម៉ោង។
  - ជួរ `Items` កាត់បង្ហាញ ១ បន្ទាត់ជាមួយ `...` ហើយចុចលើវាដើម្បីបើកមើល **១ មុខ ១ បន្ទាត់**។
  - ប៊ូតុង **`Full Screen`** ពង្រីកតារាងពេញអេក្រង់ (`z-index: 1150`) និងចុច `Escape` ដើម្បីចេញ។

### 3.2 Print Sales Report (`A4 Landscape` + Minimal Monochrome)
- ប្រើ Named CSS Page `@page sales-landscape { size: A4 landscape; margin: 10mm; }` ក្នុង `frontend/src/index.css` ដើម្បីកុំឱ្យប៉ះពាល់ការ Print វិក្កយបត្រ 80mm។
- តម្រៀប KPI Cards ជា **៤ Columns** នៅជួរតែមួយ, Payment/Top Dishes ជា **២ Columns**, បំបែកជួរ `Items` ជា **១ មុខ ១ បន្ទាត់** ដោយស្វ័យប្រវត្តិ, និងប្រើពណ៌ខ្មៅ-ប្រផេះ-ស ស្អាតសម្រាប់ម៉ាស៊ីនព្រីន។

### 3.3 Export Excel (`.xlsx`) (`salesExcelExport.js`)
| បញ្ហា CSV ចាស់ | ដំណោះស្រាយ `.xlsx` ថ្មី (`xlsx-js-style`) |
| :--- | :--- |
| `Date` ចេញ `########` និងដាច់ក្បាល Column | កំណត់ `ws['!cols']` តាមទទឹងពិតនៃ Column នីមួយៗ |
| `Phone` ចេញ `9.7E+08` និង `Table` បាត់លេខ `0` | កំណត់ Cell Type ជា Text (`t: 's'`, `z: '@'`) លើ `Phone` និង `Table Number` |
| លុយបង្ហាញ `308.5` (គ្មាន `.50`) | កំណត់ Format `$#,##0.00` លើជួរលុយទាំងអស់ |
| `Items Ordered` កាត់ដាច់ និងមានចន្លោះសធំ | បើក `wrapText: true`, `vertical: 'top'`, `hpt` តាមចំនួនមុខម្ហូប (១ មុខ ១ បន្ទាត់) |
| គ្មានសរុបចុងក្រោយ | បន្ថែមជួរ **`TOTAL`** សរុបនៅខាងក្រោម (ដក `cancelled` orders ចេញ) |

---

## 4. Automated Testing & Load Testing

### 4.1 Isolated Test Pipeline (`npm test` & `npm run test:all`)
- **Test Orchestrator (`tests/run-tests-with-server.js`):** បង្កើត `restaurant.test.db` ថ្មី (`tests/setup-test-db.js`), បើក Server លើ Port `5051` (`NODE_ENV=test`), រត់ Suites ទាំង ៩ (**៥២ Test Cases**), រួចបិទ Server ដោយស្វ័យប្រវត្តិ។
- **CI Integration:** `.github/workflows/test.yml` រត់ `npm test` ស្វ័យប្រវត្តិលើ GitHub Actions។

### 4.2 API Load Test (`tests/load-test.js` — `npm run test:load`)
រត់លើ Port `5052` ជាមួយ `restaurant.test.db` (រួមមាន 10 warm-up requests) លើ ៤ Scenarios៖
1. **Menu & Categories Read Spike:** `50 concurrent` / `200 reqs` (`GET /menu`, `GET /categories`)
2. **KDS Order Polling Burst:** `30 concurrent` / `150 reqs` (`GET /orders?page=1&limit=20`)
3. **Concurrent Order Creation (Write Test):** `20 concurrent` / `100 orders` (`POST /orders`)
4. **Mixed Realistic Workload (10s):** `25 concurrent` (`70%` Reads, `20%` Order Writes, `10%` KDS `PATCH` Updates)

---

## 5. Test Record Strategy & Defect Log

ដើម្បីបំពេញតាមស្តង់ដារ **Test Record Strategy** សម្រាប់ការត្រួតពិនិត្យរបស់គ្រូ ([`TEST_RECORD_STRATEGY.md`](./TEST_RECORD_STRATEGY.md))៖
- **Automated Logger ([`tests/utils/recordLogger.js`](./tests/utils/recordLogger.js)):** កត់ត្រារាល់ការរត់ `npm test` និង `npm run test:load` ដោយស្វ័យប្រវត្តិ (Run ID, Timestamp, Git Branch & Commit, Passed/Failed, Duration, Metrics) ចូលក្នុង៖
  - [`TEST_EXECUTION_LOG.md`](./TEST_EXECUTION_LOG.md)
  - [`tests/reports/test-history.json`](./tests/reports/test-history.json)
- **Manual & Automated Test Case Inventory:** ១២ Test Cases (`TC-01`–`TC-12`) គ្របដណ្តប់ទាំង **Positive** និង **Negative** cases។
- **Defect / Bug Fix Record:** កត់ត្រា និងផ្ទៀងផ្ទាត់ `BUG-001` (KDS Race Condition), `BUG-002` (`totalRevenue` ReferenceError), `BUG-003` (Excel Export Formatting), និង `BUG-004` (Broken Dish Images) ទៅជា `Verified`។

---

## 6. Final Verification Summary

| ផ្នែកផ្ទៀងផ្ទាត់ (Verification Check) | Command | លទ្ធផល (Result) |
| :--- | :--- | :--- |
| **Frontend Production Build** | `npm --prefix frontend run build` | **PASS** (`184 modules transformed`, 0 errors) |
| **API, E2E & Security Tests** | `npm test` | **PASS** (`52 / 52` passed, `0` failed) |
| **API Load Test (4 Scenarios)** | `npm run test:load` | `0 Errors` ក្នុង 1,728 requests (Scenarios 2–4 **PASS**: KDS p95 `52.9ms`, Writes p95 `107.7ms`; Scenario 1 `50c` p95 `182.7ms` លើសគោលដៅ `150ms` បន្តិច) |
| **Test Record Persistence** | `recordLogger.js` | កត់ត្រា `RUN-001` & `RUN-002` ចូល `TEST_EXECUTION_LOG.md` ជោគជ័យ |

---

## 7. University Project Defense Q&A (សំណួរ-ចម្លើយការពារគម្រោង)

1. **ហេតុអ្វីបានជាបំបែក `AdminMenu.jsx` ទៅជា Split Architecture?**
   - ព្រោះពីមុន `AdminMenu.jsx` មានរហូតដល់ ៤,៤៥២ បន្ទាត់ ដែលពិបាកថែទាំ និងងាយជាន់កូដគ្នាក្នុងក្រុម។ ក្រោយបំបែកជា ៨ Tab Components និង Utility ទំហំ File មេថយចុះ ៦៨% (នៅ ១,៤២៨ បន្ទាត់) ហើយ `xlsx-js-style` ត្រូវបាន Load តែពេល Export Excel ប៉ុណ្ណោះ។
2. **ហេតុអ្វីបានជាប្តូរការ Export Sales Report ពី `.csv` ទៅ `.xlsx`?**
   - ព្រោះ `.csv` ធម្មតាមិនអាចកំណត់ទទឹង Column ឬប្រភេទទិន្នន័យបានទេ (ធ្វើឱ្យ `Date` ចេញ `########` និងលេខទូរស័ព្ទ `096...` ក្លាយជា `9.7E+08`)។ ការប្រើ `xlsx-js-style` ដោះស្រាយបញ្ហានេះទាំងស្រុង ដោយរក្សា Format Text, Currency `$0.00`, `wrapText`, និងជួរ `TOTAL`។
3. **តើ Test Record Strategy របស់អ្នកការពារទិន្នន័យពិតយ៉ាងដូចម្តេច?**
   - រាល់ Automated Test (`npm test` និង `npm run test:load`) រត់លើ `NODE_ENV=test` និង Database ដាច់ដោយឡែក `restaurant.test.db` លើ Port `5051`/`5052` ហើយលទ្ធផលត្រូវបានកត់ត្រាដោយស្វ័យប្រវត្តិទៅ `TEST_EXECUTION_LOG.md` និង `tests/reports/test-history.json`។

---

> 📚 **Wiki Navigation:** [← ត្រឡប់ទៅ Week 4](./week-4-wiki.md) &nbsp;|&nbsp; [ទំព័រដើម README](../README.md)
