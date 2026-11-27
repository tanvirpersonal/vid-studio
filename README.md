# Tanvir Motion Studio

A lightweight, browser-based editor made specifically for **videos and animations authored with HTML, CSS, and JavaScript**.

This is not a general-purpose MP4 editor, drawing app, or template designer. The source code is the project. The Studio imports that code, runs it in an isolated preview, lets you edit the source, and provides diagnostics for debugging.

## Main workflow

**Import animation project → Preview → Edit HTML/CSS/JS → Inspect errors → Export source**

The long-term goal is to add a code-aware timeline for scenes, text, narration, sound effects, and animation parameters. Canvas/WebGL projects can expose editable controls through a small Studio bridge; arbitrary drawing commands cannot automatically be separated into independent visual layers.

## Current implementation

- Full-screen code-project workspace is the main application.
- Import one HTML entry file together with selected companion CSS, JS, image, audio, video, and font files.
- Show imported source files in a project file list.
- Preview imported HTML inside a sandboxed iframe, separate from the Studio interface.
- Edit a selected source file and apply changes by reloading the preview.
- Capture common runtime errors, unhandled promise rejections, and console errors from the preview.
- Export the edited HTML entry file.

## Current limitations

- No ZIP or folder import yet; choose the HTML file and companion files together.
- Relative paths are resolved only in simple cases. CSS url(...), JavaScript module imports, complex build-tool projects, and nested path collisions are not fully supported.
- Imported files live in memory for the current session; persistent project storage is not implemented yet.
- Export downloads only the HTML entry file, not a complete packaged project.
- The Studio does not yet extract scenes, timeline markers, narration, or sound effects automatically.
- Canvas and WebGL graphics remain preview-only unless the animation exposes structured scene/control metadata.
- No deterministic frame capture or MP4/WebM video rendering yet.
- No automatic Claude Code connection. Diagnostics can be inspected here; an explicit copy/download handoff is planned.

## Important safety and source-preservation rules

- Imported code runs in a sandboxed iframe, not in the Studio document.
- Never place private credentials or API keys in an imported project.
- Keep the original project folder as a backup.
- Source edits are applied only when you choose Apply changes & reload; the preview does not silently rewrite your original files.

## Documentation

- [Claude Code instructions](CLAUDE.md)
- [Roadmap](docs/ROADMAP.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Project import](docs/PROJECT_IMPORT.md)
- [Debugging](docs/DEBUGGING.md)
- [Current code workspace](docs/CODE_WORKSPACE.md)

## Run locally

Requirements: Node.js 20+ and npm.

    npm install
    npm run dev

Production build:

    npm run typecheck
    npm run build
    npm run preview

## GitHub Pages

The project includes a GitHub Actions workflow that builds and deploys the dist directory. Configure **Settings → Pages → Build and deployment → Source → GitHub Actions**.
