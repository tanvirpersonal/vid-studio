# Tanvir Motion Studio

A lightweight, browser-based, code-first 2D motion graphics editor. The main purpose of this project is to let the user keep HTML, CSS, and JavaScript animation projects separately, load them into the hosted editor, preview them safely, and edit supported elements through a CapCut-style visual editor and timeline.

## Product direction

**Separate animation code → Import into Studio → Live preview → Editable layers/timeline → AI-assisted edits → Video export**

This is not intended to become a generic drawing app. Code-authored motion graphics are the primary content. Imported video/animation code remains separate from the editor application's own source.

## Documentation and AI coding instructions

Read these before making substantial changes:

- [Claude Code project instructions](CLAUDE.md)
- [Implementation roadmap and checklists](docs/ROADMAP.md)
- [Architecture and data flow](docs/ARCHITECTURE.md)
- [External HTML/CSS/JS import format](docs/PROJECT_IMPORT.md)
- [Debug reports and Claude handoff](docs/DEBUGGING.md)\n- [Code Project Workspace: current workflow and limitations](docs/CODE_WORKSPACE.md)

### Claude Code commands

Run Claude Code from the repository root. These repository-local slash commands are stored in `.claude/commands/`:

- `/studio-next` — implement the next unchecked roadmap item.
- `/studio-import` — work on loading separate HTML/CSS/JS animation projects.
- `/studio-debug` — diagnose a preview failure using its exact time/frame and source location.
- `/studio-review` — review changes for bugs, security, performance, and regressions.

Claude Code must read `CLAUDE.md` and the linked docs before editing. Each task should be small, preserve user code, update the roadmap, and run the build.

## How external animation projects should work

- Keep HTML, CSS, JavaScript, and media files in a separate project folder or ZIP.
- Use the editor's future **Import Project** action to load those files without changing the editor application.
- Preview imported code in an isolated iframe.
- Expose supported DOM elements as editable visual layers; mark unsupported Canvas/WebGL/custom effects as preview-only.
- Preserve original source code. Visual edits should be reversible overrides or explicit reviewed code diffs.
- The diagnostics panel should identify the exact project, file, line, scene, playhead time, and frame, then prepare a report that can be copied into Claude Code.

The import UI, isolated runtime, AI integration, and diagnostics handoff are roadmap items—not yet implemented in the current UI. See [ROADMAP.md](docs/ROADMAP.md) for the exact checklist.

## Current status — Phase 0 foundation

Implemented:
- React + TypeScript + Vite application shell
- Dark, multi-panel editor workspace
- 1280 × 720 Canvas 2D composition viewer
- Add text, rectangle, and ellipse layers
- Select and drag unlocked objects on the canvas
- Layer visibility and locking
- Editable transform, opacity, fill, text content, font size, and clip timing
- Timeline ruler, layer lanes, clip timing display, playhead scrubbing, and playback
- Browser-local autosave
- Open and export structured `.tms.json` project files
- Repository roadmap, architecture, import, diagnostics, and Claude Code instructions

Not yet implemented:
- External HTML/CSS/JavaScript project importer and code tabs
- Sandboxed live preview and DOM-to-layer bridge
- Keyframe animation and interpolation
- Clip drag/trim editing on the timeline
- Full undo/redo history
- Image/video/audio media pipeline
- Multi-scene project model
- AI provider integration and reviewed code edits
- Timestamped diagnostics UI and one-click Claude report handoff
- Server-side FFmpeg rendering

The current timeline drives layer visibility by clip start/duration and controls the composition clock. It is not yet a keyframe animation system.\n\n## Latest code-workspace increment\n\nAn initial **Import Code** workspace has now been added in `src/CodeProject.tsx`. It accepts a selected HTML entry file plus companion files, provides a sandboxed iframe preview, source tabs with apply/reload, and a diagnostics view for common runtime errors and console errors. It currently exports only the HTML entry file; ZIP import, complete asset packaging, persistent source storage, Canvas scene extraction, editable imported layers, and video rendering are still pending. The GitHub Actions build and Pages deployment for this increment are running; do not treat this as browser-verified until those checks finish and the import flow is tested. See [CODE_WORKSPACE.md](docs/CODE_WORKSPACE.md) for exact limitations.

## Run locally

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Production build:

```bash
npm run typecheck
npm run build
npm run preview
```

## Current project format

Projects are JSON documents with a `.tms.json` extension. The current schema stores composition dimensions, frame rate, duration, and visual layer properties. Browser autosave uses localStorage; exporting a project creates a portable JSON file. The project format will be extended to preserve imported source files, assets, layer mappings, and visual overrides.

## Architecture direction

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the target module boundaries. The browser editor must remain usable without a backend. Imported code is untrusted user content: isolate it from the editor application and never execute it in the editor's own document.
