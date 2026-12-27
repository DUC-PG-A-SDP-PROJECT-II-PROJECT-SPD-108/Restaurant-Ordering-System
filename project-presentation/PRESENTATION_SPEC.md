# 🎤 Project Presentation Specification — Aura Bistro (ROS)

**Project:** Restaurant Ordering System (Aura Bistro)  
**Course:** Topic 5: Software Project Development (Year 3, Semester 2)  
**Target Duration:** 12 – 15 នាទី (រួមទាំង Live Demo 3 – 4 នាទី)  
**Total Slides:** 14 Slides  
**Recommended Aspect Ratio:** 16:9 Widescreen  

---

## 🎨 ការណែនាំរួមសម្រាប់ការរចនា Slide (Visual & Design Guidelines)
- **Color Palette (តុបតែងតាម Theme របស់គម្រោង):**
  - Primary Accent: Warm Amber / Terracotta (`#D97706` / `#B45309`)
  - Background: Clean Off-White / Cream (`#FAF8F5`) ឬ Dark Charcoal (`#1E1B18`) សម្រាប់ Title Slide
  - Text: Dark Slate (`#1F2937`) និង Muted Gray (`#6B7280`)
- **Typography:** ប្រើ Font ខ្មែរច្បាស់ងាយអាន (ដូចជា *Noto Sans Khmer* ឬ *Kantumruy Pro*) និង Font អង់គ្លេស (*Inter* / *Plus Jakarta Sans*)។
- **ច្បាប់មាសលើ Slide:** ប្រើពាក្យខ្លីៗ (Bullet Points ≤ 5 បន្ទាត់/Slide), ដាក់ Screenshot ផ្ទាល់ពីប្រព័ន្ធ និង Diagram ឱ្យច្រើនជាងអត្ថបទវែងៗ។

---

## 📑 សេចក្តីលម្អិតតាម Slide នីមួយៗ (Slide-by-Slide Specification)

---

### Slide 1: Title Slide (ផ្ទាំងបើកឆាក)
- **Slide Title:** **Aura Bistro — Restaurant Ordering System (ROS)**
- **Subtitle:** Full-Stack Dual-Mode Ordering, Kitchen Display System (KDS) & Admin Operations Platform
- **Content on Slide:**
  - ឈ្មោះមុខវិជ្ជា៖ *Topic 5: Software Project Development (Year 3, Semester 2)*
  - Logo របស់ហាង (`frontend/src/assets/logo.png`)
  - ឈ្មោះក្រុម / សមាជិកក្រុម និងកាលបរិច្ឆេទបង្ហាញ
- **Visual Suggestion:** ផ្ទៃខាងក្រោយរចនាបែប Modern Bistro ពណ៌ងងឹតបន្តិច ជាមួយ Mockup រូបភាពអេក្រង់ទូរស័ព្ទ (Customer Menu) និងកុំព្យូទ័រ (Admin/KDS)។
- **Speaker Notes (ពាក្យនិយាយ):**
  > «សួស្តីលោកគ្រូ និងមិត្តរួមថ្នាក់ទាំងអស់! ថ្ងៃនេះក្រុមយើងខ្ញុំនឹងធ្វើបទបង្ហាញអំពីគម្រោង **Aura Bistro — Restaurant Ordering System** ដែលជាប្រព័ន្ធគ្រប់គ្រងការកុម្ម៉ង់ម្ហូប និងប្រតិបត្តិការភោជនីយដ្ឋានពេញលេញ...»

---

### Slide 2: Problem Statement & Motivation (បញ្ហាប្រឈម និងដំណោះស្រាយ)
- **Slide Title:** **បញ្ហាប្រឈមក្នុងភោជនីយដ្ឋានប្រពៃណី (Problem Statement)**
- **Content on Slide:**
  - 📝 **ការកុម្ម៉ង់ដោយដៃ (Manual Order Taking):** យឺតយ៉ាវ, ងាយខុសមុខម្ហូប ឬភ្លេចចំណាំពិសេសរបស់ភ្ញៀវ
  - 🍳 **ការទំនាក់ទំនងទៅផ្ទះបាយ (Kitchen Bottleneck):** វិក្កយបត្រក្រដាសងាយបាត់ ពិបាកតាមដានថាចានណាធ្វើមុន ឬធ្វើរួចហើយ
  - 💸 **កំហុសគណនា និងស្តុក (Billing & Stock Errors):** គណនាបញ្ចុះតម្លៃខុស និងភ្ញៀវកុម្ម៉ង់ប៉ះម្ហូបអស់ពីស្តុក
  - 📊 **ខ្វះទិន្នន័យវិភាគ (Lack of Real-Time Insights):** ម្ចាស់ហាងពិបាកមើលចំណូលពិតប្រាកដ និងតុទំនេរ/ជាប់ភ្ញៀវភ្លាមៗ
