# VIDEO CODE PROMPT — শেষ চাঁদের মানুষ

Create and maintain a 90-second cinematic motion-graphics film titled **শেষ চাঁদের মানুষ (Last Man on the Moon)** using only HTML, CSS and vanilla JavaScript.

## Creative direction
A quiet, philosophical science-fiction film. A lone astronaut stands on the Moon and looks at a distant Earth. The film moves through humanity's long emotional relationship with the Moon — wonder, love, poetry, myths, science and memory — before returning to a child beside a river releasing fireflies toward the night sky. End on the astronaut's silhouette and the Earth. Mood: intimate, contemplative, haunting but hopeful. No explosions, action-movie UI, game HUD, or random decorative clutter.

## Technical requirements
- 1920×1080 composition, 16:9, 30 FPS, 90 seconds.
- Build with semantic HTML, CSS and vanilla JavaScript only. No frameworks, packages, CDN assets, external fonts, APIs or network dependencies.
- Entry point: `src/index.html`; stylesheet: `src/style.css`; script: `src/main.js`.
- Keep all visual elements procedural and lightweight. Use CSS gradients, shapes, stars, silhouettes, typography and canvas particles; do not use generated stock images.
- Provide deterministic time-based scene changes, a visible timecode, click/Space pause-resume and R restart.
- Support responsive preview scaling and `prefers-reduced-motion`.
- Keep code readable and scene timing centralized in one data structure.
- Avoid continuous expensive work when the page is hidden; pause animation on `visibilitychange`.
- No secrets, external requests or backend.
- Keep the project loadable by Tanvir Motion Studio's folder opener. Do not rename the manifest entry.

## Story beats
1. 00–15s: The last astronaut stands alone on the Moon; Earth glows above the horizon.
2. 15–32s: Memory montage — ancient sky watchers, lovers, poets and scientists looking at the Moon.
3. 32–48s: A symbolic passage of time; lunar phases and handwritten fragments drift through darkness.
4. 48–68s: A child on a riverbank releases fireflies; their lights rise toward the Moon.
5. 68–90s: Return to the astronaut. Earth is small but vivid. Final title: “আমরা চাঁদকে দেখতাম, আসলে খুঁজতাম নিজেদের।”

## Narration
Use the complete Bengali voice-over in `scripts/VOICEOVER_SCRIPT.md`. Keep the visual pacing aligned with `docs/SCENE_BREAKDOWN.md`. The narration should feel restrained, poetic and human, with pauses. Do not add extra dialogue.

## Deliverables
Update the existing source files and documentation in this project folder only. Keep `project.json` accurate. Do not claim to have created an MP4 or recorded voice track unless those files actually exist.
