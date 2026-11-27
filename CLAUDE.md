# Claude Code Instructions — Tanvir Motion Studio

Read this file before changing code. This repository is a code-first 2D motion graphics editor, not just a drawing canvas.

## Start every task

1. Read `README.md`, `docs/ROADMAP.md`, `docs/ARCHITECTURE.md`, `docs/PROJECT_IMPORT.md`, and `docs/DEBUGGING.md`.
2. Inspect the current source tree and the exact files involved before editing.
3. Check the current git status and preserve all user changes. Never overwrite or delete existing user animation source files without explicit approval.
4. Identify the smallest useful implementation step. Follow the roadmap order unless the user explicitly changes priority.
5. Keep the app lightweight for modest integrated-graphics computers. Avoid unnecessary heavy dependencies.

## Product rules

- The user's own HTML, CSS, and JavaScript motion-graphics code is the primary content.
- The user must be able to import standalone code projects into the hosted editor. Imported project files remain separate from the editor application's source code.
- Preserve original source files. Do not silently rewrite imported HTML/CSS/JS when visual controls are adjusted.
- Use an isolated preview frame for imported code. Never execute imported project code in the editor application's own document.
- The editor should progressively expose supported DOM elements as visual layers and timeline clips. Be honest about Canvas, WebGL, and custom-JavaScript content that cannot be fully mapped to editable layers.
- Visual edits must be stored as explicit, reversible project overrides or explicit source edits with a diff/preview.
- Provide undo/redo before destructive bulk editing.
- Keep the hosted browser app functional without a local backend. Optional server features must degrade gracefully.
- Never put private AI provider keys in frontend code or GitHub Pages assets.

## Required workflow for every change

1. State the intended behavior and the files expected to change.
2. Implement one coherent small step; do not rebuild the whole app.
3. Add or update tests where practical.
4. Run `npm run typecheck` and `npm run build` (or explain exactly why they could not be run).
5. Inspect the final diff for accidental changes, broken links, dead controls, and missing error states.
6. Update the relevant roadmap checklist and docs in the same change.
7. Report the commit/changed files, test result, limitations, and the next smallest step.

## Debugging and issue reporting

When the preview or editor fails, capture a structured diagnostic report containing:
- project name and imported source filenames (never include secrets),
- scene and selected layer identifiers,
- playhead time in seconds and frame number using the project FPS,
- browser error message, stack trace, and console warnings where available,
- last user action and a short reproduction sequence,
- preview status and whether the failure is repeatable.

Use `docs/DEBUGGING.md` as the format. Do not claim a report has been sent to Claude automatically. The browser can prepare a copyable/downloadable report; actual AI submission requires a configured AI connection and the user's consent.

## Claude Code commands

Repo-local commands are in `.claude/commands/`:
- `/studio-next` — implement the next unchecked roadmap item.
- `/studio-debug` — investigate a specific error using a timestamped diagnostic report.
- `/studio-import` — implement or improve separate HTML/CSS/JS project importing.
- `/studio-review` — review changes for regressions, security, performance, and build errors.

Use the relevant command file as the task checklist. If a command file conflicts with the user's latest explicit instruction, follow the user and update the docs.

## Documentation map

- `README.md` — project overview, setup, current status, links.
- `docs/ROADMAP.md` — phased implementation checklist.
- `docs/ARCHITECTURE.md` — app boundaries and data flow.
- `docs/PROJECT_IMPORT.md` — external animation project format and import contract.
- `docs/DEBUGGING.md` — reproducible error capture and AI handoff format.
- `.claude/commands/` — repeatable Claude Code workflows.