- **Visual Suggestion:** តារាងប្រៀបធៀប ២ ជួរ៖ **Traditional Paper Workflow (ឆ្វេង)** vs **Aura Bistro Digital Flow (ស្តាំ)** ជាមួយ Icon សាមញ្ញៗ។
- **Speaker Notes:**
  > «ជាទូទៅនៅតាមភោជនីយដ្ឋានដែលប្រើក្រដាសកត់ត្រា ជារឿយៗជួបបញ្ហាខុសម្ហូប យឺតពេលម៉ោងភ្ញៀវច្រើន និងពិបាកបូកសរុបបញ្ជីចំណូល។ ហេតុនេះហើយទើបយើងបង្កើតប្រព័ន្ធ Aura Bistro នេះឡើងដើម្បីដោះស្រាយបញ្ហាទាំងនោះ។»

---

### Slide 3: Project Objectives & Scope (គោលបំណង និងវិសាលភាពគម្រោង)
- **Slide Title:** **គោលបំណង និងវិសាលភាពនៃប្រព័ន្ធ (Objectives & Scope)**
- **Content on Slide:**
  - **Dual-Mode Ordering:** គាំទ្រទាំង **Dine-In (QR Code តាមតុ)** និង **Takeaway / Delivery**
  - **៣ ផ្នែកស្នូល (3 Integrated Portals):**
    1. **Customer Storefront (`/`):** មើលម៉ឺនុយ, កុម្ម៉ង់, ប្រើ Voucher, ទូទាត់ Cash/KHQR, និងតាមដានម្ហូប
    2. **Kitchen Display System (KDS):** ផ្ទាំងចង្ក្រានបាយ Real-Time ៤ ដំណាក់កាល
    3. **Admin Console (`/admin-panel-bistro`):** គ្រប់គ្រងម៉ឺនុយ, តុ, បុគ្គលិក, ប្រូម៉ូសិន និងរបាយការណ៍លក់
- **Visual Suggestion:** ដ្យាក្រាមរង្វង់ ឬ 3-Column Cards បង្ហាញពីទំនាក់ទំនងរវាង Customer ➔ Kitchen ➔ Admin។
- **Speaker Notes:**
  > «ប្រព័ន្ធរបស់យើងបែងចែកជា ៣ ផ្នែកសំខាន់ៗដែលតភ្ជាប់គ្នាដោយស្វ័យប្រវត្តិ ចាប់ពីភ្ញៀវ Scan QR កុម្ម៉ង់ រហូតដល់ចុងភៅទទួលសំបុត្រ និង Admin ទទួលរបាយការណ៍ចំណូល។»

---

### Slide 4: User Roles & RBAC (តួនាទីអ្នកប្រើប្រាស់ និងសិទ្ធិប្រើប្រាស់)
- **Slide Title:** **តួនាទីអ្នកប្រើប្រាស់ និងប្រព័ន្ធការពារសិទ្ធិ (User Roles & RBAC)**
- **Content on Slide:**
  - **Guest / Customer:** មិនបាច់ Login (Scan QR តុ ឬ Takeaway, កុម្ម៉ង់, ហៅបុគ្គលិក, តាមដាន Order)
  - **Staff / Waiter (`staff`):** មើលស្ថានភាពតុ, ជួយទទួលកុម្ម៉ង់ និងបម្រើម្ហូប
  - **Kitchen Chef (`kitchen`):** ប្រើ KDS ផ្លាស់ប្តូរស្ថានភាពម្ហូប (`Pending` ➔ `Cooking` ➔ `Ready` ➔ `Served`)
  - **Manager (`manager`):** គ្រប់គ្រងម៉ឺនុយ, ស្តុក, តុ, Vouchers និងរបាយការណ៍
  - **Admin (`admin`):** សិទ្ធិពេញលេញ ១០០% រួមទាំងគ្រប់គ្រង Staff & HR និងលុបទិន្នន័យសំខាន់ៗ
