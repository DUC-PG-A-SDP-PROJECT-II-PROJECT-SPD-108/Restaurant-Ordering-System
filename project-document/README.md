# 📁 Project Documentation — Restaurant Ordering System (Aura Bistro)

**Course / Topic:** Topic 5: Software Project Development (Year 3, Semester 2)  
**Version:** 1.0.0  
**Last Updated:** December 2026  

---

## ១. សេចក្តីផ្តើម (Project Overview)
**Aura Bistro — Restaurant Ordering System (ROS)** គឺជាប្រព័ន្ធគ្រប់គ្រងការបញ្ជាទិញម្ហូបអាហារ និងប្រតិបត្តិការភោជនីយដ្ឋានបែប Dual-Mode (Dine-In QR Table & Takeaway/Delivery) ដែលរួមបញ្ចូល៖
- **Customer Storefront:** មើលមុខម្ហូប, កែប្រែជម្រើសម្ហូប, កន្ត្រកទំនិញ, ប្រើ Voucher, ទូទាត់ប្រាក់ (Cash / Bakong KHQR), វិក្កយបត្រ 80mm, និងតាមដានការចម្អិនផ្ទាល់។
- **Kitchen Display System (KDS):** ផ្ទាំងទទួលការកម្ម៉ង់ពេលវេលាជាក់ស្តែង (`Pending` ➔ `Cooking` ➔ `Ready` ➔ `Served`) ជាមួយសំឡេងជូនដំណឹង និងម៉ោង Overdue។
- **Admin Console:** គ្រប់គ្រង Dashboard, Menu & Stock, Categories, Floor Plan & Service Bells, Vouchers, Table QR Placards, Sales Reports (A4 Landscape Print & `.xlsx` Export), និង Staff & HR។

---

## ២. បច្ចេកវិទ្យាប្រើប្រាស់ (Tech Stack)
| ផ្នែក (Layer) | បច្ចេកវិទ្យា (Technology) |
| :--- | :--- |
| **Frontend** | React 18, Vite 5, React Router v6, Axios, `xlsx-js-style`, CSS3 Design System |
| **Backend** | Node.js v24, Express.js, JWT (`jsonwebtoken`), Role-Based Access Control (RBAC) |
| **Database** | SQLite Native (`node:sqlite` / `DatabaseSync`) + `schema.sql` (7 Tables, 7 Performance Indexes) |
| **Testing & CI** | Node.js Native Test Runner (`fetch` + `node:assert`), Load Test (`tests/load-test.js`), GitHub Actions |

---

## ៣. តារាងមាតិកាឯកសារ (Documentation Index)

| ផ្នែក | ឯកសារ | ការពិពណ៌នា |
| :--- | :--- | :--- |
| **01. Architecture** | [SYSTEM_ARCHITECTURE.md](./01-architecture/SYSTEM_ARCHITECTURE.md) | ស្ថាបត្យកម្ម Client-Server, Frontend Split Architecture, Backend MVC & SQLite Indexes |
| **02. User Requirements** | [USER_REQUIREMENTS.md](./02-user-requirements/USER_REQUIREMENTS.md) | តួនាទីអ្នកប្រើប្រាស់ (5 Roles), Functional (`FR-01`–`FR-05`) & Non-Functional Requirements |
| **03. Test Results** | [TEST_RESULTS_SUMMARY.md](./03-test-results/TEST_RESULTS_SUMMARY.md) | លទ្ធផល Build, Automated Tests (`52/52 PASS`), Load Test, Test Cases & Defect Log |

---

## ៤. ឯកសារយោងបន្ថែម (Related References)
- **Weekly Wiki:** [Week 1](../docs/week-1-wiki.md) &bull; [Week 2](../docs/week-2-wiki.md) &bull; [Week 3](../docs/week-3-wiki.md) &bull; [Week 4](../docs/week-4-wiki.md) &bull; [Week 5](../docs/week-5-wiki.md)
- **Test Strategy & Execution Logs:** [TEST_RECORD_STRATEGY.md](../docs/testing/TEST_RECORD_STRATEGY.md) &bull; [TEST_EXECUTION_LOG.md](../docs/testing/TEST_EXECUTION_LOG.md)
- **Database Specification:** [database-analysis.md](../docs/database-analysis.md)
