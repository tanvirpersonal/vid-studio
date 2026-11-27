# Tanvir Motion Studio

A lightweight, browser-based 2D motion graphics editor. The application is being developed incrementally, with a real editing core before advanced production features.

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
- Responsive panel sizing for desktop layouts

Not yet implemented:
- Keyframe animation and interpolation
- Clip drag/trim editing on the timeline
- Full undo/redo history
- Image/video/audio media pipeline
- Multi-scene project model
- HTML animation importer
- AI provider integration
- Server-side FFmpeg rendering

The timeline currently drives layer visibility by clip start/duration and controls the composition clock. It is not yet a keyframe animation system; that is Phase 2.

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

## Project format

Projects are JSON documents with a `.tms.json` extension. The current schema stores composition dimensions, frame rate, duration, and layer properties. Browser autosave uses localStorage; exporting a project creates a portable JSON file.

## Architecture direction

- `src/App.tsx`: current editor composition and interaction wiring
- `src/styles.css`: dark studio interface
- Future `src/engine/`: renderer, timeline clock, interpolation, and scene graph
- Future `src/features/`: assets, inspector, timeline, text, importer, and AI
- Future `server/`: optional Express/WebSocket render service and FFmpeg worker

The browser editor is designed to work independently of the optional rendering backend.
