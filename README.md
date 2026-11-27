# Tanvir Motion Studio

A lightweight, browser-based, code-first 2D motion graphics editor. The main purpose of this project is to let the user keep HTML, CSS, and JavaScript animation projects in the workspace, preview them as a video composition, and edit supported elements through a CapCut-style visual editor and timeline.

## Product direction

**Code → Live composition preview → Editable layers and timeline → Video export**

This is not intended to become a generic drawing app. Code-authored motion graphics are the primary content.

### How code projects should work

- Keep imported or authored HTML/CSS/JavaScript projects as project assets; do not flatten or discard the original source.
- Render untrusted/imported HTML inside an isolated preview frame, separate from the editor UI.
- Provide a code workspace for HTML, CSS, and JavaScript, with a live preview.
- Inspect the rendered DOM and expose supported elements as visual layers.
- Let the user edit common properties visually: text, fill, font, size, position, scale, rotation, opacity, visibility, duration, and supported animation parameters.
- Reflect visual edits back into a structured project/override layer, and provide an explicit way to inspect or apply source changes. Do not silently rewrite user code.
- Provide a CapCut-inspired timeline with tracks, clips, playhead, trimming, keyframes, and scene timing.
- Preserve original code and assets when saving or exporting a project.

### Important compatibility boundary

Not every arbitrary JavaScript animation can be converted perfectly into editable timeline controls. DOM-based HTML/CSS animations are the first target for inspection and editing. Canvas, WebGL, complex runtime-generated graphics, and custom JavaScript effects should remain runnable in the isolated preview, but may initially expose only code-level controls or limited editable parameters. The editor must clearly distinguish editable elements from preview-only content rather than pretending every effect is natively editable.

## Current status — Phase 1 foundation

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

Not yet implemented:
- HTML/CSS/JavaScript code workspace and isolated HTML importer
- DOM-to-layer inspection and visual property overrides
- Keyframe animation and interpolation
- Clip drag/trim editing on the timeline
- Full undo/redo history
- Image/video/audio media pipeline
- Multi-scene project model
- AI provider integration
- Server-side FFmpeg rendering

The current timeline drives layer visibility by clip start/duration and controls the composition clock. It is not yet a keyframe animation system.

## Planned implementation order

1. **Code workspace and safe preview:** add HTML/CSS/JS editor tabs, project asset handling, and an isolated live preview.
2. **DOM layer bridge:** inspect supported DOM elements and list them as editable visual layers without destroying their source code.
3. **CapCut-style timeline:** tracks, clips, trimming, playhead, keyframes, and animation interpolation.
4. **Visual inspector:** edit common element properties and supported CSS animation values; preserve changes as explicit project overrides.
5. **Media and scenes:** images, video, audio, multiple scenes, and transitions.
6. **Export:** deterministic frame rendering and an optional FFmpeg-based video export path.

## Run locally

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

## Current project format

Projects are JSON documents with a `.tms.json` extension. The current schema stores composition dimensions, frame rate, duration, and visual layer properties. Browser autosave uses localStorage; exporting a project creates a portable JSON file. The project format will be extended to preserve source files, assets, and visual overrides.

## Architecture direction

- `src/App.tsx`: current editor composition and interaction wiring
- `src/styles.css`: dark studio interface
- Future `src/code-editor/`: HTML/CSS/JS editing and project source management
- Future `src/preview/`: isolated preview frame and safe messaging bridge
- Future `src/engine/`: scene graph, DOM layer bridge, renderer, timeline clock, and interpolation
- Future `src/features/`: assets, inspector, timeline, text, importer, and AI
- Future `server/`: optional render service and FFmpeg worker

The browser editor should remain usable without a backend. Imported code is user content: isolate it from the editor and never execute it in the editor application's own document.
