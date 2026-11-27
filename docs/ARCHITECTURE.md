# Architecture

## Main separation

The application has two different documents:

1. **Editor application** — React UI, timeline, inspector, asset manager, and project management.
2. **Imported motion project** — the user's HTML/CSS/JS source plus media assets.

An imported project is data loaded by the editor. It is not copied into `src/` and does not replace the app.

## Proposed structure

```text
src/
  app/                 # app shell, routing, workspace
  features/
    project/           # project create/open/save/import
    code-editor/       # HTML/CSS/JS source tabs
    preview/           # iframe lifecycle and message bridge
    layers/            # DOM/native layer tree
    timeline/          # tracks, clips, playhead, keyframes
    inspector/         # visual property editing
    assets/            # image, video, audio, fonts
    diagnostics/       # errors, frame/time capture, report export
    ai/                # optional provider adapter and edit review
  engine/
    clock/             # deterministic frame/time clock
    model/             # project, scene, layer, clip types
    renderer/          # native preview and export frame rendering
    animation/         # keyframes, easing, interpolation
  shared/
    types/
    utils/
public/
  preview-host/        # static sandbox bootstrap only; no user project source
docs/
  ...
.claude/
  commands/
```

This is a target structure, not a claim that all directories already exist. Keep current working code until a planned refactor is justified.

## Imported project runtime

- Render imported code inside a sandboxed iframe.
- Use the narrowest iframe permissions that still support the intended animation. Do not grant top-navigation, popups, downloads, or same-origin access by default.
- Prefer a Blob-backed document or a controlled preview document with rewritten local asset URLs. Document and test the chosen strategy before implementation.
- Never mount imported HTML into the React editor document.
- The editor-to-preview bridge uses `postMessage` with a versioned message schema, validates `event.source`, and validates origin where possible.
- Treat messages and source files as untrusted input.

## Layer bridge

The first supported target is DOM-based content: text, images, common containers, and CSS transforms/opacity. Give imported elements stable editor IDs without destructively rewriting the original source. Store editor metadata and visual overrides in the native project document.

Canvas, WebGL, SVG filters, and custom JavaScript may remain preview-only at first. Do not fabricate editable DOM layers for content the editor cannot understand.

## Project state

A native editor project should eventually contain:
- editor schema version,
- composition settings (width, height, FPS, duration),
- scenes,
- imported source manifest and file payloads/references,
- media asset references,
- layer/clip mappings,
- visual override patches,
- keyframes,
- editor UI state (optional).

Keep source content and overrides distinct. Add migrations when schema versions change.

## Hosted deployment constraints

The static hosted editor must be usable without a server for local import, preview, visual editing, and project download where browser capabilities allow. Browser storage limits apply; warn before storing large projects and allow exporting a portable project bundle.

Features needing secrets, remote AI, or server-side FFmpeg must use a separate backend. Never put provider secrets in frontend JavaScript. A local Ollama service on the user's computer is not automatically reachable from a public hosted website; it requires an explicit local connection configuration and appropriate browser/network permissions.

## Performance

- Target modest integrated graphics and memory.
- Avoid rendering the whole project at full resolution when the preview is hidden.
- Use requestAnimationFrame for preview playback and pause when not visible.
- Avoid excessive React state updates for every animation frame.
- Keep preview errors isolated from the editor shell.
