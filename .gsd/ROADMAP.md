# ROADMAP.md

> **Current Phase**: Not started
> **Milestone**: v1.0 — Client-Ready Generic Demo ERP

## Must-Haves (from SPEC)
- [ ] Zero brand names, zero PC Builder, zero computer/hardware niche terms, zero hardcoded GST/INR/UPI
- [ ] Zero external APIs or cloud storage — 100% browser cache (`IndexedDB` + `localStorage`)
- [ ] Completely rebuilt dual Light/Dark color & theme system with live accent switcher
- [ ] Smooth, purposeful Framer Motion animations respecting `prefers-reduced-motion`
- [ ] All 9 core modules working end-to-end with realistic seeded demo data + Reset Demo Data
- [ ] Verified with typecheck, production build, and browser screenshots (Light & Dark)

## Phases

### Phase 1: Foundation, Design System & Local Persistence Engine
**Status**: ⬜ Not Started
**Objective**: Scaffold the clean Vite + React + TypeScript + Tailwind CSS v4 project, establish the completely rebuilt Light/Dark + multi-accent color token system and animation primitives, build the `IndexedDB` + `localStorage` persistence store (Zustand), and seed brand-free, niche-neutral demo data across all 9 modules with instant reset capability.
**Requirements**: REQ-01, REQ-02, REQ-03, REQ-04
**Recommended Skills**: `tailwind-design-system`, `tailwind-patterns`, `ui-tokens`, `zustand-store-ts`, `typescript-pro`, `ui-ux-pro-max`

### Phase 2: Animated App Shell, Gateway Home & Power Utilities
**Status**: ⬜ Not Started
**Objective**: Deliver the responsive animated shell (sidebar, topbar, role switcher, mobile drawer, theme/accent toggle, Accountant Mode click-to-copy, Privacy Lock overlay, toast stack), the **Gateway Home** hub, `Ctrl+K` Global Search (MiniSearch), offline Smart Quick-Add Bar, and Keyboard Shortcuts modal.
**Requirements**: REQ-05, REQ-06, REQ-15
**Recommended Skills**: `high-end-visual-design`, `ui-animation`, `design-spells`, `ux-copy`, `ux-feedback`, `react-best-practices`

### Phase 3: Core Operations Modules (Daybook, Sales & Invoices, Service Orders)
**Status**: ⬜ Not Started
**Objective**: Implement the daily operational heart of the ERP — **Daybook** journal, **Sales & Invoices** (full CRUD, dynamic configurable tax/discounts, clean printable invoice/receipt preview), and **Service Orders** (generic status pipeline, parts/labor costing, IndexedDB photo attachments, printable order slip).
**Requirements**: REQ-07, REQ-08, REQ-09
**Recommended Skills**: `ui-pattern`, `ui-component`, `react-patterns`, `ux-feedback`, `ui-animation`

### Phase 4: Catalog, Relationships & Pipeline (Inventory, Accounts, Inquiries)
**Status**: ⬜ Not Started
**Objective**: Implement **Inventory** (catalog, SKU/stock alerts, Category Manager, Restock flow, XLSX export), **Accounts & Contacts** (customer/vendor ledger balances, payment history, settlement flow), and **Leads & Inquiries** (pipeline stages, follow-ups, 1-click convert to Invoice or Service Order).
**Requirements**: REQ-10, REQ-11, REQ-12
**Recommended Skills**: `ui-pattern`, `react-best-practices`, `ux-copy`, `anti-ai-slop`

### Phase 5: Analytics Dashboard, Settings, Hygiene Audit, GitHub Pages & Showcase README
**Status**: ⬜ Not Started
**Objective**: Build **Analytics Dashboard** (animated KPI cards, Recharts revenue/cash-flow visualizations, monthly register with XLSX/CSV export, role-gated preview), **Settings & Power Tools** (white-label profile, currency/tax config, theme/accent switcher, Recycle Bin, JSON Backup/Restore, Reset Demo Data), run full brand/niche/API hygiene scan, verify build & TypeScript, capture Light/Dark screenshots and animated feature demo GIFs into `docs/media/`, write a rich showcase `README.md`, and verify live GitHub Pages deployment.
**Requirements**: REQ-13, REQ-14, REQ-16, REQ-17, REQ-18
**Recommended Skills**: `ui-a11y`, `ui-review`, `ui-visual-validator`, `playwright-skill`, `web-design-guidelines`, `clean-code`, `empirical-validation`, `github`
