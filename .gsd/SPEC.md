# SPEC.md — Project Specification

> **Status**: `FINALIZED`

## Vision
Build a polished, production-grade, client-ready **Operations & ERP Demo Web App** inspired by the core workflows discovered in `build.zip`, rebuilt cleanly from scratch with **zero brand names**, **zero niche-specific terminology**, **zero external APIs or cloud storage**, and a **completely redesigned color, theme, and motion system**. Every piece of data lives temporarily in the user's browser cache (`localStorage` + `IndexedDB`) with realistic generic sample data, instant white-label customization in Settings, and smooth 60fps animations suitable for live client showcases.

## Goals
1. **Universal, Brand-Free Showcase**: Remove all occurrences of original branding (`Shree Computers`, `Shree ERP`, logos, stamps, payment QRs, bank details) and replace with editable generic placeholders (`Demo ERP` / `Your Business Name`) configurable live during client demos.
2. **Niche-Neutral Workflows (9 Core Modules)**: Retain and modernize the proven operational modules from `build.zip` while completely removing **PC Builder** and all computer/hardware-specific copy, categories, and fields, plus replacing hardcoded `GST/HSN/INR/UPI` logic with configurable currency & tax settings.
3. **100% Browser-Local Persistence**: Disconnect all Firebase Auth/Firestore/Storage, Google Sheets Apps Script, and external AI proxy APIs. Persist all state, attachments, activity logs, and recycle-bin records locally via `IndexedDB` + `localStorage` with a 1-click **Reset Demo Data** action and JSON/XLSX export/import.
4. **Rebuilt Color, Theme & Motion System**: Deliver a crisp, elevated dual **Light/Dark** token architecture (plus live accent palette switcher) with smooth Framer Motion transitions, staggered reveals, spring dialogs/drawers, animated KPI numbers, and WCAG-accessible contrast.
5. **Production-Grade Polish**: Preserve the power-user features that impress clients — Global Command Search (`Ctrl+K`), Offline Smart Quick-Add Bar (local deterministic parser), Keyboard Shortcuts, Accountant Mode (click-to-copy figures), Privacy Lock (local PIN blur), Recycle Bin, and printable invoice/order previews.

## Non-Goals (Out of Scope)
- **PC Builder module** or any computer/hardware assembly configurator.
- **External backend, authentication server, cloud database, or storage APIs** (no Firebase, Supabase, Google Sheets, S3, or third-party AI LLM endpoints).
- **Hardcoded brand identity, logos, digital stamps, QR codes, or bank account details**.
- **Region-locked tax/compliance engines** (no hardcoded Indian GST/CGST/SGST/HSN filing rules).
- **Real payment processing, SMS/WhatsApp dispatch, or email delivery** (UI actions may show crisp simulated demo toasts instead).

## Users
- **Agency / Product Team**: Presenting live interactive demos to prospective clients across arbitrary industries (retail, service studios, field operations, general trading, clinics, workshops, B2B distribution).
- **Prospective Clients**: Clicking through the demo solo in their own browser — creating invoices, moving service orders across stages, adjusting stock, switching themes/currencies, editing the business name, and resetting demo data without creating an account.

## Core Modules (9)
1. **Gateway Home** — animated launcher grid, daily KPI snapshot, recent activity feed, quick actions.
2. **Daybook** — daily operations journal, cash inflows/outflows, date-range filters, quick transaction entry.
3. **Sales & Invoices** — invoice creation/editing, dynamic line items, configurable tax/discounts, payment statuses, printable invoice & receipt previews.
4. **Service Orders** — generic work-order/ticket lifecycle (`Received → In Progress → Awaiting Approval → Ready → Completed`), parts & labor items, internal notes, priority tags, local image attachments (IndexedDB), printable order slip.
5. **Inventory** — catalog management, SKU & stock level tracking, low-stock alerts, category manager modal, restock modal, XLSX/CSV export.
6. **Accounts & Contacts** — unified customer & vendor directory, running ledger balances, payment recording, transaction history drawer.
7. **Leads & Inquiries** — pipeline tracker, follow-up scheduling, status stages, 1-click conversion into a Service Order or Sales Invoice.
8. **Analytics Dashboard** — animated KPI summary cards, revenue & cash-flow charts (Recharts), monthly register table with XLSX/CSV export, category/status breakdowns, role-gated demo toggle.
9. **Settings & Power Tools** — live white-label business profile, currency & tax configurator, Light/Dark + accent theme switcher, Recycle Bin, JSON Backup/Restore, Privacy Lock, Accountant Mode toggle, Keyboard Shortcuts guide, Reset Demo Data.

## Constraints
- **Tech Stack**: Vite + React 19 + TypeScript + Tailwind CSS v4 + Framer Motion + Zustand + Lucide React + Recharts + MiniSearch + `idb` + `xlsx`.
- **Zero External Runtime Dependencies**: No API keys, no remote database/storage calls, works completely offline after load. Fonts should fall back gracefully if offline.
- **Browser Storage Budget**: Store structured records & compressed demo images cleanly in `IndexedDB` (via `idb`) and UI preferences/theme/white-label config in `localStorage`.
- **Accessibility & Motion**: Full keyboard navigation, visible focus states, WCAG AA contrast in both Light and Dark themes, and strict respect for `prefers-reduced-motion`.
- **No Unverified Claims**: Every phase must pass TypeScript typecheck, production build, and interactive browser verification with screenshot evidence.

## Success Criteria
- [ ] Zero occurrences of `"Shree"`, `"PC Builder"`, `"motherboard"`, `"GST"`, `"HSN"`, `"firebase"`, `"sheetsApi"`, `"nvidiaProxy"`, or external API URLs anywhere in `src/` or `public/`.
- [ ] All 9 modules support full client-side CRUD persisted across page reloads via `IndexedDB` / `localStorage`, plus a working **Reset Demo Data** restore.
- [ ] Completely rebuilt dual Light/Dark theme system with live accent-color switching and zero visual regressions or contrast failures across all 9 modules.
- [ ] Smooth, purposeful animations (`framer-motion`) across route/tab switches, modals, drawers, command palette, KPI cards, and chart transitions, respecting `prefers-reduced-motion`.
- [ ] Live `npm run build` succeeds cleanly with zero TypeScript errors, and browser verification captures clean screenshots of key views in both Light and Dark mode.
- [ ] Hosted live on GitHub Pages (`https://itsabhis202.github.io/Ai-Solutions-Demo-App/`) from `ItsAbhiS202/Ai-Solutions-Demo-App`, with a rich showcase `README.md` containing Light/Dark screenshots and animated feature demo GIFs in `docs/media/`.
