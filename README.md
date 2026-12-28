<div align="center">

# Operations & ERP Demo Workspace

**A brand-free, niche-neutral, 100% browser-local Operations & ERP web app built to showcase production software craft to prospective clients.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Open%20App-4f46e5?style=for-the-badge&logo=github)](https://itsabhis202.github.io/Ai-Solutions-Demo-App/)
![React 19](https://img.shields.io/badge/React-19-0ea5e9?style=for-the-badge&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-2563eb?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind v4](https://img.shields.io/badge/Tailwind-v4-0d9488?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Storage](https://img.shields.io/badge/Storage-100%25%20Browser%20Local-059669?style=for-the-badge)
![External APIs](https://img.shields.io/badge/External%20APIs-Zero-334155?style=for-the-badge)

[**Launch Live Demo →**](https://itsabhis202.github.io/Ai-Solutions-Demo-App/) · [Feature Tour](#-animated-feature-demos) · [Modules](#-9-integrated-modules) · [Architecture](#-architecture) · [Run Locally](#-run-locally)

</div>

---

## Why This Demo Exists

This workspace was engineered for **live client presentations and solo exploration**:

- **Zero Brand Names & Zero Niche Lock-In** — Rename the company, tagline, address, tax ID, invoice/order prefixes, and footer terms live in **Settings → White-Label Profile**. Everything updates instantly across the header, monogram, and printable documents.
- **100% Browser Cache Persistence** — Every invoice, work order, photo attachment, stock count, ledger balance, and recycle-bin entry is stored locally inside **`IndexedDB`** + **`localStorage`**. Zero backend servers, zero cloud storage APIs, zero auth walls, zero API keys — with a **1-click Reset Demo Data** button.
- **Rebuilt Dual Theme & Motion System** — Crisp **Porcelain Slate (Light)** and **Obsidian Slate (Dark)** themes paired with **4 live switchable accent palettes** (*Electric Indigo, Ocean Teal, Signal Emerald, Royal Violet*), tabular numerals, print-safe layouts, and `framer-motion` springs respecting `prefers-reduced-motion`.
- **Configurable Region, Currency & Tax** — Switch live between **USD (`$`), EUR (`€`), GBP (`£`), INR (`₹`), and AED** with customizable tax labels (`Tax`, `VAT`, `Sales Tax`, etc.), rates, and tax-inclusive pricing math.

---

## Animated Feature Demos

### Full Cross-Module Walkthrough
Explore all 9 connected modules running instantaneously against local browser storage:

![Full Workspace Demo Tour](docs/media/demo-tour.gif)

### Live Dual Theme & 4-Accent Re-Skinning
Watch clients preview their preferred color direction in real time without a page reload:

![Live Theme & Accent Palette Switching](docs/media/demo-themes.gif)

### Offline Smart Quick-Add (`Ctrl+J`)
Type plain sentences like `"Sale to Liam Grant $320 paid"` or `"Expense $45 courier shipping"` — parsed deterministically **100% offline** with zero external AI calls and persisted straight into `IndexedDB`:

![Offline Smart Quick-Add Demo](docs/media/demo-quick-add.gif)

---

## Light Mode vs Dark Mode

| Porcelain Slate (Light) | Obsidian Slate (Dark) |
| :---: | :---: |
| ![Gateway Home Light Mode](docs/media/gateway-light.png) | ![Gateway Home Dark Mode](docs/media/gateway-dark.png) |

---

## 9 Integrated Modules

| # | Module | What Clients Can Do |
| :-: | :--- | :--- |
| 1 | **Gateway Home** | Double-bezel launcher hero, button-in-button Quick Actions, live animated KPI strip, 8 connected module cards, and Recent Activity feed. |
| 2 | **Analytics Dashboard** | Revenue vs Collections area chart, Cash Flow donut, Service Orders & Lead Pipeline bar charts, Monthly Summary Register with CSV/XLSX export, and simulated **Staff vs Admin** role gating. |
| 3 | **Daybook** | Daily cash journal tracking inflows & outflows, date-range filters (`All / Today / 7D / 30D`), grouped daily balances, and full CRUD with Recycle Bin recovery. |
| 4 | **Sales & Invoices** | Catalog-linked line items, live discount & configurable tax calculation, quick **Mark Paid**, responsive table/cards, and clean white-label **Invoice / Receipt print previews** (zero hardcoded stamps, QR codes, or bank details). |
| 5 | **Service Orders** | Animated **Pipeline Board ↔ List** switcher across 5 generic stages (`Received → In Progress → Awaiting Approval → Ready → Completed`), 1-click stage advance, parts & labor costing, client-side compressed **IndexedDB photo attachments**, and printable slips. |
| 6 | **Inventory** | SKU catalog, cost & potential retail valuation KPIs, margin % preview, Category Manager with safe deletion guardrails, Stock Adjustment/Restock flow, sorting/filtering, and lazy-loaded **CSV / Excel (`.xlsx`)** export. |
| 7 | **Accounts & Contacts** | Unified customer/vendor directory, receivables/payables KPIs, slide-over **Ledger History Drawer** linking related invoices & orders, and inline receipt/payout settlement updating live balances. |
| 8 | **Leads & Inquiries** | Animated 5-stage pipeline (`New → Contacted → Quoted → Won → Lost`), overdue follow-up highlights, and **1-click conversion** directly into a real Sales Invoice or Service Order. |
| 9 | **Settings & Power Tools** | Live White-Label Profile, Currency & Tax configurator, Theme/Accent switcher, Accountant Mode toggle, Local Privacy Lock PIN, **Recycle Bin** (restore/purge/empty), **JSON Backup & Restore**, and **Reset Demo Data**. |

---

## Feature Screenshot Gallery

### Sales Invoices & White-Label Print Preview
| Sales & Invoices Ledger | Brand-Free Printable Invoice / Receipt |
| :---: | :---: |
| ![Sales & Invoices](docs/media/sales-light.png) | ![Printable Invoice Preview](docs/media/invoice-print-preview.png) |

### Service Orders Kanban & Inventory Catalog
| 5-Stage Service Order Board | Inventory & Valuation Table |
| :---: | :---: |
| ![Service Orders Kanban](docs/media/orders-kanban.png) | ![Inventory Catalog](docs/media/inventory-light.png) |

### Accounts Ledger Drawer & Leads Pipeline
| Slide-Over Account Ledger | Leads & 1-Click Conversion Board |
| :---: | :---: |
| ![Accounts Ledger Drawer](docs/media/accounts-ledger.png) | ![Leads & Inquiries Board](docs/media/inquiries-board.png) |

### Analytics Dashboard & Theme Customizer
| Recharts Analytics (Dark Mode) | Live Theme & Accent Switcher |
| :---: | :---: |
| ![Analytics Dashboard Dark](docs/media/dashboard-dark.png) | ![Settings Appearance](docs/media/settings-themes.png) |

### Power Utilities & Responsive Mobile Layout
| Command Search (`Ctrl+K`) | Offline Smart Quick-Add (`Ctrl+J`) | Mobile (`390×844`) |
| :---: | :---: | :---: |
| ![Global Command Search](docs/media/command-search.png) | ![Smart Quick-Add Modal](docs/media/quick-add-modal.png) | ![Mobile Gateway Home](docs/media/mobile-gateway.png) |

---

## Power User & Presentation Tools

- **Global Command Search (`Ctrl+K`)** — Fuzzy local index powered by `MiniSearch` across all invoices, service orders, SKUs, contacts, leads, daybook entries, and modules.
- **Offline Smart Quick-Add (`Ctrl+J`)** — Deterministic natural-language parser creating real records in one click with live preview chips.
- **Accountant Mode (`Alt+A`)** — Highlights monetary figures so clicking any number copies it straight to the clipboard with an inline `Copy → Check` animation.
- **Privacy Shield (`Alt+L`)** — Blurs sensitive workspace totals behind a local numeric PIN (demo default: `1234`, editable in Settings).
- **Demo Role Switcher** — Toggle between **Admin**, **Manager**, and **Staff** live inside the sidebar footer to preview role-gated access.
- **Keyboard Shortcuts (`?`)** — Full mouse-free workspace control:

| Shortcut | Action |
| :--- | :--- |
| `Ctrl / Cmd + K` | Open Global Command Search |
| `Ctrl / Cmd + J` | Open Offline Smart Quick-Add |
| `?` | Open Keyboard Shortcuts Guide |
| `Alt + T` | Toggle Light / Dark Theme |
| `Alt + A` | Toggle Accountant Click-to-Copy Mode |
| `Alt + L` | Toggle Privacy Lock Shield |
| `Alt + 1` … `Alt + 9` | Jump directly to any of the 9 modules |

---

## Architecture

Zero servers, zero cloud SDKs, zero network calls — instant optimistic UX backed entirely by browser storage:

```mermaid
flowchart LR
    UI["React 19 + TypeScript UI<br/>(9 Modules + Framer Motion)"] --> Store["Zustand Store<br/>(subscribeWithSelector)"]
    Store --> IDB["IndexedDB (idb)<br/>demo_erp_v1"]
    Store --> LS["localStorage<br/>Preferences & White-Label Profile"]
    UI --> Search["MiniSearch<br/>Global Fuzzy Index"]
    UI --> Parser["Offline Quick-Add Parser<br/>(Deterministic, Zero APIs)"]
    UI --> Export["Lazy SheetJS (xlsx) / CSV / JSON"]
    UI --> Charts["Recharts<br/>Live Theme-Synced Visuals"]
```

### Tech Stack & Production Bundle Hygiene
- **Core**: React 19, TypeScript 5.8 (`strict: true`), Vite 6, Tailwind CSS v4 (CSS-first `@theme` tokens)
- **State & Storage**: Zustand 5, `idb` (IndexedDB), `localStorage`
- **Motion & Icons**: Framer Motion 12 (respecting `prefers-reduced-motion`), Lucide React
- **Data & Utilities**: Recharts, MiniSearch, lazy-loaded SheetJS (`xlsx`), Canvas image compression
- **Automated Deployment**: GitHub Actions (`.github/workflows/deploy.yml`) deploying directly to GitHub Pages on every push to `main`

---

## Run Locally

```bash
git clone https://github.com/ItsAbhiS202/Ai-Solutions-Demo-App.git
cd Ai-Solutions-Demo-App
npm install
npm run dev
```

Useful scripts:
- `npm run typecheck` — strict TypeScript check (`tsc --noEmit`)
- `npm run build` — production Vite build to `dist/`
- `npm run preview` — serve production build locally

---

## Quality & Privacy Guarantees

- **Zero Console / Page Errors**: Verified interactively across all 9 modules with Playwright (`1440×900` desktop & `390×844` mobile, zero horizontal overflow).
- **Persistence Verified**: Confirmed `Quick-Add → IndexedDB` survives full browser reload cleanly and resets via **Reset Demo Data**.
- **Hygiene Verified**: Automated regex audit confirmed **0 occurrences** of legacy brand names, niche/hardware terminology, region-locked tax labels, or external cloud/AI API URLs across all 66 source files.
- **No Sensitive Assets**: `.gitignore` excludes local source archives and environment files so this public repository contains only clean demo code, docs, and showcase media.
