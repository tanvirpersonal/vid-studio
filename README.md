# Tanvir Motion Studio

A lightweight, browser-based editor made specifically for **videos and animations authored with HTML, CSS, and JavaScript**.

This is not a general-purpose MP4 editor, drawing app, or template designer. The source code is the project. The Studio imports that code, runs it in an isolated preview, lets you edit the source, and provides diagnostics for debugging.

## Main workflow

**Import animation project → Preview → Edit HTML/CSS/JS → Inspect errors → Export source**

The long-term goal is to add a code-aware timeline for scenes, text, narration, sound effects, and animation parameters. Canvas/WebGL projects can expose editable controls through a small Studio bridge; arbitrary drawing commands cannot automatically be separated into independent visual layers.


## AI video project creation

- Choose **New AI project** and enter a project name, video concept, duration, narration language, visual direction, FPS, and resolution.
- Select your local cloned repository folder in the browser folder picker. The Studio creates `projects/<project-name>/`.
- The repository has a tracked `projects/` folder. Each new video is stored in `projects/<project-name>/` with `VIDEO_CODE_PROMPT.md`, `scripts/VOICEOVER_SCRIPT.md`, `docs/SCENE_BREAKDOWN.md`, `project.json`, HTML/CSS/JS source, and its own assets.
- The coding prompt instructs Claude Code or another coding agent to write the complete timed voice-over script first, then build the actual animation and update the project files.
- The new project opens immediately in the Studio editor. Use **Save & reload** to write source edits back to the selected local project folder.
- Use **Open repo project** to select an existing `projects/<project-name>/` folder later and reopen its HTML animation and source files in the editor. Keep that video's media in its own `assets/` folder.

This first version creates the tailored production prompt and project scaffold. It does **not** yet call an AI provider directly to generate the final narration or animation inside Studio; the prompt is designed for a coding AI to complete those files. Direct in-app AI generation needs a secure backend/provider connection and is tracked in the roadmap.

Local folder access requires a Chromium-based desktop browser (Chrome or Edge) and a user-selected folder. The browser never receives access to your repository until you choose it.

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
- Relative paths (including `../`) and CSS url(...) assets are resolved and inlined. JavaScript module imports (`import './x.js'`) and build-tool projects are not supported yet.
- Progress log and next steps for resuming work: see the end of [docs/ROADMAP.md](docs/ROADMAP.md).
- Files imported as a loose selection are session-only. Projects created/opened from a selected local repository folder can be saved back into that folder.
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
