# External Motion Project Import

## Goal

The user can keep animation code in a separate folder/repository and load it into Tanvir Motion Studio from the hosted editor. The imported code is not part of the editor application's source tree.

## Supported input plan

1. A single self-contained `.html` file.
2. A set of HTML, CSS, and JavaScript files selected together.
3. A ZIP archive containing the project folder.
4. A folder import where supported by the browser.

The importer should show a manifest and ask the user to select the entry HTML file when it cannot identify one unambiguously.

## Recommended folder layout

```text
my-motion/
  motion-project.json
  index.html
  css/
    main.css
  js/
    main.js
  assets/
    images/
    audio/
    video/
    fonts/
```

## Optional manifest

`motion-project.json` describes the project entry point and composition defaults:

```json
{
  "schemaVersion": 1,
  "name": "My Motion Piece",
  "entry": "index.html",
  "composition": {
    "width": 1920,
    "height": 1080,
    "fps": 30,
    "durationSeconds": 12
  },
  "files": [
    "index.html",
    "css/main.css",
    "js/main.js",
    "assets/images/background.webp"
  ]
}
```

Paths must be relative to the project root. Reject absolute paths and path traversal such as `../` escaping the root. Validate file sizes and supported file types. If no manifest exists, infer files from the selected HTML and let the user confirm the entry point.

## Import behavior

- Preserve original file names and bytes.
- Resolve relative CSS, JS, image, font, audio, and video references within the imported project.
- Show missing-file warnings before preview.
- Do not assume remote network assets are available; show a warning for external dependencies.
- Keep original source visible in code tabs.
- Save imported project data separately from the editor app.
- Offer project export/download so the user can keep a backup.

## Preview safety

Imported JavaScript is untrusted. Run it only in a sandboxed iframe isolated from the editor's JavaScript context. The editor must remain usable if the iframe crashes or throws errors. Do not silently remove scripts or rewrite code to make it run; report the issue and offer explicit compatibility options.

The exact iframe sandbox flags and asset URL strategy must be security-reviewed and tested before shipping. Do not add `allow-same-origin` casually, especially if the preview uses same-origin URLs.

## Visual edit compatibility

DOM elements may be mapped to visual layers when the importer can reliably identify them. Keep an explicit mapping from editor layer ID to source selector/element ID. Visual changes should first be stored as reversible overrides. If source code is rewritten, show a diff and require confirmation.

Canvas, WebGL, and JavaScript-generated graphics may remain preview-only until a dedicated adapter is built.

## Save format

The long-term portable project format should bundle:
- editor project metadata,
- imported source files,
- assets or references,
- layer mappings,
- visual overrides,
- timeline clips and keyframes.

Use a versioned schema and migrations. Never save only a preview screenshot in place of the original source.
