# Tanvir Motion Studio — Roadmap

This is the canonical implementation checklist. Keep it synchronized with the actual code. Check an item only after it exists, is wired into the UI, and has been tested.

## Product goal

A browser-hosted editor specifically for the user's separately authored HTML/CSS/JavaScript animations and videos. Do not add unrelated generic video-editor or drawing-app workflows.

**Import code project → isolated live preview → source editing → code-aware scene timeline → diagnostics → video export.**

The editor application and each imported animation project are separate. Importing a video-code project must never replace the editor itself.

## Phase 0 — Code animation workspace foundation

- [x] React + TypeScript + Vite application
- [x] Dark editor workspace with viewer, layers, inspector, and timeline
- [x] Basic Canvas 2D objects (text, rectangle, ellipse)
- [x] Basic object selection and drag
- [x] Browser local autosave for current native project
- [x] Native JSON project open/export
- [ ] Verify latest CI build and browser smoke test

## Phase 1 — External code project import

- [ ] Add an Import Project action in the editor.
- [x] Accept a single HTML file with selected companion CSS/JS files.
- [ ] Accept a ZIP containing an HTML/CSS/JS project.
- [ ] Show a file manifest and identify the entry HTML file.
- [ ] Keep imported source files in a separate project asset store.
- [ ] Resolve relative paths for local images, fonts, audio, and video assets.
- [ ] Show import validation errors with filename and line/column when available.
- [x] Load the imported project in a sandboxed iframe, not the editor DOM.
- [x] Provide Reload Preview and source-file tabs.
- [ ] Support a documented `motion-project.json` manifest (see PROJECT_IMPORT.md).

## Phase 2 — Preview bridge and inspectable DOM layers

- [x] Validate iframe message source and bridge marker for preview events.
- [x] Add preview ready/error/console events.
- [ ] Add element-picking mode inside the preview.
- [ ] Enumerate supported DOM elements with stable editor IDs.
- [ ] Display selected DOM elements in the layer panel.
- [ ] Clearly mark unsupported Canvas/WebGL/custom-rendered content as preview-only.
- [ ] Preserve source code; store visual overrides separately.
- [ ] Add an explicit source-edit/diff/apply workflow.

## Phase 3 — CapCut-style timeline

- [ ] Multiple tracks and clips
- [ ] Drag clips and trim clip edges
- [ ] Playhead scrubbing and frame stepping
- [ ] FPS-aware frame/time conversion
- [ ] Keyframe tracks for transform, opacity, color, and supported CSS properties
- [ ] Easing curves and interpolation
- [ ] Loop, delay, and animation-range controls
- [ ] Multi-scene sequencing and transitions

## Phase 4 — Visual editing and AI assistance

- [ ] Inspector controls for selected imported DOM elements
- [ ] Text, font, color, fill, size, position, rotation, scale, opacity
- [ ] Animation property controls for supported CSS animations
- [ ] Undo/redo and change history
- [ ] AI assistant can explain code and propose edits
- [ ] AI edits are shown as a diff and preview before apply
- [ ] AI can target the selected layer, source file, scene, or time range
- [ ] User approval required before applying code changes
- [ ] Never expose API keys in the browser bundle

## Phase 5 — Media, audio, and export

- [ ] Image/video/audio asset bin
- [ ] Audio waveform and volume/fade controls
- [ ] Scene and composition settings
- [ ] Deterministic frame capture at the chosen FPS
- [ ] WebM export where browser support allows
- [ ] Optional FFmpeg export service for MP4
- [ ] Export progress, cancellation, and useful failure diagnostics

## Phase 6 — Diagnostics and hosted workflow

- [ ] Debug panel for preview errors and warnings
- [ ] Capture playhead time and exact frame number at failure
- [ ] Capture scene, selected layer, source file, stack trace, and reproduction steps
- [ ] Copy diagnostic prompt for Claude Code
- [ ] Download a sanitized diagnostic JSON file
- [ ] Optional AI handoff only when a provider is configured and user approves
- [ ] GitHub Pages/static-host compatibility checks
- [ ] Browser smoke tests for import, preview, timeline, and project save/load

## Acceptance principles

- Never mark a feature complete because a button or mock panel exists.
- Test the real user flow from import through preview and save.
- Keep source files recoverable and separate from visual overrides.
- A failed preview must not crash the editor shell.
- Every error shown to the user should identify the relevant file and time/frame where possible.
