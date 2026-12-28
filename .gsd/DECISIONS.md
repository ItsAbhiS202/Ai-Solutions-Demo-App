# DECISIONS.md — Architecture Decision Records (ADRs)

## ADR-001: Clean Rebuild with Vite + React + TypeScript + Tailwind v4
- **Date**: 2026-12-28
- **Decision**: Rebuild cleanly from scratch instead of patching CRA build output from `build.zip`.
- **Rationale**: `build.zip` mixes Firebase/Sheets/AI coupling, Shree branding, PC Builder (3,646 lines), and hardware copy across 38–48 files. A clean Vite + TS + Tailwind v4 + Zustand + Framer Motion build guarantees zero leaked secrets/brands/APIs, fast HMR, strict types, and smoother animations.

## ADR-002: Remove PC Builder Entirely
- **Date**: 2026-12-28
- **Decision**: Drop `pc_builder` completely (9 core modules total).
- **Rationale**: Explicit user requirement — PC Builder is part of the PC/computer hardware niche.

## ADR-003: Browser-Only Persistence (`IndexedDB` + `localStorage`)
- **Date**: 2026-12-28
- **Decision**: Store structured ERP records, activity logs, recycle bin, and compressed demo images in `IndexedDB` (`idb`), and lightweight settings/theme/white-label profile in `localStorage`.
- **Rationale**: Zero backend or storage APIs required; instant latency for client demos; persists across reloads; trivial 1-click Reset Demo Data.

## ADR-004: Offline Deterministic Smart Quick-Add Bar
- **Date**: 2026-12-28
- **Decision**: Replace the external NVIDIA/Gemini AI Magic Bar with a local deterministic command/text parser.
- **Rationale**: Delivers the same "wow" UX during live demos with zero network requests, zero API keys, and guaranteed instant response.

## ADR-005: Configurable Currency, Tax & Live White-Label Profile
- **Date**: 2026-12-28
- **Decision**: Remove hardcoded GST/HSN/INR/UPI and brand names; expose editable Business Name, Currency (`$`, `€`, `£`, `₹`, `AED`), Tax label (`Tax`, `VAT`, `GST`, `Sales Tax`), and Tax rate in Settings.
- **Rationale**: Lets any prospective client see the app tailored to their region and company name live during a pitch.
