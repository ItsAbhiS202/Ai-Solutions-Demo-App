# REQUIREMENTS.md

## Format
| ID | Requirement | Source | Status |
|----|-------------|--------|--------|
| REQ-01 | Scaffold clean Vite + React + TypeScript + Tailwind CSS v4 app in `demo-app/` (or root app structure) with zero backend/cloud SDKs installed. | SPEC Goal 3 | Complete |
| REQ-02 | Build a completely new CSS token & dual Light/Dark theme system (Clean Slate & Electric Indigo default + live accent switcher: Indigo, Teal, Emerald, Violet) with smooth transitions and tabular numerals. | SPEC Goal 4 | Complete |
| REQ-03 | Implement pure browser storage layer (`IndexedDB` via `idb` for entities/attachments/logs/recycle bin + `localStorage` for settings/theme/white-label profile) with versioned seeding and 1-click **Reset Demo Data**. | SPEC Goal 3 | Complete |
| REQ-04 | Seed realistic, completely brand-free and niche-neutral demo data covering all 9 modules (products, categories, service orders, sales invoices, contacts, inquiries, daybook entries, activity logs). | SPEC Goals 1, 2 | Complete |
| REQ-05 | Implement responsive animated App Shell (collapsible sidebar, sleek topbar, mobile nav drawer, role switcher Admin/Manager/Staff, Demo Mode indicator, theme toggle, Accountant Mode toggle, Privacy Lock overlay). | SPEC Goals 4, 5 | Complete |
| REQ-06 | Build **Gateway Home** with animated launcher cards, live today/period KPIs, quick actions, and recent activity timeline. | SPEC Goal 2 | Complete |
| REQ-07 | Build **Daybook** daily operations journal with inflow/outflow summary, date-range calendar filter, search, and quick manual entry modal. | SPEC Goal 2 | Complete |
| REQ-08 | Build **Sales & Invoices** with create/edit/view/delete (soft delete to Recycle Bin), line items, configurable tax/discount math, payment status updates, and clean printable invoice/receipt preview (no hardcoded brand/bank/QR). | SPEC Goals 1, 2 | Complete |
| REQ-09 | Build **Service Orders** generic work-order pipeline (`Received → In Progress → Awaiting Approval → Ready → Completed`), priority/assignee/notes, parts & labor costing, local IndexedDB photo attachment, and printable order slip. | SPEC Goal 2 | Complete |
| REQ-10 | Build **Inventory** catalog with SKU/stock/reorder alerts, Category Manager modal, Restock flow, filter/sort/search, and XLSX/CSV export. | SPEC Goal 2 | Complete |
| REQ-11 | Build **Accounts & Contacts** unified customer/vendor directory with running balance ledger, payment settlement recording, and history drawer. | SPEC Goal 2 | Complete |
| REQ-12 | Build **Leads & Inquiries** pipeline with follow-up dates, status transitions, notes, and 1-click convert to Service Order or Sales Invoice. | SPEC Goal 2 | Complete |
| REQ-13 | Build **Analytics Dashboard** with animated KPI cards, Recharts revenue/cash-flow/status charts, monthly summary register with XLSX/CSV export, and role-gated Admin demo toggle. | SPEC Goals 2, 4 | Complete |
| REQ-14 | Build **Settings & Power Tools**: editable business profile (white-label name, address, tax ID, prefixes), currency & tax configurator, theme/accent switcher, Recycle Bin restore/purge, JSON backup/restore, Keyboard Shortcuts modal, and Reset Demo Data. | SPEC Goals 1, 5 | Complete |
| REQ-15 | Build Global Command Search (`Ctrl+K` via MiniSearch) and offline local **Smart Quick-Add Bar** (deterministic text parser — zero external AI API calls). | SPEC Goals 3, 5 | Complete |
| REQ-16 | Automated hygiene audit proving zero brand names, zero PC Builder / computer niche terms, zero external cloud/storage/AI endpoints, clean `tsc --noEmit` + `npm run build`, and Playwright visual/functional verification in Light & Dark modes. | SPEC Success Criteria | Complete |
| REQ-17 | Host live demo on GitHub Pages (`https://itsabhis202.github.io/Ai-Solutions-Demo-App/`) via GitHub Actions workflow, auto-committed & pushed after edits to `ItsAbhiS202/Ai-Solutions-Demo-App`. | User Request | Complete |
| REQ-18 | Produce a comprehensive, client-facing `README.md` featuring live demo link, full module breakdown, architecture diagram, Light & Dark screenshots, and animated feature demo GIFs in `docs/media/`. | User Request | Complete |
