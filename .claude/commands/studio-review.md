---
description: Review the current editor changes for correctness, security, and regressions
---

Read `CLAUDE.md`, `README.md`, and relevant docs. Inspect git diff and the current app.

Review specifically:
- imported HTML/JS isolation and iframe sandbox flags,
- postMessage source/origin validation,
- path traversal and unsafe file handling,
- accidental loss or rewriting of user source files,
- dead controls and misleading feature claims,
- time/frame accuracy and timeline synchronization,
- local storage limits and large project handling,
- leaked API keys or unsafe AI edit application,
- accessibility and performance on integrated graphics,
- GitHub Pages/static-host behavior.

Run typecheck and production build. Report findings by severity with exact file/line references. Fix only clear, in-scope issues and update docs/roadmap. Do not say a feature works unless it was actually exercised.
