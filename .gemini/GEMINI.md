# GSD Methodology — Mission Control Rules

> **Get Shit Done**: A spec-driven, context-engineered development methodology.
> 
> These rules enforce disciplined, high-quality autonomous development.

---

## Canonical Rules

**All canonical rules are in [PROJECT_RULES.md](../PROJECT_RULES.md).**

This file provides Gemini-specific integration. For the complete methodology, see PROJECT_RULES.md.

---

## Core Principles

1. **Plan Before You Build** — No code without specification
2. **State Is Sacred** — Every action updates persistent memory
3. **Context Is Limited** — Prevent degradation through hygiene
4. **Verify Empirically** — No "trust me, it works"

---

## Quick Reference

```
Before coding    → Check SPEC.md is FINALIZED
Before file read → Search first, then targeted read
After each task  → Update STATE.md
After 3 failures → State dump + fresh session
Before "Done"    → Empirical proof captured
```

---

## Workflow Integration

These rules integrate with the GSD workflows:

| Workflow | Rules Enforced |
|----------|----------------|
| `/map` | Updates ARCHITECTURE.md, STACK.md |
| `/plan` | Enforces Planning Lock, creates ROADMAP |
| `/execute` | Enforces State Persistence after each task |
| `/verify` | Enforces Empirical Validation |
| `/pause` | Triggers Context Hygiene state dump |
| `/resume` | Loads state from STATE.md |

---

## Project-Specific Rules (Demo ERP)

1. **Auto-Commit & Push After Edits**: After every verified edit, task, or completed phase, commit changes with a clear `type(scope): description` message and push to `origin main` (`https://github.com/ItsAbhiS202/Ai-Solutions-Demo-App`). Verify with `git log -1 --oneline` and `git status -s`.
2. **Never Leak Legacy Archive**: `build.zip` and any extracted source maps/assets MUST stay ignored via `.gitignore` and NEVER be committed or pushed to the public GitHub repository.
3. **GitHub Pages Ready**: Keep Vite `base` configured for `/Ai-Solutions-Demo-App/` so the app hosts cleanly on GitHub Pages via `.github/workflows/deploy.yml`.
4. **Rich README Showcase**: Keep `README.md` comprehensive with live demo link, architecture overview, feature breakdowns, Light/Dark screenshots, and animated demo GIFs stored under `docs/media/`.
5. **Skill Recommendations**: On each prompt, briefly recommend the most relevant skill(s) from `.gsd/PROJECT_SKILLS.md`.

---

## Gemini-Specific Tips

For Gemini-specific enhancements, see [adapters/GEMINI.md](../adapters/GEMINI.md).

Key recommendations:
- **Flash** for quick iterations and simple edits
- **Pro** for complex planning and analysis
- Large context is available but **search-first** still applies

---

*GSD Methodology adapted for Google Antigravity*
*Canonical rules: [PROJECT_RULES.md](../PROJECT_RULES.md)*
*Source: https://github.com/glittercowboy/get-shit-done*

