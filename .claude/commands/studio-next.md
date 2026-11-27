---
description: Implement the next small, unchecked Tanvir Motion Studio roadmap item
---

Read `CLAUDE.md` and the documentation map first. Inspect the repository and git status before editing.

1. Read `docs/ROADMAP.md` and select the earliest unchecked item in the current priority sequence.
2. Inspect related source files and existing patterns. Preserve user work.
3. Implement only that coherent item; do not mark future work complete.
4. Add error handling and tests where practical.
5. Run `npm run typecheck` and `npm run build`.
6. Update the roadmap and relevant docs.
7. Report exact files changed, test output, remaining limitations, and the next unchecked item.

If the roadmap item requires a security decision (especially imported HTML/JavaScript execution), stop and document the options rather than choosing an unsafe shortcut.
