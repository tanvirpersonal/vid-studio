---
description: Diagnose a motion project preview failure at an exact time and frame
---

Read `CLAUDE.md` and `docs/DEBUGGING.md`.

Ask for or inspect the diagnostic report. Identify the exact imported source file, scene, layer, playhead time, FPS, frame number, error message, and stack location. Do not guess missing values.

1. Reproduce the failure if the project files are available.
2. Trace the error to the smallest responsible code path.
3. Explain the root cause before changing code.
4. Propose a minimal patch and preserve the original source in version control.
5. Add a regression test or repeatable manual test.
6. Run `npm run typecheck` and `npm run build`.
7. Update docs if the importer/runtime behavior changed.

Do not claim the report was sent by the editor. Do not make unrelated refactors.
