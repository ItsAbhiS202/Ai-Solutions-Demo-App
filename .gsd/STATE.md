# STATE.md

> **Session Memory** — Updated after every milestone/wave.

## Current Position
- **Project**: Generic Client-Ready Demo ERP (brand-free, niche-neutral, browser-cache-only)
- **Phase**: Phase 2 Complete ✅ — Ready for Phase 3 (`/plan 3`)
- **Status**: Animated App Shell, Gateway Home, Global Search (`Ctrl+K`), Offline Smart Quick-Add (`Ctrl+J`), Accountant Mode, Privacy Lock & Keyboard Shortcuts built and verified.
- **Last Verified Action**: `tsc --noEmit` PASS, `vite build` PASS (10.87s), Quick-Add parser 6/6 PASS, hygiene scan 0/43 violations.

## Decisions Locked
- **Removed from `build.zip` scope**: All `"Shree"` branding/logos/stamps/QR/bank details, entire **PC Builder** module, all computer/hardware niche terms, hardcoded GST/HSN/INR/UPI, Firebase Auth/Firestore/Storage, Google Sheets Apps Script, external AI proxy APIs.
- **Included Modules (9)**: Gateway Home, Daybook, Sales & Invoices, Service Orders, Inventory, Accounts & Contacts, Leads & Inquiries, Analytics Dashboard, Settings & Power Tools.
- **Persistence**: 100% browser local (`IndexedDB` via `idb` + `localStorage`) with realistic niche-neutral seed data and 1-click Reset Demo Data.
- **Theme System**: Completely rebuilt dual Light/Dark CSS token system with live accent switcher (Indigo / Teal / Emerald / Violet).
- **Stack**: Vite + React 19 + TypeScript + Tailwind CSS v4 + Framer Motion + Zustand + Lucide React + Recharts + MiniSearch + `idb` + `xlsx`.
- **GitHub & Hosting**: Repo `ItsAbhiS202/Ai-Solutions-Demo-App` (`origin/main`), auto-commit & push after verified edits, GitHub Pages via `.github/workflows/deploy.yml`, rich showcase `README.md` with screenshots & animated GIFs in `docs/media/`. `build.zip` is permanently gitignored.

## Next Step
Run `/plan 1` to break down Phase 1 (Foundation, Design System & Local Persistence Engine) into executable tasks.
