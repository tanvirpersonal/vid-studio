# Code Project Workspace

This workspace is the main application of Tanvir Motion Studio. The product is specifically for editing animations and videos authored with HTML, CSS, and JavaScript.

## Online hosted project workflow

1. Add each public project folder under `projects/<project-id>/` and include a `project.json` manifest with `entry` and `files`.
2. Register the project in `projects/index.json` using its `id`, `name`, and folder `path`.
3. Deploy the repository to GitHub Pages (or another static host preserving the same relative folder structure).
4. In the hosted Studio app, choose **Browse Hosted Projects**, then **Load Project**. The browser fetches the catalog, manifest, entry HTML, and listed project files from the same static host.
5. Hosted projects load as read-only source in the current browser session. To edit and save back to a repository, use a local project folder or add a separately authenticated GitHub write integration; the public static host must never contain write credentials.

## Current workflow

1. Choose one HTML entry file and its companion CSS, JavaScript, image, audio, video, and font files together.
2. The workspace lists imported files and identifies the first HTML file as the entry.
3. Open **Live Preview** to run the page in an iframe with the sandbox scripts restriction. Imported code does not run in the Studio document.
4. Open **Source Editor**, select a file, edit it, then choose **Apply changes & reload** or **Reload preview**.
5. Open **Diagnostics** to inspect captured runtime errors, rejected promises, and console.error messages.
6. **Export entry HTML** downloads the edited HTML entry file only.

## Current limitations

- Local import is a multi-file picker, not ZIP import or folder drag-and-drop.
- The first HTML file in the selection is used as the entry file.
- Companion CSS and JavaScript referenced by local filename are inlined for preview. Local media selected alongside the HTML may be embedded as data URLs where the HTML references it directly.
- Relative assets referenced from CSS url(...), JavaScript module imports, complex build-tool projects, and nested path collisions are not fully resolved yet.
- External network resources (for example Google Fonts or CDN scripts) still need an internet connection.
- The workspace currently keeps imported files in component memory. Hosted projects are fetched from the static `projects/index.json` catalog and remain read-only. It does not yet persist the code project to IndexedDB or the native project format.
- Source edits are kept in the current workspace session, but a browser refresh loses the imported project and its edits. Export the entry HTML and keep the original project folder as a backup.
- Export currently downloads only the HTML entry file; it does not package companion assets.
- Canvas/WebGL drawing commands remain one rendered surface. They are not automatically converted into separate editable visual layers.
- The bridge captures common runtime errors and console errors. It does not yet provide deterministic frame capture, scene extraction, element picking, timeline control, or automatic Claude Code handoff.
- No MP4/WebM rendering pipeline is implemented yet.

## Security model

The preview iframe is sandboxed with scripts enabled and without allow-same-origin, top navigation, or popups. The parent accepts bridge messages only from that iframe's contentWindow and validates the message marker and basic payload types. This is an isolation layer, not a guarantee that arbitrary code is harmless: preview code can still consume browser resources and may request public network resources.

Do not place secrets or privileged credentials in imported animation code.

## Next implementation steps

- Add ZIP/folder import and robust relative path resolution.
- Persist source files and assets separately in IndexedDB.
- Package the complete project on export.
- Add a documented Studio bridge so Canvas animations can expose duration, FPS, scene names, scene ranges, editable text, narration, sound effects, and effect parameters to the timeline.
- Add playhead seeking, frame stepping, and preview playback synchronization through that bridge.
- Add frame-aware diagnostics and an explicit copy/download report for Claude Code.
- Add deterministic frame capture and browser-supported video export.
