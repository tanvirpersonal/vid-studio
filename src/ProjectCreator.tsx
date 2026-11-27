import { useState } from 'react';
import { FolderPlus, X, Sparkles, FileText } from 'lucide-react';

export type ProjectFile = { name: string; text: string; type: string };
type Props = { onClose: () => void; onCreated: (files: ProjectFile[], entry: string, projectName: string, saveFiles: (files: ProjectFile[]) => Promise<void>) => void };
// Non-Latin names (e.g. Bengali) strip to nothing, so fall back to a unique timestamped slug instead of a shared one.
const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'video-' + new Date().toISOString().slice(0, 19).replace(/[^0-9]/g, '');

export default function ProjectCreator({ onClose, onCreated }: Props) {
  const [name,setName]=useState('');
  const [idea,setIdea]=useState('');
  const [duration,setDuration]=useState(60);
  const [language,setLanguage]=useState('English');
  const [style,setStyle]=useState('Cinematic documentary, atmospheric lighting, detailed motion graphics');
  const [fps,setFps]=useState(24);
  const [resolution,setResolution]=useState('1920x1080');
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);

  const create = async () => {
    if (!name.trim() || !idea.trim()) { setError('Project name and video idea are required.'); return; }
    setBusy(true); setError('');
    try {
      const picker=(window as any).showDirectoryPicker;
      if (!picker) throw new Error('Local repository folder access requires Chrome or Edge desktop.');
      const root=await picker({mode:'readwrite'});
      const projects=await root.getDirectoryHandle('projects',{create:true});
      const slug=slugify(name);
      try { await projects.getDirectoryHandle(slug); throw new Error('A project with this name already exists in the selected repository/projects folder. Choose another name or open the existing project.'); } catch (error) { if ((error as Error)?.name !== 'NotFoundError') throw error; }
      const folder=await projects.getDirectoryHandle(slug,{create:true});
      const [width,height]=resolution.split('x').map(Number);
      const project={schemaVersion:1,name:name.trim(),slug,idea:idea.trim(),duration,fps,width,height,language,style,entry:'src/index.html',composition:{width,height,fps,durationSeconds:duration},files:['README.md','VIDEO_CODE_PROMPT.md','project.json','scripts/VOICEOVER_SCRIPT.md','docs/SCENE_BREAKDOWN.md','src/index.html','src/style.css','src/main.js'],createdAt:new Date().toISOString(),scenes:[]};
      const prompt = [
        '# AI VIDEO PRODUCTION AND CODE GENERATION PROMPT',
        '',
        'Act as a documentary writer, voice-over scriptwriter, motion designer and senior HTML/CSS/JavaScript animation engineer.',
        'Create the complete working code-authored video project. Do not stop at a plan or mockup.',
        '',
        '## Project brief',
        '- Name: '+name.trim(),
        '- Concept: '+idea.trim(),
        '- Duration: '+duration+' seconds',
        '- Narration language: '+language,
        '- Visual direction: '+style,
        '- Composition: '+width+'x'+height+' at '+fps+' FPS',
        '',
        '## Mandatory order of work',
        '1. Develop a clear story arc with a hook, development, visual/emotional peak and memorable ending.',
        '2. Write the complete final voice-over script in '+language+' first. It must fit '+duration+' seconds at natural speaking pace. No placeholders.',
        '3. Divide the video into named scenes with exact time ranges covering the full duration.',
        '4. Save the final timed narration to scripts/VOICEOVER_SCRIPT.md. Include exact spoken words, scene, timecode, delivery direction and approximate word count.',
        '5. Save scene timings, visual actions, narration cues and sound cues to docs/SCENE_BREAKDOWN.md.',
        '6. Build the actual animation in src/index.html, src/style.css and src/main.js using Canvas 2D or DOM/CSS as appropriate.',
        '7. Use a deterministic project clock. Every scene must render correctly when seeking directly to any time. Implement play, pause and seek.',
        '8. Keep assets local under assets/. Do not hotlink random images. Never claim an audio file exists unless it was actually generated.',
        '9. Expose window.TanvirMotionProject with title, duration, fps, scenes, play(), pause(), seek(time), currentTime(), plus editable parameters where practical.',
        '10. Test the animation, resolve runtime errors and document how to preview it.',
        '',
        '## Quality requirements',
        '- Render at exactly '+width+'x'+height+' and '+fps+' FPS.',
        '- Use original procedural visuals or real local assets; no generic placeholder boxes or emoji artwork.',
        '- Use coherent composition, typography, lighting, transitions and sound design.',
        '- Keep code modular and comment scene boundaries and key parameters.',
        '- Avoid expensive per-frame allocations and unnecessary DOM updates.',
        '- No missing assets, console errors or fake controls.',
        '',
        '## Required deliverables',
        '- README.md',
        '- VIDEO_CODE_PROMPT.md (this file)',
        '- scripts/VOICEOVER_SCRIPT.md (finished narration)',
        '- docs/SCENE_BREAKDOWN.md',
        '- src/index.html, src/style.css, src/main.js',
        '- project.json',
        '- assets/ (only if required)',
        '',
        'Do not leave TODOs or bracketed placeholders in the final voice-over script. Create and verify the actual animation files.'
      ].join('\n');
      const script = '# Voice-over Script — '+name.trim()+'\n\nStatus: AI MUST WRITE THE COMPLETE FINAL SCRIPT BEFORE CODING.\n\nConcept: '+idea.trim()+'\n\nLanguage: '+language+'\nTarget duration: '+duration+' seconds.\n\nWrite natural, speakable narration timed to the scenes. Include exact spoken words, timecodes, scene names, delivery notes, pauses and approximate total word count. Replace this instruction with the complete final script; do not leave placeholders.';
      const html='<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+name.replace(/[<>&"]/g,'')+'</title><link rel="stylesheet" href="./style.css"></head><body><main id="stage"></main><script src="./main.js"></scr'+'ipt></body></html>';
      const css='*{box-sizing:border-box}html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#080b14;color:#fff;font-family:system-ui,sans-serif}#stage{width:100%;height:100%;position:relative;overflow:hidden}';
      const js='// '+name+' — code-authored video entry point\nconst PROJECT='+JSON.stringify({title:name,duration,fps,width,height})+';\nconst stage=document.querySelector("#stage");\nfunction render(timeSeconds){stage.dataset.time=Number(timeSeconds).toFixed(3);}\nlet startedAt=0,pausedAt=0,playing=false,raf=0;\nfunction tick(now){if(!playing)return;const t=Math.min(PROJECT.duration,(now-startedAt)/1000);render(t);if(t>=PROJECT.duration){playing=false;return;}raf=requestAnimationFrame(tick);}\nfunction play(){if(playing)return;playing=true;startedAt=performance.now()-pausedAt*1000;raf=requestAnimationFrame(tick);}\nfunction pause(){if(!playing)return;playing=false;cancelAnimationFrame(raf);pausedAt=Math.min(PROJECT.duration,(performance.now()-startedAt)/1000);}\nfunction seek(t){pausedAt=Math.max(0,Math.min(PROJECT.duration,Number(t)||0));if(playing)startedAt=performance.now()-pausedAt*1000;render(pausedAt);}\nwindow.TanvirMotionProject={...PROJECT,scenes:[],play,pause,seek,currentTime:()=>playing?Math.min(PROJECT.duration,(performance.now()-startedAt)/1000):pausedAt};render(0);';
      const readme='# '+name.trim()+'\n\n'+idea.trim()+'\n\n'+duration+' seconds · '+width+'x'+height+' · '+fps+' FPS\n\nRun VIDEO_CODE_PROMPT.md with your coding AI. The finished narration belongs in scripts/VOICEOVER_SCRIPT.md and source belongs in src/.';
      const files:ProjectFile[]=[
        {name:'README.md',text:readme,type:'text/markdown'},
        {name:'VIDEO_CODE_PROMPT.md',text:prompt,type:'text/markdown'},
        {name:'scripts/VOICEOVER_SCRIPT.md',text:script,type:'text/markdown'},
        {name:'docs/SCENE_BREAKDOWN.md',text:'# Scene Breakdown\n\nAI: create exact scene timecodes, visuals, narration and sound cues before coding.\n',type:'text/markdown'},
        {name:'project.json',text:JSON.stringify(project,null,2),type:'application/json'},
        {name:'src/index.html',text:html,type:'text/html'},
        {name:'src/style.css',text:css,type:'text/css'},
        {name:'src/main.js',text:js,type:'text/javascript'}
      ];
      for(const file of files){
        const parts=file.name.split('/'); let dir=folder;
        for(const part of parts.slice(0,-1)) dir=await dir.getDirectoryHandle(part,{create:true});
        const fh=await dir.getFileHandle(parts[parts.length-1],{create:true});
        const w=await fh.createWritable(); await w.write(file.text); await w.close();
      }
      const saveFiles = async (updated: ProjectFile[]) => {
        for (const file of updated) {
          if (file.text.startsWith('data:')) continue; // binary assets are loaded as data URLs; never overwrite them with text
          const parts=file.name.split('/'); let dir=folder;
          for (const part of parts.slice(0,-1)) dir=await dir.getDirectoryHandle(part,{create:true});
          const fh=await dir.getFileHandle(parts[parts.length-1],{create:true});
          const w=await fh.createWritable(); await w.write(file.text); await w.close();
        }
      };
      onCreated(files,'src/index.html',name.trim(),saveFiles);
    } catch(e) { if((e as Error)?.name!=='AbortError') setError(e instanceof Error?e.message:'Could not create project folder.'); }
    finally { setBusy(false); }
  };

  return <div className="project-creator-overlay"><section className="project-creator">
    <header><div><span><Sparkles size={17}/></span><div><b>NEW AI VIDEO PROJECT</b><small>CREATE A PROJECT INSIDE YOUR LOCAL REPOSITORY</small></div></div><button onClick={onClose}><X size={17}/></button></header>
    <div className="project-creator-body">
      <label>PROJECT NAME<input value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. The Will of D."/></label>
      <label>VIDEO IDEA / CONCEPT<textarea rows={4} value={idea} onChange={e=>setIdea(e.target.value)} placeholder="Describe the story, subject, message and key moments..."/></label>
      <div className="project-creator-grid">
        <label>DURATION (SECONDS)<input type="number" min="5" max="3600" value={duration} onChange={e=>setDuration(Math.max(5,Number(e.target.value)||5))}/></label>
        <label>VOICE-OVER LANGUAGE<select value={language} onChange={e=>setLanguage(e.target.value)}><option>English</option><option>Bangla</option><option>Hindi</option><option>Japanese</option><option>Arabic</option><option>Spanish</option></select></label>
        <label>FRAME RATE<select value={fps} onChange={e=>setFps(Number(e.target.value))}><option value={24}>24 FPS</option><option value={25}>25 FPS</option><option value={30}>30 FPS</option><option value={60}>60 FPS</option></select></label>
        <label>RESOLUTION<select value={resolution} onChange={e=>setResolution(e.target.value)}><option value="1920x1080">1920 × 1080</option><option value="1080x1920">1080 × 1920</option><option value="1280x720">1280 × 720</option><option value="1080x1080">1080 × 1080</option></select></label>
      </div>
      <label>VISUAL DIRECTION<input value={style} onChange={e=>setStyle(e.target.value)}/></label>
      {error&&<p className="project-creator-error">{error}</p>}
      <div className="project-creator-note"><FileText size={15}/> Creates projects/{slugify(name||'project')}/ with a coding prompt, voice-script file, scene breakdown, project settings and starter HTML/CSS/JS. The prompt instructs your coding AI to write the finished narration and animation.</div>
    </div>
    <footer><button onClick={onClose}>Cancel</button><button className="create-project-button" onClick={()=>void create()} disabled={busy}><FolderPlus size={15}/>{busy?'Creating…':'Choose repo folder & create project'}</button></footer>
  </section></div>;
}
