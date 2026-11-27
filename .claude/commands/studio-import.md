---
description: Implement or improve importing a separate HTML/CSS/JS motion project
---

Read `CLAUDE.md`, `docs/PROJECT_IMPORT.md`, `docs/ARCHITECTURE.md`, and `docs/ROADMAP.md`.

The user wants to select or upload their own animation code separately from the editor app and preview it inside the hosted editor.

1. Inspect the current importer and project model before editing.
2. Preserve original source files and relative asset paths.
3. Keep imported code separate from `src/` and the editor bundle.
4. Execute imported code only in a sandboxed iframe. Never inject it into the React app document.
5. Validate manifest paths, file types, and size limits.
6. Keep preview failures isolated and report filename, line/column, time, and frame where available.
7. Expose only supported DOM elements as visual layers; label unsupported graphics as preview-only.
8. Add a real import/preview test, not just a decorative upload button.
9. Run typecheck and production build.
10. Update the roadmap and import docs.

If a safe static-host-compatible asset URL strategy is not available, explain the blocker and implement a safe, clearly scoped first step rather than weakening iframe isolation.
