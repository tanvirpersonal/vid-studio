# Tanvir Motion Studio — Roadmap

This is the canonical implementation checklist. Keep it synchronized with the actual code. Check an item only after it exists, is wired into the UI, and has been tested.

## Product goal

A lightweight browser editor specifically for videos and animations authored with HTML, CSS, and JavaScript. The code project is the source of truth. Do not turn this into a generic drawing app or conventional MP4-only editor.

**Import code project → isolated live preview → source editing → code-aware scene timeline → diagnostics → video export.**

## Phase 0 — Code project workspace

- [x] React + TypeScript + Vite application
- [x] Make the code project workspace the full-screen primary application
- [x] Import one HTML entry file with selected companion CSS, JS, image, audio, video, and font files
- [x] Show imported files in a project file list
- [x] Run imported code in a sandboxed iframe, separate from the Studio document
- [x] Provide live preview, source editing, and explicit apply/reload
- [x] Preserve source edits when switching between files during the current session
- [x] Capture common runtime errors, unhandled promise rejections, and console.error messages
- [x] Validate preview messages against the iframe source and message marker
- [x] Verify hosted-project load + reload flow in a real browser (Playwright, 2026-11-28)
- [ ] Verify local-folder open/save flow in real Chrome (needs a human; File System Access API)
- [ ] Add a browser smoke test

## Phase 1 — AI video project creation and repository files

- [x] Create a named project scaffold inside a user-selected local repository folder (Chrome/Edge File System Access API)
- [x] Generate a project-specific HTML/CSS/JS video-production prompt from concept, duration, language, style, FPS and resolution
- [x] Create voice-over script and scene-breakdown files with explicit AI writing requirements
- [x] Create starter source files and project.json metadata
- [x] Open the newly created project in the Studio source editor and live preview
- [x] Save edited source files back into the selected local project folder
- [ ] Add secure AI provider/backend integration so Studio itself can generate the final narration and code without a separate coding-agent step
- [x] Browse and load public hosted projects from `projects/index.json` on the deployed static site
- [ ] Browse and reopen existing local project folders from the repository

## Phase 2 — Reliable project import and storage

- [ ] ZIP import
- [ ] Folder import and drag-and-drop
- [ ] Project manifest with explicit HTML entry point
- [x] Correct nested relative-path resolution for CSS, JS, fonts, images, audio, and video (exact path first, unique-basename fallback)
- [x] Support CSS url(...) assets (inlined as data URLs)
- [ ] Support JavaScript module dependencies (`import './x.js'` inside inlined modules still fails)
- [ ] Import validation with filename and line/column when available
- [ ] Persist source files and assets in IndexedDB
- [ ] Restore the last opened project after refresh
- [ ] Export/download the complete project with its folder structure

## Phase 3 — Code-aware animation timeline

- [ ] Define a small documented Studio bridge for imported projects
- [ ] Expose project duration, FPS, current time, play, pause, and seek
- [ ] Expose scene names, start/end times, and transition ranges
- [ ] Expose editable text, narration lines, sound cues, and effect parameters
- [ ] Synchronize Studio playhead with the imported animation
- [ ] Add frame stepping and frame-accurate time display
- [ ] Show scenes, narration, audio cues, and exposed parameters as separate tracks
- [ ] Allow safe timeline edits through the bridge without silently rewriting source
- [ ] Mark unsupported Canvas/WebGL internals as preview-only

## Phase 4 — Code editing and visual controls

- [ ] Improve source editor with syntax highlighting and file diagnostics
- [ ] Add find/replace and unsaved-change indicators
- [ ] Add reversible source diffs before applying larger changes
- [ ] Add element picking for DOM-based animations
- [ ] Expose supported DOM elements as editable layers
- [ ] Add inspector controls for bridge-exposed Canvas parameters
- [ ] Add undo/redo and change history
- [ ] Preserve original files and make every source change reversible

## Phase 5 — Debugging and Claude workflow

- [ ] Capture exact playhead time and frame number at failure
- [ ] Capture scene, source file, line/column, stack trace, and reproduction steps
- [ ] Add a structured diagnostics report
- [ ] Copy and download the report for Claude Code
- [ ] Allow user-approved AI explanations and proposed source diffs
- [ ] Preview proposed edits before applying
- [ ] Never expose API keys in the browser bundle
- [ ] Do not claim automatic Claude Code control unless a real local/backend integration is configured

## Phase 6 — Rendering and export

- [ ] Deterministic frame capture at project FPS
- [ ] Capture the imported animation at an exact frame/time
- [ ] Browser-supported WebM export
- [ ] MP4 export through an optional FFmpeg rendering path
- [ ] Preserve narration, audio cues, and sound effects
- [ ] Export progress, cancellation, and useful failure diagnostics
- [ ] Validate output duration, FPS, resolution, and audio sync

## Performance and safety requirements

- Keep the Studio lightweight for integrated graphics and modest laptops.
- Do not continuously render hidden previews or run unnecessary background loops.
- Keep imported code isolated from the editor document.
- Never put privileged credentials in imported code or the frontend bundle.
- Do not claim arbitrary Canvas drawings can be split into independent editable layers.
- Never mark a feature complete because a button or mock panel exists; test the actual user flow.

## Session log & handoff (read this first when resuming)

### 2026-11-28 — editor bug-fix pass (no new features, no new project folders)
Fixed and pushed, one commit per file:
- `src/CodeProject.tsx`
  - Preview HTML builder now resolves paths relative to the entry/stylesheet folder (`src/` + `../assets/x.png`) instead of matching only by basename (two `README.md` / `main.js` used to collide).
  - CSS `url(...)` assets in linked and inline `<style>` are inlined as data URLs.
  - Inlined `<script src>` keeps its attributes (`type="module"` etc.). `defer` scripts are moved to the end of `<body>` in order (previously they ran before the DOM existed).
  - A literal `</script>` inside inlined JS no longer breaks the page.
  - "Reload preview" always remounts the iframe (before: identical HTML = no reload).
  - "Preview running" status no longer gets overwritten by the iframe onLoad message.
  - Opening a local folder skips `.git`, `node_modules`, `dist`, `.cache`; invalid `project.json` shows a clear error.
  - File list shows full relative paths.
- `src/ProjectCreator.tsx`
  - Generated `src/index.html` had `<\/script>` written literally, so the script tag never closed — fixed.
  - Non-Latin (Bengali) project names all became `untitled-video` → now a unique `video-YYYYMMDDHHMMSS` slug.
  - Save no longer overwrites binary assets with their data-URL text.
  - `project.json` now includes `composition` and `files` (same shape as hosted projects, so it can be listed in `projects/index.json`).

### Known issues / next smallest steps (in order)
1. Hosted projects: `projects/` and `public/projects/` are duplicated by hand. Next step: a tiny Vite plugin or `prebuild` script copying `projects/` → `dist/projects/` so there is one source of truth (then delete `public/projects/`, with user approval).
2. Export only downloads the entry HTML — add "Export project" (all files; ZIP needs a small lib like fflate, or download a single self-contained HTML built by `makePreview` without the bridge).
3. Unsaved-change indicator per file + confirm before switching project.
4. Studio bridge (Phase 3): read `window.TanvirMotionProject` from the iframe via postMessage → play/pause/seek buttons + time/frame display. Bridge script is the `bridge` const in `CodeProject.tsx`.
5. Diagnostics: "Copy report" button using the format in `docs/DEBUGGING.md`.
6. Split `CodeProject.tsx` into `features/preview/makePreview.ts` + tests once a test runner is added (vitest).