- **Visual Suggestion:** តារាង Matrix (Roles vs Permissions) បង្ហាញសញ្ញា ✔️ / ❌ ឱ្យងាយមើលភាពខុសគ្នានៃសិទ្ធិ JWT RBAC។
- **Speaker Notes:**
  > «ដើម្បីសុវត្ថិភាព ប្រព័ន្ធប្រើប្រាស់ JWT Authentication និង Role-Based Access Control (RBAC) ដើម្បីកំណត់សិទ្ធិបុគ្គលិកនីមួយៗឱ្យច្បាស់លាស់។»

---

### Slide 5: System Architecture & Tech Stack (ស្ថាបត្យកម្មប្រព័ន្ធ)
- **Slide Title:** **ស្ថាបត្យកម្មប្រព័ន្ធ និងបច្ចេកវិទ្យា (System Architecture & Tech Stack)**
- **Content on Slide:**
  - **Frontend (`localhost:5173`):** React 18 + Vite 5 + React Router v6 + Tailwind CSS + Axios + `xlsx-js-style`
  - **Backend (`localhost:5050`):** Node.js (ESM) + Express.js (Modular MVC: Routes ➔ Middlewares ➔ Controllers ➔ Lib)
  - **Database:** Native SQLite (`node:sqlite` WAL Mode) + Supabase Schema Parity
  - **Real-Time Communication:** Server-Sent Events (SSE) សម្រាប់រុញ Order ទៅ KDS ភ្លាមៗ
- **Visual Suggestion:** Architecture Block Diagram (`Browser / Mobile` ⇄ `REST API + JWT + Rate Limiter (Port 5050)` ⇄ `SQLite WAL Engine`).
- **Speaker Notes:**
  > «ខាងបច្ចេកទេស យើងប្រើ React 18 ជាមួយ Vite នៅ Frontend និង Node.js Express នៅ Backend លើ Port 5050 ដោយប្រើរចនាសម្ព័ន្ធ Modular MVC និង Native SQLite WAL Mode ដែលមានល្បឿនលឿន។»

---

### Slide 6: Database Design & Capacity (ការរចនា Database និងសមត្ថភាពផ្ទុក)
- **Slide Title:** **រចនាសម្ព័ន្ធ Database (7 Core Tables & Practical Capacity)**
- **Content on Slide:**
  - **តារាងស្នូលទាំង ៧:** `users`, `categories`, `menu_items`, `restaurant_tables`, `orders`, `order_items`, `vouchers`
  - **Data Integrity & Automation:**
    - `7 Performance Indexes` សម្រាប់ Query លឿន
    - `SQLite Triggers` សម្រាប់គណនាចំនួនមុខម្ហូបក្នុង Category ស្វ័យប្រវត្តិ
    - `ON DELETE RESTRICT` ការពារការលុបម្ហូបដែលមានប្រវត្តិលក់ (Return HTTP 409)
  - **Practical Capacity:** គាំទ្រ 1,000 Orders/ថ្ងៃ ➔ 10 ឆ្នាំប្រើទំហំត្រឹម `~500 MB - 1 GB` ប៉ុណ្ណោះ
- **Visual Suggestion:** រូបភាព ERD (Entity Relationship Diagram) សង្ខេបបង្ហាញទំនាក់ទំនងរវាងតារាងទាំង ៧។
- **Speaker Notes:**
  > «Database របស់យើងមាន ៧ តារាងស្នូល រៀបចំដោយមាន Foreign Key, Indexes និង Triggers ស្វ័យប្រវត្តិ។ ទោះបីហាងមាន ១,០០០ កុម្ម៉ង់ក្នុងមួយថ្ងៃ ក៏ប្រព័ន្ធអាចដំណើរការបានរាប់សិបឆ្នាំដោយរលូន។»

---

### Slide 7: Customer Storefront Experience (បទពិសោធន៍អតិថិជន)
- **Slide Title:** **Customer Storefront — បទពិសោធន៍កុម្ម៉ង់របស់ភ្ញៀវ**
- **Content on Slide:**
  - **Responsive UI:** ប្រើប្រាស់ងាយស្រួលលើទូរស័ព្ទ (Bottom Nav Bar), Tablet និង Desktop
  - **Smart Menu & Filters:** ស្វែងរកម្ហូប, ច្រោះតាមប្រភេទទាំង ៦ (`Starters`, `Mains`, `Steaks`, `Pastas`, `Desserts`, `Drinks`), មុខម្ហូបអស់ស្តុកត្រូវបិទដោយស្វ័យប្រវត្តិ
  - **Customization & Service:** ជ្រើសរើស Options/ចំណាំពិសេស, ហៅបុគ្គលិក (`Call Waiter Modal`), និងអនុវត្តកូដ Voucher
