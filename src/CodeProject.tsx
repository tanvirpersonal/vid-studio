import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Code2, Download, FileCode2, FolderOpen, RefreshCw, X, Sparkles } from 'lucide-react';
import ProjectCreator, { type ProjectFile } from './ProjectCreator';

type SourceFile = { name: string; text: string; type: string };
type HostedProject = { id: string; name: string; path: string; manifest?: string; entry?: string; description?: string };
type Props = { onClose?: () => void };

const bridge = `<script>
(() => {
  const report = (kind, message, detail) => {
    try { parent.postMessage({ __tmsPreview: true, kind, message: String(message || ''), detail: String(detail || ''), at: performance.now() / 1000, href: location.href }, '*'); } catch {}
  };
  addEventListener('error', e => report('error', e.message || 'Runtime error', (e.filename || '') + ':' + (e.lineno || 0) + ':' + (e.colno || 0) + (e.error && e.error.stack ? '\\n' + e.error.stack : '')));
  addEventListener('unhandledrejection', e => report('rejection', e.reason && e.reason.message || e.reason || 'Unhandled promise rejection', e.reason && e.reason.stack || ''));
  const oldError = console.error.bind(console);
  console.error = (...args) => { report('console', args.map(x => typeof x === 'string' ? x : (() => { try { return JSON.stringify(x); } catch { return String(x); } })()).join(' '), 'console.error'); oldError(...args); };
  addEventListener('load', () => report('ready', 'Preview loaded', ''));
})();
</script>`;

async function readFile(file: File): Promise<SourceFile> {
  if (file.type.startsWith('image/') || file.type.startsWith('audio/') || file.type.startsWith('video/') || /\.(woff2?|ttf|otf)$/i.test(file.name)) {
    const data = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = () => reject(reader.error); reader.readAsDataURL(file);
    });
    return { name: file.webkitRelativePath || file.name, text: data, type: file.type || 'application/octet-stream' };
  }
  return { name: file.webkitRelativePath || file.name, text: await file.text(), type: file.type || 'text/plain' };
}

