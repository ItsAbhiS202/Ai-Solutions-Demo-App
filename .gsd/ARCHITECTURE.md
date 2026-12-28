# ARCHITECTURE.md

## Source Analysis (`build.zip`)
Inspected production source maps extracted from `build.zip` (61 app source files + `index.css`):
- **Original Stack**: Create React App, React, Tailwind CSS, `lucide-react`, `animejs`, `minisearch`, `idb`, `xlsx`.
- **Original Modules (10)**: `gateway`, `daybook`, `sales`, `repairs`, `inventory`, `pc_builder`, `parties`, `inquiries`, `dashboard`, `settings`.
- **Original External Couplings (to eliminate completely)**:
  - `config/firebaseConfig.js` & `services/api.js` (Firebase Auth, Firestore, Storage)
  - `services/sheetsApi.js` (Google Apps Script URL)
  - `services/aiParserService.js` (NVIDIA / Gemini proxy endpoints)
  - `services/offlineQueue.js` (cloud sync queue — unnecessary when browser-local)
- **Original Branding & Niche Couplings (to remove completely)**:
  - `"Shree Computers"` / `"Shree ERP"` in 38 files + `shree_stamp.png`, `logo orig.png`, `payment-qr.jpeg`, `bankDetails.js`, `defaultTerms.js`.
  - `components/PcBuilder.jsx` (3,646 lines) — dropped completely per user instruction.
  - Computer/PC hardware terminology in 48 files (replaced with universal business/service copy).
  - Hardcoded GST/HSN/INR/UPI in 33 files (replaced with configurable currency + tax settings).

## Target Architecture (Clean Demo ERP)
Rooted cleanly inside a single modern frontend app (e.g., `demo-app/` or workspace `src/` — decided during Phase 1 planning):

```
src/
├── main.tsx
├── index.css                  # Rebuilt design tokens (Light/Dark + Accent palettes + print styles)
├── types/
│   └── erp.ts                 # Clean TypeScript domain models (brand-free, niche-neutral)
├── storage/
│   ├── db.ts                  # IndexedDB wrapper (idb) for entities, attachments, recycle bin, logs
│   ├── preferences.ts         # localStorage wrapper for theme, accent, currency, tax, business profile
│   └── seedData.ts            # Realistic, generic, niche-neutral sample dataset + reset factory
├── store/
│   └── useErpStore.ts         # Zustand store hydrated from IndexedDB, auto-persisting every mutation
├── services/
│   ├── searchEngine.ts        # MiniSearch local global index across all 9 modules
│   ├── quickAddParser.ts      # Deterministic offline NLP-lite parser (zero external APIs)
│   └── exportService.ts       # Lazy-loaded SheetJS (xlsx), CSV, and JSON backup/restore
├── utils/
│   ├── formatters.ts          # Dynamic currency/tax/date/number formatting
│   ├── invoiceMath.ts         # Pure line-item subtotal, discount, tax, balance calculations
│   └── imageCompressor.ts     # Client-side canvas image compression for IndexedDB attachments
├── components/
│   ├── ui/                    # Rebuilt design system primitives (Button, Card, Badge, Modal, Drawer, Table, Toast, AnimatedNumber, EmptyState)
│   ├── layout/                # AppShell, Sidebar, Topbar, MobileNav, GlobalSearchModal, SmartQuickAddBar, PrivacyLock, ShortcutsModal
│   ├── print/                 # Clean brand-free printable InvoiceCard & ServiceOrderSlip
│   └── modules/               # 9 clean feature modules:
│       ├── gateway/
│       ├── daybook/
│       ├── sales/
│       ├── serviceOrders/
│       ├── inventory/
│       ├── accounts/
│       ├── inquiries/
│       ├── dashboard/
│       └── settings/
└── App.tsx                    # MotionConfig + active module animated switcher
```

## Persistence Strategy (100% Browser Local)
- **`localStorage`**:
  - Theme mode (`light` / `dark` / `system`) & Accent palette (`indigo` / `teal` / `emerald` / `violet`)
  - Demo role (`admin` / `manager` / `staff`)
  - White-label business profile (display name, tagline, address, phone, email, tax ID, footer terms, invoice/order prefixes)
  - Currency symbol/code & Tax label/default rate
  - Accountant Mode toggle, Privacy Lock PIN hash (demo-only local blur), sidebar collapsed state
- **`IndexedDB`** (`demo_erp_v1`):
  - Object stores: `sales`, `serviceOrders`, `products`, `categories`, `accounts`, `inquiries`, `daybook`, `activityLogs`, `recycleBin`, `attachments` (compressed data URLs / blobs)
  - Every mutation updates Zustand state immediately (optimistic zero-latency UI) and persists asynchronously to IndexedDB.
  - **Reset Demo Data** clears all stores and re-seeds the fresh deterministic sample dataset with instant toast feedback.

## Rebuilt Color & Theme System (Direction)
- **Light Mode**: Crisp porcelain/slate canvas (`#F8FAFC`), pure white elevated cards (`#FFFFFF`), subtle cool hairline borders (`#E2E8F0`), deep charcoal headings (`#0F172A`), calm slate body (`#334155`).
- **Dark Mode**: Rich obsidian-slate canvas (`#0B1120`), layered elevated panels (`#111827` / `#1E293B`), translucent hairline borders (`rgba(148,163,184,0.16)`), crisp off-white headings (`#F8FAFC`).
- **Live Switchable Accents** (CSS custom properties `--accent-50` .. `--accent-700`):
  - **Electric Indigo** (default) — modern SaaS clarity
  - **Ocean Teal** — calm analytical ERP
  - **Forest Emerald** — clean finance/operations
  - **Royal Violet** — bold executive polish
- **Semantic Tokens**: Success (Emerald), Warning (Amber), Danger (Rose), Info (Sky) — distinct, AA-compliant foreground/background pairs in both modes.
- **Typography**: `Plus Jakarta Sans` (display/headings), `Inter` (UI/body), `JetBrains Mono` + `tabular-nums` (currency, SKUs, invoice numbers, KPIs).
