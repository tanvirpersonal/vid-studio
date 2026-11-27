import type { PointerEvent } from 'react';
import CodeProject from './CodeProject';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownToLine, Circle, Code2, Copy, Eye, EyeOff,
  Film, FolderOpen, Grid3X3, Layers, Minus, MousePointer2, Pause, Play,
  Plus, Save, Settings2, Square, Type, ZoomIn, ZoomOut,
  Trash2, ChevronDown, Maximize2
} from 'lucide-react';

type Kind = 'text' | 'rect' | 'circle';
type Layer = {
  id: string; name: string; kind: Kind; x: number; y: number; w: number; h: number;
  rotation: number; opacity: number; fill: string; text?: string; fontSize?: number;
  visible: boolean; locked: boolean; start: number; duration: number;
};
type Project = { name: string; width: number; height: number; fps: number; duration: number; layers: Layer[] };
const W = 1280, H = 720, STORE = 'tanvir-motion-studio-project-v1';
const uid = () => Math.random().toString(36).slice(2, 10);
const starter: Project = {
  name: 'Untitled Motion Project', width: W, height: H, fps: 30, duration: 10,
  layers: [
    { id: 'title', name: 'Main title', kind: 'text', x: 250, y: 290, w: 780, h: 100, rotation: 0, opacity: 1, fill: '#f5f2eb', text: 'MAKE SOMETHING\nMOVE.', fontSize: 76, visible: true, locked: false, start: 0, duration: 10 },
    { id: 'accent', name: 'Accent bar', kind: 'rect', x: 250, y: 420, w: 150, h: 7, rotation: 0, opacity: 1, fill: '#a78bfa', visible: true, locked: false, start: 0, duration: 10 },
    { id: 'orb', name: 'Orb', kind: 'circle', x: 1010, y: 160, w: 90, h: 90, rotation: 0, opacity: .9, fill: '#8b5cf6', visible: true, locked: false, start: 0, duration: 10 }
  ]
};
function draw(ctx: CanvasRenderingContext2D, project: Project, selected: string | null, time: number, grid: boolean) {
  ctx.clearRect(0, 0, W, H);
  const bg = ctx.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#171923'); bg.addColorStop(1, '#10121a');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  if (grid) { ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.055)'; ctx.lineWidth = 1; for (let x=0;x<W;x+=40){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();} for(let y=0;y<H;y+=40){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();} ctx.restore(); }
  project.layers.forEach(layer => {
    if (!layer.visible || time < layer.start || time > layer.start + layer.duration) return;
    ctx.save(); ctx.globalAlpha = layer.opacity; ctx.translate(layer.x + layer.w/2, layer.y + layer.h/2); ctx.rotate(layer.rotation*Math.PI/180);
    if (layer.kind === 'rect') { ctx.fillStyle=layer.fill; ctx.fillRect(-layer.w/2,-layer.h/2,layer.w,layer.h); }
    if (layer.kind === 'circle') { ctx.fillStyle=layer.fill; ctx.beginPath(); ctx.arc(0,0,Math.min(layer.w,layer.h)/2,0,Math.PI*2); ctx.fill(); }
    if (layer.kind === 'text') { ctx.fillStyle=layer.fill; ctx.font=`700 ${layer.fontSize || 48}px Inter, Arial, sans-serif`; ctx.textAlign='left'; ctx.textBaseline='middle'; (layer.text || 'Text').split('\n').forEach((line,i)=>ctx.fillText(line,-layer.w/2,-layer.h/2+(i+.5)*(layer.fontSize||48)*1.15)); }
    if (selected === layer.id) { ctx.globalAlpha=1; ctx.strokeStyle='#a78bfa'; ctx.lineWidth=2; ctx.setLineDash([8,5]); ctx.strokeRect(-layer.w/2,-layer.h/2,layer.w,layer.h); ctx.setLineDash([]); ctx.fillStyle='#a78bfa'; [[-layer.w/2,-layer.h/2],[layer.w/2,-layer.h/2],[-layer.w/2,layer.h/2],[layer.w/2,layer.h/2]].forEach(([x,y])=>{ctx.fillRect(x-5,y-5,10,10);}); }
    ctx.restore();
  });
}
export default function App() {
  const [project,setProject]=useState<Project>(()=>{try{return JSON.parse(localStorage.getItem(STORE)||'null')||starter;}catch{return starter;}});
  const [selected,setSelected]=useState<string|null>('title');
  const [time,setTime]=useState(0), [playing,setPlaying]=useState(false), [grid,setGrid]=useState(false);
  const [zoom,setZoom]=useState(62), [panel,setPanel]=useState<'assets'|'layers'>('layers');
  const [status,setStatus]=useState('All changes saved locally');
  const [codeProjectOpen,setCodeProjectOpen]=useState(false);
  const canvasRef=useRef<HTMLCanvasElement>(null), fileRef=useRef<HTMLInputElement>(null), dragRef=useRef<{id:string; x:number;y:number;lx:number;ly:number}|null>(null);
  const selectedLayer=project.layers.find(l=>l.id===selected)||null;
  const updateLayer=useCallback((id:string,patch:Partial<Layer>)=>setProject(p=>({...p,layers:p.layers.map(l=>l.id===id?{...l,...patch}:l)})),[]);
  const addLayer=(kind:Kind)=>{const id=uid();const layer:Layer={id,name:kind==='text'?'Text layer':kind==='rect'?'Rectangle':'Ellipse',kind,x:W/2-100,y:H/2-45,w:kind==='text'?400:200,h:kind==='text'?90:90,rotation:0,opacity:1,fill:kind==='text'?'#f5f2eb':'#8b5cf6',text:'Your title',fontSize:64,visible:true,locked:false,start:time,duration:Math.max(1,project.duration-time)};setProject(p=>({...p,layers:[...p.layers,layer]}));setSelected(id);setPanel('layers');};
  useEffect(()=>{const c=canvasRef.current;if(!c)return;const ctx=c.getContext('2d');if(ctx)draw(ctx,project,selected,time,grid);},[project,selected,time,grid]);
  useEffect(()=>{if(!playing)return;let frame=0,last=0;const tick=(now:number)=>{if(!last)last=now;const delta=(now-last)/1000;last=now;setTime(t=>{const next=t+delta;if(next>=project.duration){setPlaying(false);return 0;}return next;});frame=requestAnimationFrame(tick);};frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame);},[playing,project.duration]);
  useEffect(()=>{const id=window.setTimeout(()=>{localStorage.setItem(STORE,JSON.stringify(project));setStatus('Autosaved');},700);return()=>clearTimeout(id);},[project]);
  const save=()=>{localStorage.setItem(STORE,JSON.stringify(project));setStatus('Project saved in this browser');};
  const exportProject=()=>{const blob=new Blob([JSON.stringify(project,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`${project.name.replace(/[^a-z0-9-_]/gi,'-')}.tms.json`;a.click();URL.revokeObjectURL(url);};
  const importProject=(file?:File)=>{if(!file)return;const reader=new FileReader();reader.onload=()=>{try{const data=JSON.parse(String(reader.result)) as Project;if(!Array.isArray(data.layers)||!data.width||!data.height)throw new Error('Not a Tanvir Motion project');setProject(data);setSelected(data.layers[0]?.id||null);setTime(0);setStatus('Project imported');}catch(e){alert(e instanceof Error?e.message:'Could not import project');}};reader.readAsText(file);};
  const pointer=(e:PointerEvent<HTMLCanvasElement>)=>{const r=e.currentTarget.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H};};
  const down=(e:PointerEvent<HTMLCanvasElement>)=>{const p=pointer(e);const hit=[...project.layers].reverse().find(l=>l.visible&&!l.locked&&time>=l.start&&time<=l.start+l.duration&&p.x>=l.x&&p.x<=l.x+l.w&&p.y>=l.y&&p.y<=l.y+l.h);if(hit){setSelected(hit.id);dragRef.current={id:hit.id,x:p.x,y:p.y,lx:hit.x,ly:hit.y};e.currentTarget.setPointerCapture(e.pointerId);}else setSelected(null);};
  const move=(e:PointerEvent<HTMLCanvasElement>)=>{if(!dragRef.current)return;const p=pointer(e),d=dragRef.current;updateLayer(d.id,{x:Math.round(d.lx+p.x-d.x),y:Math.round(d.ly+p.y-d.y)});};
  const up=()=>{dragRef.current=null;};
  const duration=project.duration;
  const layersByTop=useMemo(()=>[...project.layers].reverse(),[project.layers]);
  return <div className="app-shell">
    <header className="topbar">
      <div className="brand"><div className="brand-mark"><Film size={18}/></div><div><strong>TANVIR <span>MOTION</span></strong><small>STUDIO / 2D EDITOR</small></div></div>
      <div className="project-name"><input value={project.name} onChange={e=>setProject(p=>({...p,name:e.target.value}))} aria-label="Project name"/><span className="saved-dot"/></div>
      <div className="toolbar-actions">
        <button className="tool-button" onClick={()=>setCodeProjectOpen(true)}><Code2 size={15}/> Import Code</button>
        <button className="tool-button" onClick={save}><Save size={15}/> Save</button>
        <button className="tool-button" onClick={()=>fileRef.current?.click()}><FolderOpen size={15}/> Open</button>
        <button className="tool-button" onClick={exportProject}><ArrowDownToLine size={15}/> Export project</button>
        <button className="primary-button" onClick={()=>setPlaying(v=>!v)}>{playing?<Pause size={15}/>:<Play size={15}/>} {playing?'Pause':'Preview'}</button>
      </div>
      <input ref={fileRef} type="file" accept=".json,.tms.json,application/json" hidden onChange={e=>importProject(e.target.files?.[0])}/>
    </header>
    <main className="workspace">
      <aside className="left-panel">
        <div className="panel-tabs"><button className={panel==='assets'?'active':''} onClick={()=>setPanel('assets')}><FolderOpen size={14}/> Assets</button><button className={panel==='layers'?'active':''} onClick={()=>setPanel('layers')}><Layers size={14}/> Layers</button></div>
        {panel==='assets'?<div className="asset-content"><div className="panel-heading">CREATE OBJECT</div><button className="asset-button" onClick={()=>addLayer('text')}><Type/><span><b>Text</b><small>Add typography</small></span><Plus size={14}/></button><button className="asset-button" onClick={()=>addLayer('rect')}><Square/><span><b>Rectangle</b><small>Add a shape</small></span><Plus size={14}/></button><button className="asset-button" onClick={()=>addLayer('circle')}><Circle/><span><b>Ellipse</b><small>Add a circle</small></span><Plus size={14}/></button><div className="panel-heading space-top">IMPORT</div><div className="asset-note">Image and video importing will be added as a dedicated media workflow after the core editing foundation.</div></div>:<div className="layer-list"><div className="panel-heading">COMPOSITION LAYERS <span>{project.layers.length}</span></div>{layersByTop.map(l=><div key={l.id} className={'layer-row '+(selected===l.id?'chosen':'')} onClick={()=>setSelected(l.id)}><button title={l.visible?'Hide layer':'Show layer'} onClick={e=>{e.stopPropagation();updateLayer(l.id,{visible:!l.visible});}}>{l.visible?<Eye size={14}/>:<EyeOff size={14}/>}</button><span className="layer-kind">{l.kind==='text'?<Type size={14}/>:l.kind==='rect'?<Square size={13}/>:<Circle size={13}/>}</span><span className="layer-name">{l.name}</span><button title={l.locked?'Unlock':'Lock'} onClick={e=>{e.stopPropagation();updateLayer(l.id,{locked:!l.locked});}}>{l.locked?'🔒':'·'}</button></div>)}</div>}
        <div className="left-footer"><span className="online-dot"/> Local project workspace</div>
      </aside>
      <section className="center-panel">
        <div className="viewer-toolbar"><div className="viewer-label"><span className="live-dot"/> COMPOSITION <span className="muted">/ MAIN SCENE</span></div><div className="viewer-tools"><button title="Toggle grid" className={grid?'selected':''} onClick={()=>setGrid(v=>!v)}><Grid3X3 size={15}/></button><span className="divider-v"/><button onClick={()=>setZoom(z=>Math.max(25,z-10))} title="Zoom out"><ZoomOut size={15}/></button><span className="zoom-value">{zoom}%</span><button onClick={()=>setZoom(z=>Math.min(100,z+10))} title="Zoom in"><ZoomIn size={15}/></button><button title="Fit composition" onClick={()=>setZoom(62)}><Maximize2 size={14}/></button></div></div>
        <div className="stage-wrap"><div className="stage" style={{width:`${zoom}%`}}><canvas ref={canvasRef} width={W} height={H} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}/></div></div>
        <div className="viewer-status"><span>{W} × {H} · {project.fps} FPS</span><span>{selectedLayer?selectedLayer.name:'No selection'}</span><span>{time.toFixed(2)}s / {duration.toFixed(2)}s</span></div>
      </section>
      <aside className="right-panel"><div className="right-heading"><span><Settings2 size={15}/> PROPERTIES</span><ChevronDown size={14}/></div>{selectedLayer?<><div className="selected-title"><span className="selection-icon">{selectedLayer.kind==='text'?<Type size={16}/>:selectedLayer.kind==='rect'?<Square size={15}/>:<Circle size={15}/>}</span><div><b>{selectedLayer.name}</b><small>{selectedLayer.kind.toUpperCase()} LAYER</small></div></div><div className="property-section"><div className="section-title">TRANSFORM</div><div className="property-grid">{([['X','x'],['Y','y'],['W','w'],['H','h'],['ROT','rotation'],['OPACITY','opacity']] as const).map(([label,key])=><label key={key}><span>{label}</span><input type="number" step={key==='opacity'?.05:1} value={selectedLayer[key]} onChange={e=>updateLayer(selectedLayer.id,{[key]:Number(e.target.value)} as Partial<Layer>)}/></label>)}</div></div><div className="property-section"><div className="section-title">APPEARANCE</div><label className="color-field"><span>Fill color</span><input type="color" value={selectedLayer.fill} onChange={e=>updateLayer(selectedLayer.id,{fill:e.target.value})}/><code>{selectedLayer.fill}</code></label>{selectedLayer.kind==='text'&&<><label className="stack-field"><span>Text content</span><textarea value={selectedLayer.text||''} rows={3} onChange={e=>updateLayer(selectedLayer.id,{text:e.target.value})}/></label><label className="stack-field"><span>Font size</span><input type="number" min="8" max="240" value={selectedLayer.fontSize||48} onChange={e=>updateLayer(selectedLayer.id,{fontSize:Number(e.target.value)})}/></label></>}</div><div className="property-section"><div className="section-title">TIMING</div><div className="property-grid"><label><span>START (S)</span><input type="number" min="0" step=".1" value={selectedLayer.start} onChange={e=>updateLayer(selectedLayer.id,{start:Number(e.target.value)})}/></label><label><span>DURATION (S)</span><input type="number" min=".1" step=".1" value={selectedLayer.duration} onChange={e=>updateLayer(selectedLayer.id,{duration:Number(e.target.value)})}/></label></div></div><div className="property-actions"><button onClick={()=>{const clone={...selectedLayer,id:uid(),name:selectedLayer.name+' copy',x:selectedLayer.x+24,y:selectedLayer.y+24};setProject(p=>({...p,layers:[...p.layers,clone]}));setSelected(clone.id);}}><Copy size={14}/> Duplicate</button><button className="danger" onClick={()=>{setProject(p=>({...p,layers:p.layers.filter(l=>l.id!==selectedLayer.id)}));setSelected(null);}}><Trash2 size={14}/> Delete</button></div></>:<div className="empty-inspector"><MousePointer2 size={25}/><b>Nothing selected</b><span>Select an object on the canvas or choose a layer to edit its properties.</span></div>}</aside>
    </main>
    <section className="timeline-panel"><div className="timeline-top"><div className="timeline-title"><span><Film size={15}/> TIMELINE</span><small>SCENE 01</small></div><div className="transport"><button onClick={()=>{setPlaying(false);setTime(0);}} title="Go to start">|◀</button><button className="play-control" onClick={()=>setPlaying(v=>!v)}>{playing?<Pause size={15}/>:<Play size={15}/>}</button><button onClick={()=>{setPlaying(false);setTime(duration);}} title="Go to end">▶|</button><span className="time-readout">{time.toFixed(2)}s</span></div><div className="timeline-actions"><button onClick={()=>setProject(p=>({...p,duration:Math.max(1,p.duration-1)}))}><Minus size={14}/></button><button onClick={()=>setProject(p=>({...p,duration:p.duration+1}))}><Plus size={14}/></button><button onClick={()=>addLayer('text')}><Type size={14}/> Add text</button></div></div>
      <div className="timeline-body"><div className="track-labels"><div className="ruler-spacer">TRACKS</div>{layersByTop.map(l=><div key={l.id} className={'track-label '+(selected===l.id?'chosen':'')} onClick={()=>setSelected(l.id)}><span className="track-color" style={{background:l.fill}}/><span>{l.name}</span><small>{l.locked?'LOCK':'2D'}</small></div>)}</div><div className="tracks-scroll"><div className="ruler" style={{width:`${Math.max(100,duration*80)}px`}}>{Array.from({length:Math.ceil(duration)+1},(_,i)=><div key={i} className="ruler-mark" style={{left:`${i*80}px`}}><span>{i}s</span></div>)}</div><div className="tracks-area" style={{width:`${Math.max(100,duration*80)}px`}} onPointerDown={e=>{const r=e.currentTarget.getBoundingClientRect();setTime(Math.max(0,Math.min(duration,(e.clientX-r.left+e.currentTarget.scrollLeft)/80)));}}>{layersByTop.map(l=><div key={l.id} className="track-lane"><div className={'clip '+(selected===l.id?'active':'')} style={{left:`${l.start*80}px`,width:`${Math.max(18,l.duration*80)}px`,opacity:l.visible?1:.35}} onPointerDown={e=>{e.stopPropagation();setSelected(l.id);}}><span>{l.name}</span><i/></div></div>)}<div className="playhead" style={{left:`${time*80}px`}}><div/></div></div></div></div><div className="timeline-bottom"><span>{status}</span><span>{project.layers.length} layers · {duration}s duration</span></div>
    </section>
    {codeProjectOpen && <CodeProject onClose={()=>setCodeProjectOpen(false)}/>}
    <footer className="statusbar"><span><span className="online-dot"/> READY</span><span>Tanvir Motion Studio <b>0.1.0</b></span><span>LOCAL WORKSPACE · AUTOSAVE ON</span></footer>
  </div>;
}