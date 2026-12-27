'use client';
import Image from 'next/image';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Activity, ArrowUpRight, Check, Copy, Cpu, Download, ExternalLink, FileText, Folder,
  GitBranch, Lock, Network, Play, Plug, Repeat, Search, Send, Shield, Star, Terminal, X,
} from 'lucide-react';
import { EMAIL, LINKS, STATS, MARQUEE, LAYERS, PROJECTS, PROJECT_FILTERS, DEMOS, JOURNEY } from '@/content/data';
import { CREDLY_BADGES, CREDLY_FILTERS, CREDLY_PROFILE_URL, MS_LEARN, type CredlyBadge } from '@/content/credentials';
import OpsSimulation from './components/OpsSimulation';
import { VerifiedCredentials } from './components/CredentialShowcase';
import CinematicStory from './components/CinematicStory';
import ModeSelector, { type Mode } from './components/ModeSelector';
import WorldJourney from './components/WorldJourney';
import { CharacterPose, NLogoChip } from './components/Character';
import NexusCompanion from './components/NexusCompanion';


/* Credly badge image with 340px -> 128px fallback */
function BadgeImg({ badge, size = 96 }: { badge: CredlyBadge; size?: number }) {
  const [src, setSrc] = useState(badge.imageUrl);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={`${badge.name} badge issued by ${badge.issuer}`} width={size} height={size}
      loading="lazy" decoding="async"
      onError={() => { if (src !== badge.imageFallbackUrl) setSrc(badge.imageFallbackUrl); }} />
  );
}

/* ================= modules ================= */
type ModuleId = 'identity' | 'system' | 'work' | 'journey' | 'security' | 'lab' | 'connect';
const MODULES: { id: ModuleId; file: string; label: string; icon: typeof Terminal }[] = [
  { id: 'identity', file: 'whoami.ts', label: 'Identity', icon: Terminal },
  { id: 'system', file: 'system.architecture', label: 'System', icon: Network },
  { id: 'work', file: 'work/repos', label: 'Work', icon: Folder },
  { id: 'journey', file: 'journey.git', label: 'Journey', icon: GitBranch },
  { id: 'security', file: 'security.soc', label: 'Security', icon: Shield },
  { id: 'lab', file: 'lab.ai', label: 'AI Lab', icon: Cpu },
  { id: 'connect', file: 'contact.api', label: 'Connect', icon: Plug },
];

/* ================= effects ================= */
function NeuralCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current; if (!canvas) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, raf = 0;
    const mouse = { x: -9999, y: -9999 };
    type N = { x: number; y: number; vx: number; vy: number };
    let nodes: N[] = [];
    const resize = () => {
      w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight;
      const count = Math.min(85, Math.floor((w * h) / 22000));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - .5) * .32, vy: (Math.random() - .5) * .32,
      }));
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const n of nodes) {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;
        const dx = n.x - mouse.x, dy = n.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 130 && d > 0) { n.x += (dx / d) * .7; n.y += (dy / d) * .7; }
      }
      for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 150) {
          ctx.strokeStyle = `rgba(57,201,90,${(1 - d / 150) * .20})`; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      for (const n of nodes) {
        ctx.fillStyle = 'rgba(57,201,90,.65)';
        ctx.beginPath(); ctx.arc(n.x, n.y, 1.5, 0, Math.PI * 2); ctx.fill();
      }
      if (!reduced) raf = requestAnimationFrame(draw);
    };
    const onMove = (e: MouseEvent) => { mouse.x = e.clientX; mouse.y = e.clientY; };
    resize(); draw();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMove);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); window.removeEventListener('mousemove', onMove); };
  }, []);
  return <canvas ref={ref} className="neural" aria-hidden="true" />;
}

const GLYPHS = '!<>-_\\/[]{}—=+*^?#01';
function Scramble({ text }: { text: string }) {
  const [out, setOut] = useState(text);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setOut(text); return; }
    let frame = 0; const total = 26;
    const id = setInterval(() => {
      frame++;
      const solved = Math.floor((frame / total) * text.length);
      setOut(text.split('').map((c, i) => (i < solved || c === ' ' ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])).join(''));
      if (frame >= total) { setOut(text); clearInterval(id); }
    }, 34);
    return () => clearInterval(id);
  }, [text]);
  return <span>{out}</span>;
}

function Counter({ value, suffix }: { value: number; suffix: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(value); return; }
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / 1300);
      setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <span>{n}{suffix}</span>;
}

