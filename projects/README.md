# Video projects

This folder stores the code-authored video projects created for Tanvir Motion Studio.

## Create a project

1. Open Tanvir Motion Studio and choose **New AI project**.
2. Select the root folder of your local clone of `tanvirpersonal/vid-studio`.
3. The Studio creates a separate folder here: `projects/<project-name>/`.
4. Run that project's `VIDEO_CODE_PROMPT.md` with Claude Code or another coding agent. The agent should write the finished narration, scene breakdown, HTML, CSS, JavaScript and any local assets into the same project folder.
5. In the Studio choose **Open repo project** and select the individual `projects/<project-name>/` folder to load its HTML animation into the editor.
6. Use **Save changes & reload** to save source edits back to that local folder.

## Project layout

```
projects/
  README.md
  my-video/
    README.md
    VIDEO_CODE_PROMPT.md
    project.json
    scripts/
      VOICEOVER_SCRIPT.md
    docs/
      SCENE_BREAKDOWN.md
    src/
      index.html
      style.css
      main.js
    assets/
      ...
```

Each video has its own folder so source files and assets stay together. Keep relative asset paths inside that project folder. The Studio previews the HTML entry file in a sandboxed iframe.

**Important:** the browser writes to the local repository folder you explicitly select. It does not push commits to GitHub automatically. Commit and push the project folder with Git when you want it stored on GitHub. The Studio currently creates the project prompt and scaffold; a coding AI must complete the narration and animation files.