const isExternal = (path: string) => /^(https?:|data:|blob:|#|javascript:|mailto:|\/\/)/i.test(path);
const dirOf = (path: string) => path.includes('/') ? path.slice(0, path.lastIndexOf('/') + 1) : '';

// Resolve a relative reference against a base directory ("src/" + "../assets/a.png" -> "assets/a.png").
function resolvePath(baseDir: string, ref: string) {
  const clean = ref.split(/[?#]/)[0];
  const parts = (clean.startsWith('/') ? clean : baseDir + clean).split('/');
  const out: string[] = [];
  for (const part of parts) {
    if (!part || part === '.') continue;
    if (part === '..') out.pop(); else out.push(part);
  }
  return out.join('/');
}

function makePreview(entry: SourceFile, files: SourceFile[]) {
  let html = entry.text;
  const byPath = new Map(files.map(f => [f.name, f]));
  const byBase = new Map<string, SourceFile[]>();
  for (const f of files) { const base = f.name.split('/').pop() || f.name; byBase.set(base, [...(byBase.get(base) || []), f]); }
  // Exact relative path first; fall back to basename only when it is unambiguous (loose-file imports have no folders).
  const find = (baseDir: string, ref: string) => {
    if (isExternal(ref)) return undefined;
    let decoded = ref; try { decoded = decodeURI(ref); } catch { /* keep raw */ }
    const exact = byPath.get(resolvePath(baseDir, decoded));
    if (exact) return exact;
    const same = byBase.get(decoded.split(/[?#]/)[0].split('/').pop() || '');
    return same && same.length === 1 ? same[0] : undefined;
  };
  const entryDir = dirOf(entry.name);
  // Inline CSS url(...) assets relative to the stylesheet's own folder.
  const inlineCssUrls = (css: string, baseDir: string) => css.replace(/url\(\s*(["']?)([^"')]+)\1\s*\)/gi, (match, quote, ref) => {
    const file = find(baseDir, ref.trim()); return file && file.text.startsWith('data:') ? 'url(' + quote + file.text + quote + ')' : match;
  });
  // A literal "</script" inside inlined JS would end the tag early.
  const safeScript = (js: string) => js.replace(/<\/script/gi, '<\\/script');
  html = html.replace(/<link\b[^>]*>/gi, tag => {
    if (!/\brel=(["']?)stylesheet\1/i.test(tag)) return tag;
    const href = /\bhref=(["'])([^"']+)\1/i.exec(tag)?.[2];
    const file = href ? find(entryDir, href) : undefined;
    return file && !file.text.startsWith('data:') ? '<style data-tms-src="' + file.name + '">\n' + inlineCssUrls(file.text, dirOf(file.name)).replace(/<\/style/gi, '<\\/style') + '\n</style>' : tag;
  });
  html = html.replace(/<style\b([^>]*)>([\s\S]*?)<\/style>/gi, (_tag, attrs, css) => '<style' + attrs + '>' + inlineCssUrls(css, entryDir) + '</style>');
  const deferredScripts: string[] = [];
  html = html.replace(/<script\b([^>]*?)\ssrc=(["'])([^"']+)\2([^>]*)>\s*<\/script>/gi, (tag, before, _quote, path, after) => {
    const file = find(entryDir, path);
    if (!file || file.text.startsWith('data:')) return tag;
    // Keep type="module" etc. Inline scripts ignore defer, so deferred scripts move to the end of <body> (same order).
    const raw = ' ' + before + ' ' + after;
    const attrs = raw.replace(/\s(defer|async)(=(["'])[^"']*\3)?/gi, '').trim();
    const inline = '<script' + (attrs ? ' ' + attrs : '') + ' data-tms-src="' + file.name + '">\n' + safeScript(file.text) + '\n</scr' + 'ipt>';
    if (/\sdefer\b/i.test(raw) && !/type=(["'])module\1/i.test(attrs)) { deferredScripts.push(inline); return ''; }
    return inline;
  });
  if (deferredScripts.length) {
    const tail = deferredScripts.join('\n');
    html = /<\/body>/i.test(html) ? html.replace(/<\/body>(?![\s\S]*<\/body>)/i, () => tail + '\n</body>') : html + tail;
  }
  html = html.replace(/\b(src|href|poster)=(["'])([^"']+)\2/gi, (attr, key, quote, path) => {
    const file = find(entryDir, path); return file && file.text.startsWith('data:') ? key + '=' + quote + file.text + quote : attr;
  });
  if (/<head[^>]*>/i.test(html)) html = html.replace(/<head[^>]*>/i, match => match + bridge);
  else html = bridge + html;
  return html;
}

export default function CodeProject({ onClose }: Props = {}) {
  const [files, setFiles] = useState<SourceFile[]>([]);
  const [active, setActive] = useState('');
  const [entry, setEntry] = useState('');
  const [source, setSource] = useState('');
  const [preview, setPreview] = useState('');
  const [diagnostics, setDiagnostics] = useState<{kind:string;message:string;detail:string;at:number}[]>([]);
  const [tab, setTab] = useState<'preview'|'code'|'issues'>('preview');
  const [projectCreatorOpen, setProjectCreatorOpen] = useState(false);
  const [hostedProjects, setHostedProjects] = useState<HostedProject[]>([]);
  const [hostedOpen, setHostedOpen] = useState(false);
  const [hostedLoading, setHostedLoading] = useState(false);
  const [saveProjectFiles, setSaveProjectFiles] = useState<((files: ProjectFile[]) => Promise<void>) | null>(null);
  const [status, setStatus] = useState('Import an HTML animation project to begin');
  const inputRef = useRef<HTMLInputElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [previewRun, setPreviewRun] = useState(0);
  // Bump a run counter so the iframe remounts even when the generated HTML is identical.
  const showPreview = (html: string) => { setPreview(html); setPreviewRun(n => n + 1); };
  const currentFiles = useMemo(() => files.map(f => f.name === active ? {...f, text: source} : f), [files, active, source]);


  const hostedUrl = (path: string) => new URL(path.replace(/^\/+/, ''), document.baseURI).toString();

  const browseHostedProjects = async () => {
    setHostedLoading(true);
    try {
      const response = await fetch(hostedUrl('projects/index.json'), { cache: 'no-cache' });
      if (!response.ok) throw new Error('Hosted project catalog not found (' + response.status + '). Deploy the latest repository version first.');
      const data = await response.json();
      const projects = Array.isArray(data.projects) ? data.projects : [];
      setHostedProjects(projects);
      setHostedOpen(true);
      setStatus('Found ' + projects.length + ' hosted project(s)');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Could not load hosted projects');
    } finally { setHostedLoading(false); }
  };

  const openHostedProject = async (project: HostedProject) => {
    setHostedLoading(true);
    setStatus('Loading hosted project · ' + project.name);
    try {
      const base = 'projects/' + project.path.replace(/^\/+|\/+$/g, '') + '/';
      const manifestResponse = await fetch(hostedUrl(base + (project.manifest || 'project.json')), { cache: 'no-cache' });
      if (!manifestResponse.ok) throw new Error('Could not fetch project.json (' + manifestResponse.status + ')');
      const manifest = await manifestResponse.json();
      const entryName = typeof manifest.entry === 'string' ? manifest.entry : project.entry;
      if (!entryName) throw new Error('Hosted project manifest has no entry HTML path.');
      const paths: string[] = Array.isArray(manifest.files) ? manifest.files.filter((p: unknown): p is string => typeof p === 'string') : [entryName];
      if (!paths.includes(entryName)) paths.unshift(entryName);
      const loaded = await Promise.all(paths.map(async (path): Promise<SourceFile> => {
        const urlPath = base + path.split('/').map(encodeURIComponent).join('/');
        const response = await fetch(hostedUrl(urlPath), { cache: 'no-cache' });
        if (!response.ok) throw new Error('Could not load ' + path + ' (' + response.status + ')');
        const blob = await response.blob();
        const type = blob.type || (/\.css$/i.test(path) ? 'text/css' : /\.js$/i.test(path) ? 'text/javascript' : /\.html?$/i.test(path) ? 'text/html' : 'text/plain');
        if (/\.(png|jpe?g|webp|gif|svg|mp3|wav|ogg|mp4|webm|woff2?|ttf|otf)$/i.test(path)) {
          const dataUrl = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = () => reject(reader.error); reader.readAsDataURL(blob);
          });
          return { name: path, text: dataUrl, type };
        }
        return { name: path, text: await blob.text(), type };
      }));
      const html = loaded.find(file => file.name === entryName);
      if (!html) throw new Error('Entry HTML was not included in the hosted project files.');
      setFiles(loaded); setEntry(entryName); setActive(entryName); setSource(html.text);
      setSaveProjectFiles(null); showPreview(makePreview(html, loaded)); setDiagnostics([]);
      setTab('preview'); setHostedOpen(false);
      setStatus('Loaded hosted project · ' + project.name + ' · source is read-only');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Hosted project load failed');
    } finally { setHostedLoading(false); }
  };

  const importFiles = async (list: FileList | null) => {
    if (!list?.length) return;
    try {
      const loaded = await Promise.all(Array.from(list).map(readFile));
      const html = loaded.find(f => /\.html?$/i.test(f.name));
      if (!html) throw new Error('No HTML entry file found. Select your .html file and its companion assets together.');
      setSaveProjectFiles(null); setFiles(loaded); setEntry(html.name); setActive(html.name); setSource(html.text); setDiagnostics([]);
      showPreview(makePreview(html, loaded)); setTab('preview');
      setStatus('Imported ' + loaded.length + ' files · ' + html.name);
    } catch (error) { setStatus(error instanceof Error ? error.message : 'Import failed'); }
  };

  const openLocalProject = async () => {
    try {
      const picker = (window as any).showDirectoryPicker;
      if (!picker) throw new Error('Local project folders require Chrome or Edge desktop.');
      const folder = await picker({ mode: 'readwrite' });
      const loaded: SourceFile[] = [];
      const walk = async (dir: any, prefix = '') => {
        for await (const handle of dir.values()) {
          if (handle.kind === 'directory') {
            // Skip VCS/dependency/build folders so picking a large folder does not hang the browser.
            if (/^(\.git|node_modules|dist|\.cache)$/.test(handle.name)) continue;
            await walk(handle, prefix + handle.name + '/');
          }
          else {
            const file = await handle.getFile();
            const item = await readFile(file);
            loaded.push({ ...item, name: prefix + handle.name });
          }
        }
      };
      await walk(folder);
      const manifest = loaded.find(file => file.name === 'project.json');
      let meta: { entry?: unknown } | null = null;
      if (manifest) { try { meta = JSON.parse(manifest.text); } catch { throw new Error('project.json is not valid JSON — fix it or remove it.'); } }
      const requestedEntry = typeof meta?.entry === 'string' ? meta.entry : '';
      const html = loaded.find(file => file.name === requestedEntry) || loaded.find(file => /\.html?$/i.test(file.name));
      if (!html) throw new Error('No HTML entry file found in the selected project folder.');
      const saveFiles = async (updated: ProjectFile[]) => {
        for (const file of updated) {
          if (file.text.startsWith('data:')) continue;
          const parts = file.name.split('/'); let dir = folder;
          for (const part of parts.slice(0, -1)) dir = await dir.getDirectoryHandle(part, { create: true });
          const handle = await dir.getFileHandle(parts[parts.length - 1], { create: true });
          const writable = await handle.createWritable(); await writable.write(file.text); await writable.close();
        }
      };
      setFiles(loaded); setEntry(html.name); setActive(html.name); setSource(html.text);
      setSaveProjectFiles(() => saveFiles); showPreview(makePreview(html, loaded));
      setDiagnostics([]); setTab('preview'); setStatus('Opened local project folder · ' + folder.name);
    } catch (error) {
      if ((error as Error)?.name !== 'AbortError') setStatus(error instanceof Error ? error.message : 'Could not open local project');
    }
  };

  const changeSource = (value: string) => {
    setSource(value);
    setFiles(old => old.map(file => file.name === active ? { ...file, text: value } : file));
  };

  const reload = async () => {
    const updated = currentFiles.map(f => f.name === entry ? {...f, text: source} : f);
    const html = updated.find(f => f.name === entry);
    if (!html) return;
    try {
      if (saveProjectFiles) await saveProjectFiles(updated as ProjectFile[]);
      setFiles(updated); showPreview(makePreview(html, updated)); setDiagnostics([]);
      setStatus(saveProjectFiles ? 'Changes saved to repository project folder · preview refreshed' : 'Preview refreshed from current source');
    } catch (error) { setStatus('Save failed: ' + (error instanceof Error ? error.message : 'Unable to write project files')); }
  };

  const onMessage = (event: MessageEvent) => {
    if (event.source !== frameRef.current?.contentWindow) return;
    const data = event.data;
    if (!data || data.__tmsPreview !== true || typeof data.message !== 'string') return;
    if (data.kind === 'ready') setStatus('Preview running · ' + entry);
    else setDiagnostics(old => [...old, { kind: String(data.kind || 'error'), message: data.message.slice(0, 2000), detail: String(data.detail || '').slice(0, 5000), at: Number(data.at) || 0 }].slice(-100));
  };

  const download = () => {
    const html = currentFiles.find(f => f.name === entry);
    if (!html) return;
    const blob = new Blob([html.text], { type: 'text/html' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a');
    a.href = url; a.download = html.name.split('/').pop() || 'animation.html'; a.click(); URL.revokeObjectURL(url);
  };

  return <div className="code-project-backdrop">
    <section className="code-project-window">
      <header className="code-project-head">
        <div className="code-project-brand"><span><Code2 size={17}/></span><div><b>TANVIR MOTION STUDIO</b><small>CODE-BASED VIDEO EDITOR · HTML / CSS / JS</small></div></div>
        <div className="code-project-actions">
          <button onClick={() => setProjectCreatorOpen(true)}><Sparkles size={14}/> New AI project</button>
          <button onClick={() => void openLocalProject()}><FolderOpen size={14}/> Open local repo folder</button>
          <button onClick={() => inputRef.current?.click()}><FolderOpen size={14}/> Import animation project</button>
          <button onClick={() => void reload()} disabled={!entry}><RefreshCw size={14}/> {saveProjectFiles ? 'Save & reload' : 'Reload preview'}</button>
          <button onClick={download} disabled={!entry}><Download size={14}/> Export entry HTML</button>
          {onClose && <button className="close-code-project" onClick={onClose} aria-label="Close"><X size={17}/></button>}
        </div>
        <input ref={inputRef} type="file" multiple hidden accept=".html,.htm,.css,.js,.mjs,.json,.svg,.png,.jpg,.jpeg,.webp,.gif,.mp3,.wav,.ogg,.mp4,.webm,.woff,.woff2,.ttf,.otf" onChange={e => { void importFiles(e.target.files); e.currentTarget.value = ''; }}/>
      </header>
      {hostedOpen && <div className="hosted-project-overlay"><section className="hosted-project-panel"><header><div><b>HOSTED VIDEO PROJECTS</b><small>LOAD PROJECTS DIRECTLY FROM THIS WEBSITE</small></div><button onClick={() => setHostedOpen(false)} aria-label="Close"><X size={17}/></button></header><div className="hosted-project-list">{hostedProjects.length ? hostedProjects.map(project => <button key={project.id} onClick={() => void openHostedProject(project)} disabled={hostedLoading}><span><b>{project.name}</b><small>{project.description || project.path}</small></span><em>LOAD PROJECT →</em></button>) : <p>No hosted projects are listed in projects/index.json.</p>}</div></section></div>}
      <div className="code-project-subbar"><span className="code-project-status"><i/> {status}</span><span className="code-project-subbar-actions"><button onClick={() => void browseHostedProjects()} disabled={hostedLoading}><FolderOpen size={13}/> {hostedLoading ? "Loading hosted projects…" : "Browse Hosted Projects"}</button><span>{files.length} source files · isolated preview</span></span></div>
      <div className="code-project-main">
        <aside className="code-file-list"><div className="code-section-label">PROJECT FILES</div>{files.map(file => <button key={file.name} className={active===file.name?'active':''} onClick={() => { setActive(file.name); setSource(file.text); setTab('code'); }}><FileCode2 size={14}/><span title={file.name}>{file.name}</span></button>)}{!files.length && <p>Select the HTML file plus any local CSS, JS and media files.</p>}</aside>
        <div className="code-project-content">
          <nav className="code-project-tabs"><button className={tab==='preview'?'active':''} onClick={()=>setTab('preview')}>LIVE PREVIEW</button><button className={tab==='code'?'active':''} onClick={()=>setTab('code')}>SOURCE EDITOR</button><button className={tab==='issues'?'active':''} onClick={()=>setTab('issues')}>DIAGNOSTICS {diagnostics.length>0 && <em>{diagnostics.length}</em>}</button></nav>
          {tab==='preview' && <div className="code-preview-wrap">{preview ? <iframe key={previewRun} ref={frameRef} title="Isolated animation preview" sandbox="allow-scripts" srcDoc={preview} onLoad={() => setStatus(old => old.startsWith('Preview running') ? old : 'Preview frame loaded · waiting for animation')}/> : <div className="code-empty"><Code2 size={34}/><b>Your animation preview appears here</b><span>Import an HTML file and its companion assets to run the animation in an isolated frame.</span><button onClick={()=>inputRef.current?.click()}>Choose project files</button></div>}</div>}
          {tab==='code' && <div className="code-editor-wrap"><div className="code-editor-toolbar"><span>{active || 'No source selected'}</span><button onClick={() => void reload()} disabled={!entry}>{saveProjectFiles ? 'Save changes & reload' : 'Apply changes & reload'}</button></div><textarea spellCheck={false} value={source} onChange={e=>changeSource(e.target.value)} placeholder="Choose a source file from Project Files..."/></div>}
          {tab==='issues' && <div className="diagnostics-wrap">{diagnostics.length ? [...diagnostics].reverse().map((d,i)=><article className="diagnostic-item" key={i}><div><AlertTriangle size={14}/><b>{d.kind.toUpperCase()}</b><time>{d.at.toFixed(2)}s</time></div><p>{d.message}</p>{d.detail && <pre>{d.detail}</pre>}</article>) : <div className="code-empty"><b>No preview errors captured</b><span>Runtime errors, rejected promises and console errors from the iframe will appear here.</span></div>}</div>}
        </div>
      </div>
      <footer className="code-project-foot"><span>Imported code runs in a sandboxed iframe, separate from the Studio interface.</span><span>{entry ? 'Entry: '+entry : 'No project loaded'}</span></footer>
    </section>
    {projectCreatorOpen && <ProjectCreator onClose={() => setProjectCreatorOpen(false)} onCreated={(created: ProjectFile[], entryName: string, projectName: string, saveFiles: (files: ProjectFile[]) => Promise<void>) => { setSaveProjectFiles(() => saveFiles); const loaded = created as SourceFile[]; setFiles(loaded); setEntry(entryName); setActive(entryName); setSource(loaded.find(f => f.name === entryName)?.text || ''); showPreview(makePreview(loaded.find(f => f.name === entryName)!, loaded)); setDiagnostics([]); setTab('preview'); setStatus('Created project · ' + projectName + ' · saved in selected repository/projects'); setProjectCreatorOpen(false); }}/>} 
    <MessageListener onMessage={onMessage}/>
  </div>;
}

function MessageListener({ onMessage }: { onMessage: (event: MessageEvent) => void }) {
  useEffect(() => { window.addEventListener('message', onMessage); return () => window.removeEventListener('message', onMessage); }, [onMessage]);
  return null;
}