function DubaiClock() {
  const [time, setTime] = useState('');
  useEffect(() => {
    const f = () => setTime(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dubai', hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date()));
    f(); const id = setInterval(f, 1000); return () => clearInterval(id);
  }, []);
  return <span suppressHydrationWarning>{time || '--:--:--'}</span>;
}

/* ================= terminal ================= */
function IdentityTerminal() {
  const [phase, setPhase] = useState(0); // 0 typing cmd, 1 json, 2 typing cmd2, 3 done
  const [typed, setTyped] = useState('');
  const cmd1 = 'whoami --verbose';
  const cmd2 = 'cat anand.json';
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setPhase(3); setTyped(cmd2); return; }
    let i = 0; const timers: ReturnType<typeof setTimeout>[] = [];
    const type1 = setInterval(() => {
      i++; setTyped(cmd1.slice(0, i));
      if (i >= cmd1.length) {
        clearInterval(type1);
        timers.push(setTimeout(() => setPhase(1), 320));
        timers.push(setTimeout(() => {
          setPhase(2); setTyped(''); let j = 0;
          const type2 = setInterval(() => {
            j++; setTyped(cmd2.slice(0, j));
            if (j >= cmd2.length) { clearInterval(type2); timers.push(setTimeout(() => setPhase(3), 300)); }
          }, 55);
          timers.push(type2 as unknown as ReturnType<typeof setTimeout>);
        }, 1250));
      }
    }, 55);
    return () => { clearInterval(type1); timers.forEach(clearTimeout); };
  }, []);
  const J = ({ k, v, last }: { k: string; v: React.ReactNode; last?: boolean }) => (
    <div>{'  '}<span className="k">"{k}"</span><span className="p">: </span>{v}{last ? '' : <span className="p">,</span>}</div>
  );
  return (
    <div className="panel terminal" role="img" aria-label="Terminal showing Anand George profile as JSON">
      <div className="panel-head">
        <span className="dots"><i style={{ background: '#A31C1B' }} /><i style={{ background: '#e5c07b' }} /><i style={{ background: '#39C95A' }} /></span>
        anand@agm-dev: ~/identity <span className="spacer">zsh</span>
      </div>
      <div className="term-body">
        <div><span className="prompt">anand@agm-dev:~$</span> <span className="cmd">{phase === 0 ? typed : cmd1}</span>{phase === 0 && <span className="caret" />}</div>
        {phase >= 1 && <div className="out">anand.george — developer · ai-enthusiast · cyber-learner · dubai,ae</div>}
        {phase >= 2 && <div><span className="prompt">anand@agm-dev:~$</span> <span className="cmd">{typed}</span>{phase === 2 && <span className="caret" />}</div>}
        {phase >= 3 && (
          <div className="json">
            <div className="p">{'{'}</div>
            <J k="name" v={<span className="s">"Anand George Muthirakalayil"</span>} />
            <J k="alias" v={<span className="s">"AGM_DEV"</span>} />
            <J k="role" v={<span className="s">"AI & Automation Developer"</span>} />
            <J k="org" v={<span className="s">"DigiNexAI"</span>} />
            <J k="stack" v={<><span className="p">[</span><span className="s">"TypeScript"</span><span className="p">, </span><span className="s">"Next.js"</span><span className="p">, </span><span className="s">"Python"</span><span className="p">, </span><span className="s">"Azure AI"</span><span className="p">]</span></>} />
            <J k="ops_years" v={<span className="n">10</span>} />
            <J k="branches_led" v={<span className="n">14</span>} />
            <J k="error_reduction_pct" v={<span className="n">15</span>} />
            <J k="certifications" v={<span className="n">20</span>} />
            <J k="status" v={<span className="s">"open_to_ai_transformation_roles"</span>} last />
            <div className="p">{'}'}</div>
            <div><span className="prompt">anand@agm-dev:~$</span> <span className="caret" /></div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ================= ask agm brain ================= */
const QA: { k: string[]; a: string }[] = [
  { k: ['team', 'lead', 'manage', 'branch'], a: 'Anand directed Study Abroad operations across 14 GCC branches at DM Immigration Consultants, leading a team of 10+ and acting as final escalation point for sensitive cases.' },
  { k: ['azure', 'microsoft'], a: 'Microsoft Learn Level 10 — 132,150 XP, 91 module badges, 19 learning-path trophies (Azure architecture, Defender XDR, AI agents). Learning progress, labelled honestly — verify at learn.microsoft.com/en-us/users/agm-dev. See the security.soc module.' },
  { k: ['security', 'cyber', 'cloud', 'soc', 'credly', 'badge', 'certif'], a: '20 verified Credly badges demonstrated in the security.soc module — OPSWAT ICIP (critical infrastructure), Harness Security Testing Orchestration, Cisco Introduction to Cybersecurity, Linux Foundation AI governance/MCP/Kubernetes, Databricks. Every badge links to its Credly verification page.' },
  { k: ['diginexai', 'company', 'build'], a: 'DigiNexAI builds connected AI systems in four layers — ASSIST (grounded assistants), FLOW (automation with human override), ETHERA (data intelligence), SYNAPSE (connected dashboards). diginexai.dev' },
  { k: ['stack', 'tech', 'language', 'code', 'next'], a: 'TypeScript / Next.js / Tailwind, Python, Node.js, Java, C/C++. 30 public repos at github.com/anandgeorgejohny — Eurovina is the flagship Next.js build.' },
  { k: ['experience', 'years', 'career', 'background'], a: '10+ years since 2016: VFS Global → ATS → Forty Travels → Cox & Kings → DM Immigration (14 branches) → Global Axis transformation lead → DigiNexAI builder. MBA + B.Com (Computer Applications).' },
  { k: ['hire', 'available', 'job', 'role', 'contact'], a: `Anand is open to AI transformation / techno-functional roles. Fastest route: ${EMAIL} — or POST /api/connect in the contact module.` },
  { k: ['six sigma', 'dmaic', 'error', 'process'], a: 'Six Sigma Black Belt training applied via DMAIC pipeline audits at Global Axis — custom document automation cut human error by 15%.' },
  { k: ['data', 'databricks', 'analytics'], a: 'Databricks Certified Data Engineer + Data Analyst Associate, Google Data Analytics Certificate, BigQuery ML skill badges.' },
  { k: ['visa', 'immigration', 'mobility'], a: 'Deep global-mobility expertise: Ireland CSEP, NZ AEWV, Germany Opportunity Card, UK appeals, USA M1/J1/C1, Canada Super Visa — including complex refusal reversals.' },
];
function answer(q: string): string {
  const s = q.toLowerCase();
  const hit = QA.find((x) => x.k.some((k) => s.includes(k)));
  return hit ? hit.a : `OUT_OF_SCOPE: that is beyond my grounded profile data. Escalating to human → ${EMAIL}`;
}
const SUGGESTIONS = ['has he led teams?', 'azure experience?', 'what is diginexai?', 'security credentials?', 'is he available?'];

/* ================= page ================= */
export default function Home() {
  const reduced = useReducedMotion();
  const [view, setView] = useState<'selector' | Mode>('selector');
  const [mod, setMod] = useState<ModuleId>('identity');
  const [palette, setPalette] = useState(false);
  const [query, setQuery] = useState('');
  const [layer, setLayer] = useState('assist');
  const [pFilter, setPFilter] = useState('All');
  const [repoId, setRepoId] = useState(PROJECTS[0].id);
  const [commitIdx, setCommitIdx] = useState(JOURNEY.length - 1);
  const [cFilter, setCFilter] = useState('All');
  const [showTrophies, setShowTrophies] = useState(false);
  const [demoId, setDemoId] = useState<string | null>(null);
  const [playingDemo, setPlayingDemo] = useState<string | null>(null);
  const demoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const [copied, setCopied] = useState('');
  const [msgs, setMsgs] = useState<{ from: 'bot' | 'me'; text: string }[]>([
    { from: 'bot', text: 'agent online. grounded in anand\'s verified profile only — teams, stack, certifications, diginexai. ask away.' },
  ]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const streamRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const msgsRef = useRef<HTMLDivElement>(null);

  const go = useCallback((m: ModuleId) => {
    setMod(m); setPalette(false);
    history.replaceState(null, '', `#${m}`);
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  }, [reduced]);

  useEffect(() => {
    const h = location.hash.replace('#', '') as ModuleId;
    if (MODULES.some((m) => m.id === h)) setMod(h);
    const q = new URLSearchParams(location.search).get('mode');
    const stored = localStorage.getItem('agm-mode');
    if (q === 'live' || q === 'cinematic' || q === 'world') setView(q);
    else if (stored === 'live' || stored === 'cinematic' || stored === 'world') setView(stored);
  }, []);
  const chooseMode = useCallback((m: Mode) => {
    setView(m);
    try { localStorage.setItem('agm-mode', m); } catch { /* private mode */ }
    const url = new URL(location.href);
    url.searchParams.set('mode', m);
    history.replaceState(null, '', url.toString());
    window.scrollTo({ top: 0 });
  }, []);
  const showSelector = useCallback(() => { setView('selector'); window.scrollTo({ top: 0 }); }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalette((v) => !v); }
      else if (e.key === 'Escape') { setPalette(false); setDemoId(null); }
      else if (view === 'live' && tag !== 'INPUT' && tag !== 'TEXTAREA' && /^[1-7]$/.test(e.key)) go(MODULES[Number(e.key) - 1].id);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, view]);
  useEffect(() => { msgsRef.current?.scrollTo({ top: msgsRef.current.scrollHeight, behavior: 'smooth' }); }, [msgs]);

  const copy = useCallback(async (text: string, label: string) => {
    try { await navigator.clipboard.writeText(text); } catch { /* clipboard unavailable */ }
    setCopied(label); setTimeout(() => setCopied(''), 2000);
  }, []);

  const commands = useMemo(() => [
    ...MODULES.map((m) => ({ label: `open ${m.file}`, run: () => go(m.id) })),
    { label: 'play work/demos showcase', run: () => go('work') },
    { label: 'switch mode: live ops simulation', run: () => { chooseMode('live'); setPalette(false); } },
    { label: 'switch mode: cinematic story', run: () => { chooseMode('cinematic'); setPalette(false); } },
    { label: 'switch mode: explore my world', run: () => { chooseMode('world'); setPalette(false); } },
    { label: 'switch mode: back to selector', run: () => { showSelector(); setPalette(false); } },
    { label: 'copy email address', run: () => { copy(EMAIL, 'email'); setPalette(false); } },
    { label: 'download brief resume.pdf', run: () => { window.open('/cv/Anand_George_Resume_Brief.pdf'); setPalette(false); } },
    { label: 'download detailed cv.pdf', run: () => { window.open('/cv/Anand_George_CV_Detailed.pdf'); setPalette(false); } },
    { label: 'open github.com/anandgeorgejohny', run: () => window.open(LINKS.github, '_blank') },
    { label: 'open linkedin', run: () => window.open(LINKS.linkedin, '_blank') },
    { label: 'verify credentials on credly', run: () => window.open(LINKS.credly, '_blank') },
  ], [go, copy, chooseMode, showSelector]);
  const shownCmds = commands.filter((c) => c.label.includes(query.toLowerCase()));

  const send = (text: string) => {
    const q = text.trim(); if (!q || streaming) return;
    const full = answer(q);
    setMsgs((m) => [...m, { from: 'me', text: q }, { from: 'bot', text: '' }]);
    setInput(''); setStreaming(true);
    if (reduced) {
      setMsgs((m) => [...m.slice(0, -1), { from: 'bot', text: full }]); setStreaming(false); return;
    }
    let i = 0;
    streamRef.current = setInterval(() => {
      i = Math.min(full.length, i + 4);
      const slice = full.slice(0, i);
      setMsgs((m) => [...m.slice(0, -1), { from: 'bot', text: slice }]);
      if (i >= full.length) { if (streamRef.current) clearInterval(streamRef.current); setStreaming(false); }
    }, 16);
  };

  const demo = DEMOS.find((d) => d.id === demoId) ?? null;
  const playDemo = (id: string) => { if (reduced) return; demoRefs.current[id]?.play().catch(() => {}); setPlayingDemo(id); };
  const stopDemo = (id: string) => { const v = demoRefs.current[id]; if (v) v.pause(); setPlayingDemo((cur) => (cur === id ? null : cur)); };
  const active = MODULES.find((m) => m.id === mod)!;
  const activeLayer = LAYERS.find((l) => l.id === layer)!;
  const projects = PROJECTS.filter((p) => pFilter === 'All' || p.cats.includes(pFilter));
  const repo = PROJECTS.find((p) => p.id === repoId) ?? PROJECTS[0];
  const commit = JOURNEY[commitIdx];
  const badges = CREDLY_BADGES.filter((b) => cFilter === 'All' || b.group === cFilter).sort((a, b) => a.rank - b.rank);
  const hash = (i: number) => ((i + 3) * 2654435761 % 0xfffffff).toString(16).padStart(7, '0').slice(0, 7);

  const head = (title: string, lede: string) => (
    <div className="mod-head">
      <p className="crumb">~/agm-dev/<b>{active.file}</b> — module {MODULES.findIndex((m) => m.id === mod) + 1}/7</p>
      <h2><Scramble text={title} /></h2>
      <p>{lede}</p>
    </div>
  );

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <NeuralCanvas /><div className="hexgrid" aria-hidden="true" /><div className="vignette" aria-hidden="true" />

      {view === 'selector' && <ModeSelector onChoose={chooseMode} />}

      {view === 'cinematic' && (
        <>
          <header className="cine-bar">
            <span className="logo"><NLogoChip size={26} />AGM<b>_DEV</b></span>
            <span className="cine-bar-mode mono">🎬 cinematic story</span>
            <span className="cine-bar-right">
              <button className="kbd-btn" onClick={() => chooseMode('live')}>▶ live ops</button>
              <button className="kbd-btn" onClick={() => chooseMode('world')}>🌆 explore world</button>
              <button className="kbd-btn" onClick={showSelector}><Repeat size={13} /> switch mode</button>
            </span>
          </header>
          <main className="cine-main" id="main">
            <CinematicStory onEnterLive={() => chooseMode('live')} onEnterSecurity={() => { setMod('security'); chooseMode('live'); }} />
          </main>
        </>
      )}


      {view === 'world' && (
        <>
          <header className="cine-bar">
            <span className="logo"><NLogoChip size={26} />AGM<b>_DEV</b></span>
            <span className="cine-bar-mode mono">🌆 explore my world</span>
            <span className="cine-bar-right">
              <button className="kbd-btn" onClick={() => chooseMode('live')}>▶ live ops</button>
              <button className="kbd-btn" onClick={() => chooseMode('cinematic')}>🎬 cinematic</button>
              <button className="kbd-btn" onClick={showSelector}><Repeat size={13} /> switch mode</button>
            </span>
          </header>
          <main className="cine-main" id="main">
            <WorldJourney
              onEnterLive={() => chooseMode('live')}
              onEnterWork={() => { setMod('work'); chooseMode('live'); }}
              onEnterSecurity={() => { setMod('security'); chooseMode('live'); }}
            />
          </main>
        </>
      )}

      {view === 'live' && (<>

      {/* IDE top bar */}
      <header className="topbar">
        <span className="tb-dots" aria-hidden="true"><i style={{ background: '#A31C1B' }} /><i style={{ background: '#e5c07b' }} /><i style={{ background: '#39C95A' }} /></span>
        <a className="logo" href="#identity" onClick={(e) => { e.preventDefault(); go('identity'); }} aria-label="AGM_DEV home"><NLogoChip size={26} />AGM<b>_DEV</b></a>
        <span className="tb-path">~/agm-dev/<b>{active.file}</b></span>
        <div className="tb-right">
          <span className="tb-item tb-hide"><GitBranch size={14} /> main*</span>
          <span className="tb-item tb-hide"><span className="pulse" /> systems nominal</span>
          <span className="tb-item"><DubaiClock /> GST</span>
          <button className="kbd-btn" onClick={showSelector} aria-label="Switch mode"><Repeat size={13} /> switch mode</button>
          <button className="kbd-btn" onClick={() => setPalette(true)} aria-label="Open command palette"><Search size={13} /> ⌘K</button>
        </div>
      </header>

      {/* explorer rail */}
      <nav className="rail" aria-label="Modules">
        <p className="rail-head"><span>EXPLORER</span><span>AGM-DEV</span></p>
        {MODULES.map((m, i) => (
          <button key={m.id} className={`rail-item ${mod === m.id ? 'on' : ''}`} onClick={() => go(m.id)}
            aria-current={mod === m.id ? 'page' : undefined}>
            <m.icon size={17} /> {m.file}
            <span className="ext">{m.label}</span><span className="key">{i + 1}</span>
          </button>
        ))}
        <div className="rail-foot">
          <div>runtime&nbsp;&nbsp;<b>next@16.5.3</b></div>
          <div>react&nbsp;&nbsp;&nbsp;&nbsp;<b>19.3.1</b></div>
          <div>uptime&nbsp;&nbsp;&nbsp;<b>10+ yrs</b></div>
          <div>region&nbsp;&nbsp;&nbsp;<b>dxb · ae</b></div>
        </div>
      </nav>

      <main className="main" id="main">
        <div className="tabs" role="tablist" aria-label="Open modules">
          {MODULES.map((m) => (
            <button key={m.id} role="tab" aria-selected={mod === m.id} className={`tab ${mod === m.id ? 'on' : ''}`} onClick={() => go(m.id)}>
              <m.icon size={14} /> {m.file}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={mod} className="module"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 18, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -12, filter: 'blur(4px)' }}
            transition={{ duration: reduced ? .01 : .38, ease: [.22, 1, .36, 1] }}>

            {mod === 'identity' && (
              <section aria-label="Identity">
                <div className="hero3">
                  <div className="hero3-copy">
                    <p className="mono green hero3-eyebrow">// LIVE OPS — IDENTITY MODULE · OPERATOR ON DUTY</p>
                    <h1 className="kinetic kinetic-hero" aria-label="Anand George">
                      <span className="kinetic-line">{'ANAND'.split('').map((ch, i) => (
                        <motion.span key={i} className="kinetic-letter"
                          initial={reduced ? false : { y: '110%', rotate: 6 }} animate={{ y: 0, rotate: 0 }}
                          transition={{ delay: i * 0.05, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>{ch}</motion.span>
                      ))}</span>
                      <span className="kinetic-line outline">{'GEORGE'.split('').map((ch, i) => (
                        <motion.span key={i} className="kinetic-letter"
                          initial={reduced ? false : { y: '110%', rotate: 6 }} animate={{ y: 0, rotate: 0 }}
                          transition={{ delay: 0.28 + i * 0.05, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>{ch}</motion.span>
                      ))}<span className="green">.</span></span>
                    </h1>
                    <p className="hero3-line">I ran the operations. <em>Now I build the intelligence.</em></p>
                    <p className="hero-role">AI &amp; AUTOMATION DEVELOPER · OPERATIONS TRANSFORMATION LEAD · DIGINEXAI</p>
                    <p className="hero3-sub">
                      10 years running regulated immigration operations across 14 GCC branches —
                      now building the governed AI systems that run them. The floor below is live:
                      approve a case at the human gate, or inject chaos and watch it absorb.
                    </p>
                    <div className="cta-row">
                      <button className="btn" onClick={() => go('system')}>./run system.architecture</button>
                      <a className="btn btn-ghost" href="/cv/Anand_George_CV_Detailed.pdf" download><Download size={15} /> cv_detailed.pdf</a>
                      <button className="btn btn-ghost" onClick={() => copy(EMAIL, 'email')}>
                        {copied === 'email' ? <Check size={15} /> : <Copy size={15} />} {copied === 'email' ? 'copied' : 'copy email'}
                      </button>
                    </div>
                  </div>
                  <figure className="feed hero3-feed">
                    <Image src="/images/hero.webp" alt="Portrait of Anand George" width={540} height={675} priority />
                    <div className="scanline" aria-hidden="true" />
                    <span className="corner c-tl" /><span className="corner c-tr" /><span className="corner c-bl" /><span className="corner c-br" />
                    <CharacterPose pose="wave" className="hero-mascot" sizes="104px" />
                    <figcaption className="feed-hud">
                      <span><span className="rec">● REC</span> CAM_01 · OPERATOR</span>
                      <span className="green">✓ IDENTITY VERIFIED · 99.2%</span>
                    </figcaption>
                  </figure>
                </div>
                <VerifiedCredentials onViewAll={() => go('security')} />
                <OpsSimulation />
                <div className="terminal-row">
                  <IdentityTerminal />
                  <div className="panel operator-note">
                    <p className="mono green" style={{ fontSize: '.74rem', letterSpacing: '.14em' }}>OPERATOR NOTE</p>
                    <p>Built to <em>think</em>. Designed to <em>execute</em>. Engineered to <em>scale</em>.</p>
                    <p className="operator-note-sub">
                      Automation prepares, routes and synthesises — accountable humans sign off.
                      That gate you just used? That is the whole DigiNexAI thesis, running.
                    </p>
                    <div className="operator-photos" aria-label="Photos of Anand George">
                      <figure>
                        <Image src="/images/sunglasses.webp" alt="Anand George in a white shirt and sunglasses" width={900} height={961} loading="lazy" sizes="(max-width: 1080px) 42vw, 180px" />
                        <figcaption className="mono">daylight mode</figcaption>
                      </figure>
                      <figure>
                        <Image src="/images/bw-portrait.webp" alt="Black-and-white studio portrait of Anand George" width={384} height={688} loading="lazy" sizes="(max-width: 1080px) 42vw, 180px" />
                        <figcaption className="mono">studio portrait</figcaption>
                      </figure>
                    </div>
                    <button className="btn btn-ghost btn-sm" onClick={() => chooseMode('cinematic')}>
                      🎬 prefer the story? cinematic mode
                    </button>
                  </div>
                </div>
                <div className="metrics" aria-label="System metrics">
                  {STATS.map((s, i) => (
                    <div className="panel metric" key={s.label}>
                      <span className="m-tag">metric_0{i + 1}</span>
                      <strong><Counter value={s.value} suffix={s.suffix} /></strong>
                      <span>{s.label}</span>
                    </div>
                  ))}
                </div>
                <div className="marquee" aria-hidden="true">
                  <div className="marquee-track">{[...MARQUEE, ...MARQUEE].map((m, i) => <span key={i}>{m} <b>◆</b></span>)}</div>
                </div>
              </section>
            )}

            {mod === 'system' && (
              <section aria-label="System architecture">
                {head('SYSTEM.ARCHITECTURE', 'Four layers, one connected architecture. Select a node to inspect its guardrail policy. Data packets flow through the core — nothing moves without a policy check.')}
                <div className="arch-grid">
                  <div className="panel" style={{ padding: '1rem' }}>
                    <svg className="arch-svg" viewBox="0 0 720 440" role="group" aria-label="Architecture node diagram">
                      {[
                        { id: 'assist', x: 60, y: 40 }, { id: 'flow', x: 470, y: 40 },
                        { id: 'ethera', x: 60, y: 320 }, { id: 'synapse', x: 470, y: 320 },
                      ].map((pos) => {
                        const l = LAYERS.find((x) => x.id === pos.id)!;
                        const cx = pos.x + 95, cy = pos.y + 40;
                        return (
                          <g key={pos.id}>
                            <path className="flowline" d={`M360 220 L${cx} ${cy}`} />
                            <circle className="packet" r="4">
                              <animateMotion dur={`${2.4 + pos.x / 300}s`} repeatCount="indefinite" path={`M360 220 L${cx} ${cy}`} />
                            </circle>
                            <circle className="packet" r="2.6" opacity=".7">
                              <animateMotion dur={`${3.1 + pos.y / 200}s`} repeatCount="indefinite" path={`M${cx} ${cy} L360 220`} />
                            </circle>
                            <g className={`node ${layer === pos.id ? 'on' : ''}`} tabIndex={0} role="button"
                              aria-label={`Inspect ${l.name}`}
                              onClick={() => setLayer(pos.id)}
                              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setLayer(pos.id); } }}>
                              <rect x={pos.x} y={pos.y} width="190" height="80" rx="12" />
                              <text x={cx} y={pos.y + 36} textAnchor="middle" fontSize="19">{l.name}</text>
                              <text className="sub" x={cx} y={pos.y + 58} textAnchor="middle" fontSize="10.5">{l.tag.split('·')[0]}</text>
                            </g>
                          </g>
                        );
                      })}
                      <g>
                        <circle cx="360" cy="220" r="52" fill="#101a11" stroke="#39C95A" strokeWidth="1.6" />
                        <circle cx="360" cy="220" r="64" fill="none" stroke="rgba(57,201,90,.3)" strokeDasharray="4 7">
                          <animateTransform attributeName="transform" type="rotate" from="0 360 220" to="360 360 220" dur="26s" repeatCount="indefinite" />
                        </circle>
                        <text x="360" y="216" textAnchor="middle" fill="#39C95A" fontFamily="JetBrains Mono" fontWeight="700" fontSize="14">AGM_CORE</text>
                        <text x="360" y="236" textAnchor="middle" fill="#9a9a92" fontFamily="JetBrains Mono" fontSize="10">policy engine</text>
                      </g>
                    </svg>
                  </div>
                  <article className="panel arch-detail" key={activeLayer.id} aria-live="polite">
                    <p className="mono" style={{ fontSize: '.72rem', color: 'var(--faint)', letterSpacing: '.14em' }}>NODE INSPECTOR</p>
                    <h3>{activeLayer.name}</h3>
                    <p className="tag">{activeLayer.tag}</p>
                    <p>{activeLayer.desc}</p>
                    <ul>{activeLayer.proof.map((p) => <li key={p}>{p}</li>)}</ul>
                    <div className="policy"><span>⚠ Policy / Guardrail</span>{activeLayer.guardrail}</div>
                  </article>
                </div>
              </section>
            )}

            {mod === 'work' && (
              <section aria-label="Work repositories">
                {head('WORK/REPOS', 'Repository explorer — real builds from github.com/anandgeorgejohny. Filter by stack, select a repo to preview its README.')}
                <div className="demo-head mono">
                  <span className="green">$ ls work/demos</span>
                  <span>UI / interaction engineering demos — hover to preview, click to expand</span>
                  <span className="spacer">{DEMOS.length} files · mp4 · portrait</span>
                </div>
                <div className="demo-row" role="list" aria-label="Work demo videos">
                  {DEMOS.map((d) => (
                    <article key={d.id} className="demo-card panel" role="listitem"
                      onMouseEnter={() => playDemo(d.id)} onMouseLeave={() => stopDemo(d.id)}>
                      <div className="demo-screen">
                        <video ref={(el) => { demoRefs.current[d.id] = el; }}
                          src={d.src} poster={d.poster} muted loop playsInline preload="none"
                          aria-label={`${d.title} demo video`} />
                        <span className="demo-rec mono"><i />REC</span>
                        <span className="demo-dur mono">{d.duration}</span>
                        <button className="demo-open" onClick={() => setDemoId(d.id)}
                          onFocus={() => playDemo(d.id)} onBlur={() => stopDemo(d.id)}
                          aria-label={`Open ${d.title} demo`}>
                          <span className={`demo-play ${playingDemo === d.id ? 'hide' : ''}`}><Play size={20} /></span>
                        </button>
                      </div>
                      <div className="demo-meta">
                        <p className="mono demo-file">{d.file}</p>
                        <h3>{d.title}</h3>
                        <div className="badges">{d.tags.map((t) => <span key={t}>{t}</span>)}</div>
                      </div>
                    </article>
                  ))}
                </div>
                <div className="demo-head mono" style={{ marginTop: '2.2rem' }}>
                  <span className="green">$ ls work/repos</span>
                  <span>shipped code on GitHub</span>
                </div>
                <div className="filters" role="group" aria-label="Filter projects">
                  {PROJECT_FILTERS.map((f) => (
                    <button key={f} className={pFilter === f ? 'on' : ''} onClick={() => setPFilter(f)}>--{f.toLowerCase()}</button>
                  ))}
                </div>
                <div className="repo-grid">
                  <div className="panel repo-list" role="listbox" aria-label="Repositories">
                    <div className="panel-head"><Folder size={14} /> anandgeorgejohny / repositories <span className="spacer">{projects.length} shown</span></div>
                    {projects.map((p) => (
                      <button key={p.id} role="option" aria-selected={repoId === p.id}
                        className={`repo-row ${repoId === p.id ? 'on' : ''}`} onClick={() => setRepoId(p.id)}>
                        <span>
                          <span className="r-name">{p.repo}</span>
                          <span style={{ display: 'block', color: 'var(--faint)', fontSize: '.78rem' }}>{p.title}</span>
                        </span>
                        <span className="r-meta">
                          <span><span className="lang-dot" style={{ background: p.langColor }} />{p.lang}</span>
                          <span style={{ display: 'inline-flex', gap: 3, alignItems: 'center' }}><Star size={12} />{p.stars}</span>
                        </span>
                      </button>
                    ))}
                    {projects.length === 0 && <p style={{ padding: '1.2rem', color: 'var(--muted)' }} className="mono">0 results — adjust filter</p>}
                  </div>
                  <article className="panel readme" key={repo.id} aria-live="polite">
                    <div className="panel-head"><FileText size={14} /> {repo.repo}/README.md <span className="spacer">updated {repo.updated}</span></div>
                    <div className="readme-body">
                      <p className="mono green" style={{ fontSize: '.76rem' }}># {repo.index} · {repo.cats.join(' / ')}</p>
                      <h3>{repo.title}</h3>
                      <div className="badges">{repo.stack.map((s) => <span key={s}>{s}</span>)}</div>
                      <p>{repo.outcome}</p>
                      <div className="readme-stats">
                        <div><b>{repo.lang}</b><span>primary language</span></div>
                        <div><b>★ {repo.stars}</b><span>github stars</span></div>
                        <div><b>{repo.updated}</b><span>last updated</span></div>
                      </div>
                      <a className="btn btn-sm" href={repo.href} target="_blank" rel="noreferrer">
                        git clone / view repo <ExternalLink size={14} />
                      </a>
                    </div>
                  </article>
                </div>
                <p className="mono" style={{ color: 'var(--muted)', marginTop: '1.3rem', fontSize: '.85rem' }}>
                  $ ls ~/repos → 30 public · <a className="green" href={LINKS.github} target="_blank" rel="noreferrer">github.com/anandgeorgejohny</a>
                </p>
              </section>
            )}

            {mod === 'journey' && (
              <section aria-label="Journey git history">
                {head('JOURNEY.GIT', 'Career as commit history — every role shipped a capability. Select a commit to view its diff.')}
                <div className="git-grid">
                  <div>
                    <div className="panel gitlog" role="listbox" aria-label="Career commits">
                      <div className="panel-head" style={{ border: 'none', padding: '0 0 1rem' }}>
                        <GitBranch size={14} /> git log --graph --oneline <span className="spacer">branch: main</span>
                      </div>
                      {[...JOURNEY].reverse().map((j, ri) => {
                        const i = JOURNEY.length - 1 - ri;
                        return (
                          <button key={j.year + j.role} role="option" aria-selected={commitIdx === i}
                            className={`commit ${commitIdx === i ? 'on' : ''} ${i === JOURNEY.length - 1 ? 'head' : ''}`}
                            onClick={() => setCommitIdx(i)}>
                            <span className="node-dot" />
                            <span className="hash">{hash(i)}</span>
                            <span>
                              <span className="c-role">{j.role}{i === JOURNEY.length - 1 && <span className="green mono" style={{ fontSize: '.72rem' }}> (HEAD → main)</span>}</span>
                              <span className="c-meta" style={{ display: 'block' }}>{j.year} · {j.place}</span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <figure className="journey-photo">
                      <Image src="/images/fullbody.webp" alt="Anand George full-length portrait" width={514} height={768} />
                      <figcaption>Operations first. Automation with evidence. Human approval always.</figcaption>
                    </figure>
                  </div>
                  <article className="panel diff" key={commitIdx} aria-live="polite" aria-label="Commit diff">
                    <div className="d-head">
                      <div><span className="amber">commit</span> {hash(commitIdx)}{commitIdx === JOURNEY.length - 1 ? ' (HEAD → main)' : ''}</div>
                      <div><span className="amber">Author:</span> Anand George &lt;{EMAIL}&gt;</div>
                      <div><span className="amber">Date:</span> {commit.year} · {commit.place}</div>
                      <div style={{ marginTop: '.5rem', color: 'var(--text)' }}>feat: {commit.role}</div>
                    </div>
                    <div className="ctx">@@ capability diff @@</div>
                    <div className="add">+ skill_unlocked: "{commit.skill}"</div>
                    <div className="add">+ proof: "{commit.proof}"</div>
                    <div className="del">- manual_silos: removed</div>
                    <div className="del">- guesswork: deprecated</div>
                    <div className="ctx">  governance: human_approval = true</div>
                    <div className="ctx">  evidence_over_hype: enforced</div>
                  </article>
                </div>
              </section>
            )}

            {mod === 'security' && (
              <section aria-label="Security operations centre">
                {head('SECURITY.SOC', 'Demonstrated, not claimed — 20 verified Credly badges with the actual badge artwork, each linking to its public verification page, plus Microsoft Learn progress. Sweep active, zero unverified claims.')}
                <div className="soc-grid">
                  <div className="panel radar-wrap">
                    <div className="radar" role="img" aria-label="Radar sweep animation">
                      <span className="blip" style={{ top: '26%', left: '64%' }} />
                      <span className="blip" style={{ top: '58%', left: '34%', animationDelay: '1.1s' }} />
                      <span className="blip" style={{ top: '70%', left: '68%', animationDelay: '2s' }} />
                      <span className="blip" style={{ top: '38%', left: '24%', animationDelay: '2.7s' }} />
                    </div>
                    <CharacterPose pose="inspect" className="soc-mascot" sizes="112px" />
                    <p className="mono" style={{ fontSize: '.78rem', color: 'var(--muted)', textAlign: 'center' }}>
                      <span className="green">● SWEEP ACTIVE</span> · perimeter: credentials · anomalies: 0
                    </p>
                    <div className="soc-stats">
                      <div><b>20</b><span>credly verified</span></div>
                      <div><b>{MS_LEARN.badges}</b><span>ms learn badges</span></div>
                      <div><b>{MS_LEARN.trophies}</b><span>learn trophies</span></div>
                    </div>
                  </div>

                  <div className="panel mslearn" aria-label="Microsoft Learn progress">
                    <div className="panel-head"><Cpu size={15} className="green" /> microsoft-learn · agm-dev
                      <span className="spacer">learning paths &amp; modules — not certifications</span></div>
                    <div className="mslearn-top">
                      <div className="xp-ring" role="img"
                        aria-label={`Microsoft Learn Level ${MS_LEARN.level}, ${MS_LEARN.xp.toLocaleString()} of ${MS_LEARN.xpForNextLevel.toLocaleString()} XP`}
                        style={{ background: `conic-gradient(var(--green) ${(MS_LEARN.xp / MS_LEARN.xpForNextLevel) * 360}deg, rgba(57,201,90,.14) 0deg)` }}>
                        <div className="xp-ring-inner"><b>{MS_LEARN.level}</b><span>LEVEL</span></div>
                      </div>
                      <div className="mslearn-meta">
                        <p className="mslearn-xp">{MS_LEARN.xp.toLocaleString()} <span>/ {MS_LEARN.xpForNextLevel.toLocaleString()} XP</span></p>
                        <div className="xp-bar" role="progressbar" aria-valuenow={MS_LEARN.xp} aria-valuemin={0} aria-valuemax={MS_LEARN.xpForNextLevel} aria-label="XP progress to next level">
                          <span style={{ width: `${(MS_LEARN.xp / MS_LEARN.xpForNextLevel) * 100}%` }} />
                        </div>
                        <div className="soc-stats" style={{ marginTop: '.9rem' }}>
                          <div><b>{MS_LEARN.badges}</b><span>module badges</span></div>
                          <div><b>{MS_LEARN.trophies}</b><span>path trophies</span></div>
                          <div><b>{MS_LEARN.level}</b><span>learn level</span></div>
                        </div>
                      </div>
                    </div>
                    <button className="trophy-toggle" onClick={() => setShowTrophies(!showTrophies)} aria-expanded={showTrophies}>
                      {showTrophies ? '▾' : '▸'} {MS_LEARN.trophies} learning-path trophies
                    </button>
                    {showTrophies && (
                      <ul className="trophy-list">
                        {MS_LEARN.trophyList.map((t) => (
                          <li key={t.name}><span className="green">🏆</span> {t.name} <span className="t-date">{t.date}</span></li>
                        ))}
                      </ul>
                    )}
                    <a className="s-verify" href={MS_LEARN.profileUrl} target="_blank" rel="noreferrer">verify on Microsoft Learn ↗</a>
                  </div>
                </div>

                <div className="badge-wall-head">
                  <h3 className="mono">$ ls credly/badges <span className="green">— 20 verified badges, ranked by value</span></h3>
                  <a href={CREDLY_PROFILE_URL} target="_blank" rel="noreferrer">full Credly profile ↗</a>
                </div>
                <div className="filters" role="group" aria-label="Filter badges by issuer">
                  {CREDLY_FILTERS.map((f) => (
                    <button key={f} className={cFilter === f ? 'on' : ''} onClick={() => setCFilter(f)}>
                      --{f.toLowerCase().replace(/ /g, '-')}{f === 'All' ? ` (${CREDLY_BADGES.length})` : ` (${CREDLY_BADGES.filter((b) => b.group === f).length})`}
                    </button>
                  ))}
                </div>
                <div className="badge-wall">
                  {badges.map((b) => (
                    <a className="panel badge-card" key={b.name} href={b.verifyUrl} target="_blank" rel="noreferrer"
                      aria-label={`Rank ${b.rank} by value: ${b.name}, issued by ${b.issuer} on ${b.issued}. Verify on Credly`}>
                      <span className="cred-rank mono">#{b.rank}</span>
                      <span className="badge-img"><BadgeImg badge={b} /></span>
                      <span className="s-cat">{b.issuer}</span>
                      <h4>{b.name}</h4>
                      <p>Issued {b.issued}{b.expiry ? ` · expires ${b.expiry}` : ''}</p>
                      <span className="s-verify">✓ verify on Credly ↗</span>
                    </a>
                  ))}
                </div>

                <div className="logticker" aria-label="Credential verification log stream">
                  <div className="lt-head"><Activity size={14} className="green" /> /var/log/credentials.log — tail -f</div>
                  <div className="lt-track">
                    {[...[...CREDLY_BADGES].sort((a, b) => a.rank - b.rank), ...[...CREDLY_BADGES].sort((a, b) => a.rank - b.rank)].map((b, i) => (
                      <span key={i}><span className="ok">[OK]</span> {b.issuer.toLowerCase().replace(/ /g, '-')} :: {b.name} <span className="warn">· {b.issued}</span></span>
                    ))}
                  </div>
                </div>
                <div className="panel compliance">
                  <p className="mono" style={{ fontSize: '.74rem', letterSpacing: '.14em', color: 'var(--muted)', marginBottom: '1rem' }}>COMPLIANCE CHECKLIST</p>
                  <ul>
                    <li>human approval gates on high-impact automation</li>
                    <li>deterministic fallback on every AI branch</li>
                    <li>grounded answers — approved sources only</li>
                    <li>minimum-necessary data retention</li>
                    <li>strict tenant isolation</li>
                    <li>verified data ≠ model estimates</li>
                  </ul>
                </div>
              </section>
            )}

            {mod === 'lab' && (
              <section aria-label="AI lab">
                {head('LAB.AI', 'Agent console — Ask AGM answers only from verified profile data, streaming token-style. Out-of-scope questions escalate to a human. That guardrail is the product.')}
                <div className="lab-grid">
                  <div className="panel agent">
                    <div className="panel-head"><CharacterPose pose="confused" className={`agent-avatar ${streaming ? 'thinking' : ''}`} sizes="44px" /> agm-agent · model: grounded-rag-v1
                      <span className="spacer">{streaming ? '● streaming…' : '● idle'}</span></div>
                    <div className="agent-msgs" ref={msgsRef} aria-live="polite">
                      {msgs.map((m, i) => (
                        <p key={i} className={`msg ${m.from}`}>{m.text}{streaming && i === msgs.length - 1 && m.from === 'bot' && <span className="caret" />}</p>
                      ))}
                    </div>
                    <div className="agent-suggest">
                      {SUGGESTIONS.map((s) => <button key={s} onClick={() => send(s)} disabled={streaming}>{s}</button>)}
                    </div>
                    <form onSubmit={(e) => { e.preventDefault(); send(input); }}>
                      <span className="prompt-sign" aria-hidden="true">▸</span>
                      <input value={input} onChange={(e) => setInput(e.target.value)}
                        placeholder="query the agent…" aria-label="Your question" />
                      <button type="submit" aria-label="Send" disabled={streaming}><Send size={17} /></button>
                    </form>
                    <a className="agent-escalate" href={`mailto:${EMAIL}`}>escalate_to_human() → {EMAIL}</a>
                  </div>
                  <div className="prompt-cards">
                    <p className="mono" style={{ fontSize: '.74rem', letterSpacing: '.14em', color: 'var(--muted)' }}>
                      PROMPTS-LIBRARY.SHOWCASE — from github.com/anandgeorgejohny/prompts-library
                    </p>
                    {[
                      { tag: 'ops-automation', title: 'DMAIC Pipeline Auditor', desc: 'Audits a manual workflow, finds where error enters, proposes automation with a human gate.', code: 'audit(workflow) → bottlenecks[] + guardrails[]' },
                      { tag: 'rag-assistant', title: 'Grounded Answer Engine', desc: 'Answers only from approved sources; cites or escalates. The ASSIST layer pattern.', code: 'answer(q, sources) → cite | escalate' },
                      { tag: 'career-ops', title: 'ATS Profile Restructurer', desc: 'Rebuilds CVs for ATS-heavy markets without inventing experience — evidence stays intact.', code: 'restructure(cv, jd) → ats_score ↑' },
                      { tag: 'security', title: 'Threat-Model Reviewer', desc: 'Reviews a system design for trust boundaries, retention and tenant isolation gaps.', code: 'review(arch) → risks[] + policies[]' },
                    ].map((p) => (
                      <article className="panel prompt-card" key={p.title}>
                        <span className="p-tag">{p.tag}</span>
                        <h3>{p.title}</h3><p>{p.desc}</p>
                        <code>{p.code}</code>
                      </article>
                    ))}
                    <a className="btn btn-ghost btn-sm" href="https://github.com/anandgeorgejohny/prompts-library" target="_blank" rel="noreferrer" style={{ alignSelf: 'flex-start' }}>
                      open prompts-library <ArrowUpRight size={14} />
                    </a>
                  </div>
                </div>
              </section>
            )}

            {mod === 'connect' && (
              <section aria-label="Connect API">
                {head('CONTACT.API', 'One endpoint, human on the other side. Dubai, UAE — open to AI transformation and techno-functional roles.')}
                <div className="api-grid">
                  <div>
                    <div className="panel api-card">
                      <div className="api-line">
                        <span className="method">POST</span>
                        <span className="path">/api/connect</span>
                        <span className="status">● 200 OK · <DubaiClock /> GST</span>
                      </div>
                      <div className="codeblock json">
                        <div className="p">{'// request'}</div>
                        <div className="p">{'{'}</div>
                        <div>{'  '}<span className="k">"to"</span><span className="p">: </span><span className="s">"{EMAIL}"</span><span className="p">,</span></div>
                        <div>{'  '}<span className="k">"subject"</span><span className="p">: </span><span className="s">"let\'s build the system"</span><span className="p">,</span></div>
                        <div>{'  '}<span className="k">"priority"</span><span className="p">: </span><span className="s">"high"</span></div>
                        <div className="p">{'}'}</div>
                        <div className="p" style={{ marginTop: '.8rem' }}>{'// response'}</div>
                        <div className="p">{'{'}</div>
                        <div>{'  '}<span className="k">"status"</span><span className="p">: </span><span className="s">"received"</span><span className="p">,</span></div>
                        <div>{'  '}<span className="k">"human_approval"</span><span className="p">: </span><span className="n">true</span><span className="p">,</span></div>
                        <div>{'  '}<span className="k">"eta"</span><span className="p">: </span><span className="s">"within 24h"</span></div>
                        <div className="p">{'}'}</div>
                      </div>
                    </div>
                    <div className="cta-row">
                      <a className="btn" href={`mailto:${EMAIL}`}>POST → send email</a>
                      <button className="btn btn-ghost" onClick={() => copy(`curl -X POST https://diginexai.dev/api/connect -d '{"to":"${EMAIL}"}'`, 'curl')}>
                        {copied === 'curl' ? <Check size={15} /> : <Copy size={15} />} {copied === 'curl' ? 'curl copied' : 'copy as cURL'}
                      </button>
                      <button className="btn btn-ghost" onClick={() => copy(EMAIL, 'email2')}>
                        {copied === 'email2' ? <Check size={15} /> : <Copy size={15} />} {EMAIL}
                      </button>
                    </div>
                    <div className="socials">
                      <a href={LINKS.linkedin} target="_blank" rel="noreferrer">linkedin <ArrowUpRight size={13} /></a>
                      <a href={LINKS.github} target="_blank" rel="noreferrer">github <ArrowUpRight size={13} /></a>
                      <a href={LINKS.gdev} target="_blank" rel="noreferrer">g.dev/agm_dev <ArrowUpRight size={13} /></a>
                      <a href={LINKS.credly} target="_blank" rel="noreferrer">credly <ArrowUpRight size={13} /></a>
                      <a href={LINKS.diginexai} target="_blank" rel="noreferrer">diginexai.dev <ArrowUpRight size={13} /></a>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '.9rem' }}>
                    <p className="mono" style={{ fontSize: '.74rem', letterSpacing: '.14em', color: 'var(--muted)' }}>ARTIFACTS — BUILD OUTPUT</p>
                    <a className="panel artifact" href="/cv/Anand_George_Resume_Brief.pdf" download>
                      <FileText size={26} />
                      <span><span className="a-name">resume_brief.pdf</span>
                        <span className="a-meta" style={{ display: 'block' }}>2 pages · 314 KB · application-ready</span></span>
                      <Download size={19} className="a-dl" />
                    </a>
                    <a className="panel artifact" href="/cv/Anand_George_CV_Detailed.pdf" download>
                      <FileText size={26} />
                      <span><span className="a-name">cv_detailed.pdf</span>
                        <span className="a-meta" style={{ display: 'block' }}>3 pages · 318 KB · full technical CV</span></span>
                      <Download size={19} className="a-dl" />
                    </a>
                    <div className="panel" style={{ padding: '1.3rem' }}>
                      <p className="mono green" style={{ fontSize: '.76rem', letterSpacing: '.12em' }}><Lock size={13} style={{ verticalAlign: -2 }} /> TRUST MODEL</p>
                      <p style={{ color: 'var(--muted)', marginTop: '.6rem', fontSize: '.94rem' }}>
                        Automation prepares, routes and synthesises — accountable humans sign off.
                        That is how DigiNexAI builds, and how Anand works.
                      </p>
                    </div>
                  </div>
                </div>
                <footer>
                  <span>© {new Date().getFullYear()} anand george muthirakalayil · agm_dev</span>
                  <span>next@16 · react@19 · press ⌘K · keys 1–7 switch modules</span>
                </footer>
              </section>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* status bar */}
      <footer className="statusbar" aria-hidden="true">
        <span className="sb"><GitBranch size={12} /> main*</span>
        <span className="sb">⊗ 0 errors</span>
        <span className="sb">⚠ 0 warnings</span>
        <span className="sb">module: {active.file}</span>
        <span className="sb-right">
          <span className="sb">UTF-8</span><span className="sb">TypeScript React</span>
          <span className="sb"><DubaiClock /> GST</span><span className="sb">AGM_DEV v3.0 · live ops</span>
        </span>
      </footer>

      </>)}

      {/* global NEXUS companion: runs/jumps with scroll in every mode */}
      <NexusCompanion
        mode={view}
        contextKey={`${view}:${mod}`}
        tip={
          view === 'selector' ? 'Pick a mode! Keys 1 · 2 · 3 🎮'
          : view === 'cinematic' ? 'Scroll the film 🎬'
          : view === 'world' ? 'Scroll — I’ll walk the rooftops 🌆'
          : mod === 'security' ? '20 verified badges! 🏅'
          : mod === 'connect' ? 'Say hello 👋'
          : mod === 'work' ? 'Watch the demos ▶'
          : mod === 'lab' ? 'Ask me anything 🤖'
          : mod === 'system' ? 'ASSIST · FLOW · ETHERA · SYNAPSE ⚡'
          : mod === 'journey' ? '2016 → now 📈'
          : 'I ran the operations. Now I build the intelligence.'
        }
      />

      <AnimatePresence>
        {demo && (
          <motion.div className="overlay demo-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setDemoId(null)} role="dialog" aria-modal="true" aria-label={demo.title}>
            <motion.div className="demo-lightbox panel" onClick={(e) => e.stopPropagation()}
              initial={reduced ? false : { y: 24, scale: .98 }} animate={{ y: 0, scale: 1 }} exit={{ y: 12, opacity: 0 }}>
              <div className="panel-head mono">
                <span className="demo-rec inline"><i />REC</span> work/demos/{demo.file}
                <span className="spacer">{demo.duration} · 720x814</span>
                <button className="demo-close" onClick={() => setDemoId(null)} aria-label="Close demo"><X size={16} /></button>
              </div>
              <div className="demo-lb-grid">
                <video key={demo.id} src={demo.src} poster={demo.poster} controls muted loop playsInline
                  autoPlay={!reduced} preload="metadata" aria-label={`${demo.title} demo video`} />
                <div className="demo-lb-meta">
                  <p className="mono green" style={{ fontSize: '.76rem' }}>// UI / INTERACTION ENGINEERING DEMO</p>
                  <h3>{demo.title}</h3>
                  <p>{demo.desc}</p>
                  <div className="badges">{demo.tags.map((t) => <span key={t}>{t}</span>)}</div>
                  <p className="mono" style={{ color: 'var(--faint)', fontSize: '.78rem', marginTop: '1rem' }}>
                    esc to close · muted loop · built by Anand George
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* command palette */}
      {palette && (
        <div className="overlay" onClick={() => setPalette(false)} role="dialog" aria-modal="true" aria-label="Command palette">
          <div className="palette" onClick={(e) => e.stopPropagation()}>
            <input autoFocus placeholder="> type a command…" value={query} onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && shownCmds[0]) shownCmds[0].run(); }} aria-label="Command search" />
            <ul>
              {shownCmds.map((c) => <li key={c.label}><button onClick={c.run}><span className="green">▸</span>{c.label}</button></li>)}
              {shownCmds.length === 0 && <li className="empty">command not found: {query}</li>}
            </ul>
            <p className="palette-hint">enter ↵ run first · esc close · keys 1–7 switch modules</p>
          </div>
        </div>
      )}
    </>
  );
}