- **Visual Suggestion:** Screenshot ៣ ផ្ទាំងតម្រៀបគ្នា៖ Customer Menu (Mobile View), Dish Detail Modal, និង Cart Page។
- **Speaker Notes:**
  > «សម្រាប់អតិថិជន យើងរចនា UI ឱ្យស្អាត និងស្រួលប្រើលើទូរស័ព្ទ។ ភ្ញៀវអាចជ្រើសរើសម្ហូប បន្ថែមចំណាំពិសេស ហៅអ្នករត់តុ និងបញ្ចូលកូដបញ្ចុះតម្លៃបានភ្លាមៗ។»

---

### Slide 8: Checkout, Bakong KHQR & Receipt (ការទូទាត់ប្រាក់ និងវិក្កយបត្រ)
- **Slide Title:** **ការទូទាត់ប្រាក់, Bakong KHQR & វិក្កយបត្រ 80mm**
- **Content on Slide:**
  - **Server-Side Financial Math (`orderMath.js`):** គណនា Subtotal, Discount, Delivery Fee, Tax និង Total នៅ Backend ការពារការកែតម្លៃពី Client
  - **Dual Payment Methods:** គាំទ្រការបង់ជា **Cash (សាច់ប្រាក់)** និង **Bakong KHQR**
  - **Auto Table Occupancy:** កុម្ម៉ង់ Dine-in ➔ តុប្តូរទៅ `Occupied` ស្វ័យប្រវត្តិ
  - **80mm Thermal Receipt & Live Tracker:** បង្កើតវិក្កយបត្របោះពុម្ពភ្លាមៗ និងតាមដានដំណាក់កាលម្ហូប (`TrackOrder`)
- **Visual Suggestion:** Screenshot ផ្ទាំង Checkout (Bakong KHQR Modal), Thermal Receipt 80mm, និង Order Tracker Progress Bar។
- **Speaker Notes:**
  > «ចំណុចសំខាន់នៃការទូទាត់ គឺរាល់ការគណនាលុយទាំងអស់ត្រូវបានផ្ទៀងផ្ទាត់នៅខាង Server (orderMath.js) ដើម្បីធានាសុក្រឹតភាព ១០០% រួមទាំងការទូទាត់តាម KHQR និងវិក្កយបត្រកម្តៅ 80mm។»

---

### Slide 9: Kitchen Display System — KDS (ប្រព័ន្ធផ្ទះបាយ)
- **Slide Title:** **Kitchen Display System (KDS) — ការគ្រប់គ្រងចង្ក្រានបាយ**
- **Content on Slide:**
  - **Real-Time Live Stream (SSE):** ពេលភ្ញៀវកុម្ម៉ង់ភ្លាម លោតចូលអេក្រង់ចង្ក្រានបាយភ្លាមដោយមិនបាច់ Refresh
  - **4-Stage Order Lifecycle:**
    `Pending` ➔ `Cooking` ➔ `Ready` ➔ `Served`
  - **Kitchen Alerts:** មានសំឡេងរោទិ៍ជូនដំណឹងពេលមាន Order ថ្មី និងសញ្ញា **Overdue Timer** ពេលចម្អិនយូរលើសកំណត់
  - **Auto Table Release:** ពេលម្ហូបប្តូរទៅ `Served` តុនឹងដូរមក `Available` (ទំនេរ) វិញដោយស្វ័យប្រវត្តិ
- **Visual Suggestion:** Screenshot នៃ `KitchenDashboard.jsx` បង្ហាញកាត Order តាមស្ថានភាពនីមួយៗ និង Status Flow Diagram។
- **Speaker Notes:**
  > «នៅក្នុងផ្ទះបាយ ចុងភៅប្រើប្រាស់ KDS ដើម្បីតាមដាន Order តាម ៤ ដំណាក់កាល។ នៅពេលម្ហូបត្រូវបានលើកជូនភ្ញៀវ (Served) ប្រព័ន្ធនឹងដោះលែងតុឱ្យទំនេរវិញដោយស្វ័យប្រវត្តិ។»

