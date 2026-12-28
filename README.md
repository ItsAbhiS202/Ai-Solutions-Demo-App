# Client-Ready Operations & ERP Demo App

> A modern, **brand-free**, **niche-neutral**, **100% browser-local** Operations & ERP demonstration web application built for showcasing production-grade software craft to prospective clients.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-6366f1?style=for-the-badge&logo=github)](https://itsabhis202.github.io/Ai-Solutions-Demo-App/)
![Status](https://img.shields.io/badge/Status-In%20Active%20Development-0ea5e9?style=for-the-badge)
![Storage](https://img.shields.io/badge/Storage-100%25%20Browser%20Local-10b981?style=for-the-badge)
![Zero APIs](https://img.shields.io/badge/External%20APIs-None-334155?style=for-the-badge)

> **Coming soon after Phase 5:** High-resolution Light/Dark screenshots and animated feature GIF walkthroughs in `docs/media/` plus the live GitHub Pages deployment!

---

## Highlights

- **Zero Brand Names & Zero Niche Lock-In** — Generic, universal operations workflows ready for retail, service studios, workshops, clinics, trading, or B2B teams. Edit the Business Name, Tax Label, Currency, and Invoice Prefixes live in Settings.
- **100% Browser Cache Persistence** — Powered exclusively by `IndexedDB` + `localStorage`. No servers, no cloud storage, no auth walls, no external API keys, and a **1-click Reset Demo Data** action.
- **Rebuilt Dual Theme & Motion System** — Crisp Light & Dark modes with live switchable accent palettes (Indigo / Teal / Emerald / Violet) and smooth Framer Motion animations respecting `prefers-reduced-motion`.
- **9 Core Modules**:
  1. **Gateway Home** — animated launcher grid, live KPI snapshot, recent activity
  2. **Daybook** — daily operations journal, cash inflows/outflows, date filtering
  3. **Sales & Invoices** — line-item billing, configurable tax/discount math, printable invoice & receipt previews
  4. **Service Orders** — work-order lifecycle, parts & labor costing, local photo attachments, printable slips
  5. **Inventory** — SKU catalog, stock alerts, category manager, restock flow, CSV/XLSX export
  6. **Accounts & Contacts** — customer/vendor directory, running ledger balances, payment recording
  7. **Leads & Inquiries** — pipeline tracker, follow-ups, 1-click conversion to Invoice or Service Order
  8. **Analytics Dashboard** — animated KPIs, revenue & cash-flow charts, monthly register export
  9. **Settings & Power Tools** — white-label profile, currency/tax config, Recycle Bin, JSON Backup/Restore, Privacy Lock, Accountant Mode (click-to-copy), Global Search (`Ctrl+K`), Offline Smart Quick-Add Bar, and Keyboard Shortcuts

---

## Roadmap

- [x] Project specification, architecture & design system planning (`.gsd/`)
- [x] **Phase 1**: Foundation, Design System & Local Persistence Engine
- [x] **Phase 2**: Animated App Shell, Gateway Home & Power Utilities
- [x] **Phase 3**: Core Operations (Daybook, Sales & Invoices, Service Orders)
- [ ] **Phase 4**: Catalog & Relationships (Inventory, Accounts, Inquiries)
- [ ] **Phase 5**: Analytics Dashboard, Settings, Showcase GIFs/Screenshots, README & Live Pages

---

## Repository Hygiene

- This demo repository deliberately contains **zero** external cloud credentials, storage APIs, legacy archives, or brand assets.
- All build & deployment automation runs via GitHub Actions (`.github/workflows/deploy.yml`).
