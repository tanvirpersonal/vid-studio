# Diagnostics and Claude Handoff

## Objective

When a video-code project fails in the hosted preview, the editor should identify exactly what failed and when. It should prepare a useful report the user can copy into Claude Code or download. It must not claim to have contacted Claude unless a real, configured AI integration completed that action.

## Capture on error

Capture as much as is available:
- UTC timestamp and browser details,
- editor version and project schema version,
- imported project name and source filename,
- scene ID and selected layer ID,
- playhead time in seconds,
- frame number: `Math.floor(playheadSeconds * fps)`,
- error name/message and stack,
- preview console error/warning,
- last editor action,
- short reproduction steps,
- whether the issue repeats after reload.

Do not capture secrets, tokens, private environment variables, or unrelated page contents. Let the user inspect the report before sharing.

## Suggested report shape

```json
{
  "reportVersion": 1,
  "capturedAt": "2026-01-01T12:00:00.000Z",
  "project": {
    "name": "My Motion Piece",
    "sourceFiles": ["index.html", "js/main.js"],
    "sceneId": "scene-1",
    "selectedLayerId": "layer-7",
    "fps": 30,
    "playheadSeconds": 4.2,
    "frame": 126
  },
  "failure": {
    "name": "TypeError",
    "message": "Cannot read properties of undefined",
    "sourceFile": "js/main.js",
    "line": 81,
    "column": 12,
    "stack": "..."
  },
  "lastAction": "Pressed Preview",
  "reproduction": [
    "Import the project ZIP",
    "Open Scene 1",
    "Press Preview",
    "At 4.2 seconds the preview stops"
  ],
  "repeatable": true
}
```

The example is illustrative; unknown values should be null or omitted, never guessed.

## User handoff

The diagnostics panel should provide:
1. **Copy Claude report** — copies a concise prompt plus the structured report.
2. **Download report** — downloads sanitized JSON.
3. **Copy preview logs** — copies recent preview errors and warnings.
4. **Open source location** — selects the relevant code file and line when known.

A report should include the exact time and frame, not just “animation is broken”. If a stack trace points to a source file and line, preserve that location.

## AI editing workflow

When an AI provider is configured:
1. Send only the project files/context the user chooses.
2. Include the selected file, layer, scene, playhead time/frame, and diagnostics.
3. Ask the model for a patch/diff rather than a blind full-file replacement.
4. Show the proposed diff and a preview.
5. Require explicit user approval before applying.
6. Keep undo history and allow reverting.

Static hosting does not provide a secure place for secret API keys. AI requests requiring provider secrets must go through a separately configured backend or a user-controlled local service. Do not hardcode keys into the client bundle.