---

### Slide 10: Admin Console — 8 Modular Tabs (ផ្ទាំងគ្រប់គ្រង Admin)
- **Slide Title:** **Admin Console — មុខងារគ្រប់គ្រងទាំង ៨ ផ្នែក**
- **Content on Slide:**
  - **1. Dashboard:** ស្ថិតិចំណូលពិត (`Realized Revenue`), Active Orders, និងក្រាហ្វសង្ខេប
  - **2. Menu & 3. Categories:** បន្ថែម/កែ/លុបម្ហូប និងបិទ-បើកស្តុកភ្លាមៗ
  - **4. Floor Plan & 5. Table QR:** គ្រប់គ្រងតុទាំង ៨, ទទួលសំឡេងហៅបុគ្គលិក និងបង្កើត QR Placards
  - **6. Vouchers:** បង្កើតកូដបញ្ចុះតម្លៃ (% ឬ $) និងកំណត់ Min Spend
  - **7. Staff & HR:** គ្រប់គ្រងគណនីបុគ្គលិក, តួនាទី, Shift និងប្រាក់ម៉ោង
  - **8. Sales Report:** របាយការណ៍លក់, បោះពុម្ព A4 Landscape និង Export ជា **Excel (`.xlsx`)**
- **Visual Suggestion:** Grid Montage បង្ហាញ Screenshot នៃ Admin Dashboard, Floor Plan, Table QR, និង Sales Excel Export។
- **Speaker Notes:**
  > «Admin Console ត្រូវបានរៀបចំបំបែកជា ៨ Tabs ដាច់ដោយឡែកពីគ្នា ធ្វើឱ្យការគ្រប់គ្រងមុខម្ហូប តុ បុគ្គលិក និងការទាញរបាយការណ៍ Excel មានភាពរហ័ស និងមានរបៀបរៀបរយ។»

---

### Slide 11: Security & Performance (សុវត្ថិភាព និងល្បឿនប្រព័ន្ធ)
- **Slide Title:** **សុវត្ថិភាព និងប្រសិទ្ធភាពប្រព័ន្ធ (Security & Performance)**
- **Content on Slide:**
  - **Authentication & Protection:**
    - `bcryptjs` Password Hashing & JWT Token Expiration (Auto-logout on 401)
    - **In-Memory Rate Limiter:** ការពារ Brute-force លើ Login និងការទាយកូដ Voucher
    - **ACID Transactions:** ធានាទិន្នន័យ Order និង Order Items មិនដាច់ពាក់កណ្តាលទី
  - **Load Test Benchmarks (`tests/load-test.js`):**
    - Menu Read (50 concurrent): **420.9 RPS** | `p95 = 172.7ms` | `0 Errors`
    - KDS Polling (30 concurrent): **596.9 RPS** | `p95 = 51.7ms` | `0 Errors`
    - Concurrent Order Writes (20 concurrent): **176.1 RPS** | `p95 = 113.3ms` | `0 Errors`
- **Visual Suggestion:** Bar Chart បង្ហាញ Throughput (RPS) និង Response Time (p95 ms) ប្រៀបធៀបជាមួយ Limit។
- **Speaker Notes:**
  > «ក្រៅពីមុខងារ យើងក៏ផ្តោតខ្លាំងលើសុវត្ថិភាព និងល្បឿន។ តាមការធ្វើ Load Test ប្រព័ន្ធអាចទទួលសំណើបានដល់ជិត ៦០០ Requests ក្នុងមួយវិនាទី ដោយគ្មាន Error ឡើយ។»

---

### Slide 12: Quality Assurance & Testing (ការធ្វើតេស្ត និងធានាគុណភាព)
- **Slide Title:** **ការធ្វើតេស្តប្រព័ន្ធ (QA & Automated Testing Summary)**
- **Content on Slide:**
  - **Frontend Production Build:** `vite build` ជោគជ័យ ១០០% គ្មាន Error
  - **Unit Tests (`tests/unit/`):** ផ្ទៀងផ្ទាត់ `orderMath` និង `date.utils`
  - **Automated Integration, E2E & Security Suites:** គ្របដណ្តប់លើ Auth/RBAC, Categories, Menu, Orders/KDS, Vouchers, Staff HR, Stats, E2E Workflow និង Security (`01`–`09`)
  - **Load Test & UAT:** ឆ្លងកាត់ 4/4 Load Scenarios និងមានឯកសារ `UAT_PLAN.md` / `UAT_CHECKLIST.html` សម្រាប់អ្នកប្រើប្រាស់ពិត
- **Visual Suggestion:** Test Results Dashboard Card (Unit + E2E + Security + Load Test — 100% PASS Badge)។
- **Speaker Notes:**
  > «រាល់មុខងារទាំងអស់ត្រូវបានផ្ទៀងផ្ទាត់តាមរយៈ Unit Tests, Automated E2E Tests, Security Tests និង Load Tests ដើម្បីធានាថាប្រព័ន្ធដំណើរការត្រឹមត្រូវមុនពេលដាក់ឱ្យប្រើប្រាស់។»

---

### Slide 13: Live System Demo Plan (ផែនការបង្ហាញប្រព័ន្ធផ្ទាល់)
- **Slide Title:** **Live Demo — ដំណើរការប្រព័ន្ធជាក់ស្តែង (3–4 នាទី)**
- **Content on Slide (ជំហានបង្ហាញផ្ទាល់លើអេក្រង់):**
  1. **Customer View (`/`):** ជ្រើសរើសតុ Dine-in, បន្ថែមម្ហូប, ប្រើកូដ `WELCOME10`, និងដាក់ Order (KHQR / Cash)
  2. **Kitchen KDS:** បង្ហាញ Order ថ្មីលោតចូលភ្លាមៗ ➔ ចុច `Start Cooking` ➔ `Mark Ready` ➔ `Serve`
  3. **Admin Console:** បង្ហាញតុដូរមក `Available` វិញ, ចំណូលកើនលើ Dashboard, និង Export Excel
- **Visual Suggestion:** Flowchart ខ្លី ៣ ជំហាន (`1. Guest Order` ➔ `2. Kitchen KDS` ➔ `3. Admin Report`)។
- **Speaker Notes:**
  > «ឥឡូវនេះសូមអញ្ជើញលោកគ្រូ និងមិត្តរួមថ្នាក់ទស្សនាការបង្ហាញប្រព័ន្ធផ្ទាល់ (Live Demo) ចាប់ពីភ្ញៀវកុម្ម៉ង់រហូតដល់ចេញរបាយការណ៍។» *(បើក Browser បង្ហាញផ្ទាល់)*

---

### Slide 14: Conclusion, Future Work & Q&A (សន្និដ្ឋាន និងសំណួរ-ចម្លើយ)
- **Slide Title:** **សន្និដ្ឋាន, ទិសដៅអភិវឌ្ឍន៍បន្ត និងសំណួរ-ចម្លើយ**
- **Content on Slide:**
  - **សមិទ្ធផលសម្រេចបាន (Key Takeaways):**
    - ប្រព័ន្ធ Dual-Mode ពេញលេញ (Customer, Kitchen KDS, Admin 8 Tabs)
    - គណនាហិរញ្ញវត្ថុសុក្រឹតនៅ Server, រហ័ស និងឆ្លងកាត់ការតេស្តគ្រប់ជ្រុងជ្រោយ
  - **ទិសដៅអភិវឌ្ឍន៍បន្ត (Future Enhancements):**
    - ភ្ជាប់ Bakong KHQR Live Production API ពេញលេញជាមួយធនាគារ
    - បន្ថែមការគាំទ្រ Cloud Database (Supabase PostgreSQL) សម្រាប់សាខាច្រើន (Multi-branch)
    - បន្ថែមកម្មវិធីសមាជិកភ្ញៀវ (Loyalty Points) និងការព្រីនតាម Bluetooth Printer ដោយផ្ទាល់
  - **Thank You & Q&A:** *«សូមអរគុណ! តើមានសំណួរអ្វីដែរឬទេ?»*
- **Visual Suggestion:** ផ្ទាំងអរគុណស្អាតបែប Minimalist ជាមួយ Contact / GitHub Repo QR Code។
- **Speaker Notes:**
  > «សរុបមក ប្រព័ន្ធ Aura Bistro បានសម្រេចគោលដៅទាំងអស់ដែលបានកំណត់។ សូមអរគុណចំពោះការយកចិត្តទុកដាក់ស្តាប់! យើងខ្ញុំរីករាយនឹងទទួលសំណួរពីលោកគ្រូ និងមិត្តរួមថ្នាក់។»
