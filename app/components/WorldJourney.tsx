'use client';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import {
  motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform,
} from 'motion/react';
import {
  ArrowRight, BadgeCheck, Building2, Download, Folder, GitBranch, Mail, Network, Pause, Play,
} from 'lucide-react';
import { DEMOS, EMAIL, JOURNEY, LAYERS, LINKS, type Demo } from '@/content/data';
import { CREDLY_BADGES_BY_VALUE, MS_LEARN } from '@/content/credentials';
import { BadgeArt } from './CredentialShowcase';
import { CharacterPose, type Pose } from './Character';
import NexusAlphaVideo from './NexusAlphaVideo';

type Props = {
  onEnterLive: () => void;
  onEnterWork: () => void;
  onEnterSecurity: () => void;
};

const STOPS = [
  { id: 'identity', label: 'Identity Tower', short: 'Identity', icon: Building2, kicker: 'STOP 01 · THE OPERATOR' },
  { id: 'credentials', label: 'Credentials Vault', short: 'Credentials', icon: BadgeCheck, kicker: 'STOP 02 · PROOF, RANKED BY VALUE' },
  { id: 'system', label: 'System HQ', short: 'System', icon: Network, kicker: 'STOP 03 · DIGINEXAI ARCHITECTURE' },
  { id: 'projects', label: 'Projects District', short: 'Projects', icon: Folder, kicker: 'STOP 04 · SHIPPED WORK' },
  { id: 'journey', label: 'Journey Line', short: 'Journey', icon: GitBranch, kicker: 'STOP 05 · 2016 → NOW' },
  { id: 'contact', label: 'Contact Gate', short: 'Contact', icon: Mail, kicker: 'STOP 06 · HUMAN ON THE OTHER SIDE' },
] as const;

/* cutout pose per stop — shown as his little hologram buddy at each building
   while the realistic animated NEXUS (video) is the traveller himself. */
const STOP_POSES: Pose[] = ['wave', 'inspect', 'keyboard', 'keyboard', 'walk', 'shy'];

/* Deterministic pseudo-random so SSR/CSR markup matches. */
const rand = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/* Scroll progress -> stop offset, with a dwell at each stop while its card opens,
   then a travel phase to the next building. */
function offsetFor(p: number) {
  if (p <= 0) return 0;
  if (p >= 1) return STOPS.length - 1;
  const seg = p * (STOPS.length - 1);
  const i = Math.min(STOPS.length - 2, Math.floor(seg));
  const frac = seg - i;
  const t = Math.min(1, Math.max(0, (frac - 0.42) / 0.58));
  const eased = t * t * (3 - 2 * t);
  return i + eased;
}
function travelling(p: number) {
  if (p <= 0 || p >= 1) return false;
  const seg = p * (STOPS.length - 1);
  return seg - Math.floor(seg) > 0.42;
}

/* ---------- NEXUS traveller: Anand's transparent action videos —
   run clip while travelling between stops (flipped to travel
   direction; clip faces right natively), idle clip at each stop.
   Static pose only as pre-play / no-alpha fallback. ---------- */
function CharacterTraveller({ active, walking, facing }: {
  active: number; walking: boolean; facing: 1 | -1;
}) {
  /* arrival hop + sparkle burst each time a new stop opens */
  const [arrived, setArrived] = useState(false);
  const firstStop = useRef(true);
  useEffect(() => {
    if (firstStop.current) { firstStop.current = false; return; }
    setArrived(true);
    const t = setTimeout(() => setArrived(false), 820);
    return () => clearTimeout(t);
  }, [active]);
  const pose: Pose = walking ? 'walk' : STOP_POSES[active];
  return (
    <div className={`char-traveller ${walking ? 'walking' : 'idle'} ${facing === 1 ? 'face-right' : 'face-left'} ${arrived ? 'arrived' : ''}`} data-nexus-traveller={pose}>
      {arrived && <span className="world-arrive-fx" aria-hidden="true"><i>✨</i><i>⚡</i><i>✨</i></span>}
      <span className="operator-shadow" aria-hidden="true" />
      <span className="world-traveller-sprite">
        <CharacterPose pose={pose} className="world-traveller-solid" decorative sizes="150px" />
        <NexusAlphaVideo
          src="/character/nexus-run.webm"
          className="world-traveller-video world-traveller-run-clip"
          active={walking}
          flip={facing === -1}
          label="NEXUS running between buildings"
          fallback={<CharacterPose pose="walk" sizes="150px" />}
        />
        <NexusAlphaVideo
          src="/character/nexus-idle.webm"
          className="world-traveller-video world-traveller-idle-clip"
          active={!walking}
          label="NEXUS animated at this stop"
          fallback={<CharacterPose pose={pose} sizes="150px" />}
        />
      </span>
    </div>
  );
}

/* ---------- buildings ---------- */
function Windows({ seed, cols, rows, lit }: { seed: number; cols: number; rows: number; lit: boolean }) {
  return (
    <span className="world-windows" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }} aria-hidden="true">
      {Array.from({ length: cols * rows }, (_, i) => {
        const r = rand(seed + i * 3.7);
        const cls = r > 0.72 ? 'w-amber' : r > 0.58 ? 'w-green' : r > 0.5 ? 'w-dim' : '';
        const twinkle = r > 0.62 ? 'w-twinkle' : '';
        return <i key={i} className={`${cls} ${twinkle} ${lit && r > 0.42 ? 'w-on' : ''}`}
          style={{ animationDelay: `${(r * 4).toFixed(2)}s`, animationDuration: `${(2.4 + r * 3).toFixed(2)}s` }} />;
      })}
    </span>
  );
}

const BUILDINGS: { left: string; width: string; height: string; cols: number; rows: number; roof?: string }[][] = [
  [
    { left: '54%', width: '17%', height: '52%', cols: 5, rows: 11, roof: 'antenna' },
    { left: '72%', width: '13%', height: '38%', cols: 4, rows: 8 },
    { left: '86%', width: '12%', height: '46%', cols: 4, rows: 10, roof: 'crane' },
  ],
  [
    { left: '56%', width: '15%', height: '44%', cols: 5, rows: 9, roof: 'vault' },
    { left: '72%', width: '18%', height: '56%', cols: 6, rows: 12 },
    { left: '90%', width: '10%', height: '34%', cols: 3, rows: 7 },
  ],
  [
    { left: '53%', width: '14%', height: '48%', cols: 4, rows: 10 },
    { left: '68%', width: '17%', height: '60%', cols: 6, rows: 13, roof: 'hologram' },
    { left: '86%', width: '12%', height: '40%', cols: 4, rows: 8, roof: 'crane' },
  ],
  [
    { left: '54%', width: '16%', height: '40%', cols: 5, rows: 8 },
    { left: '71%', width: '14%', height: '54%', cols: 5, rows: 11, roof: 'antenna' },
    { left: '86%', width: '12%', height: '36%', cols: 4, rows: 7 },
  ],
  [
    { left: '55%', width: '13%', height: '36%', cols: 4, rows: 7 },
    { left: '69%', width: '16%', height: '50%', cols: 5, rows: 10, roof: 'crane' },
    { left: '86%', width: '12%', height: '44%', cols: 4, rows: 9 },
  ],
  [
    { left: '55%', width: '15%', height: '46%', cols: 5, rows: 10, roof: 'gate' },
    { left: '71%', width: '14%', height: '38%', cols: 4, rows: 8 },
    { left: '86%', width: '12%', height: '52%', cols: 4, rows: 11, roof: 'antenna' },
  ],
];

function RoofProp({ kind }: { kind?: string }) {
  if (!kind) return null;
  if (kind === 'crane') return (
    <svg className="roof-prop roof-crane" viewBox="0 0 120 70" aria-hidden="true">
      <path d="M18 70 V8 M6 14 H112 M18 8 L66 14 M18 8 L4 14 M92 14 V34" />
      <rect x="84" y="34" width="16" height="10" />
      <circle cx="18" cy="6" r="3" className="beacon" />
    </svg>
  );
  if (kind === 'hologram') return (
    <span className="roof-prop roof-hologram" aria-hidden="true"><i /><i /><b /></span>
  );
  if (kind === 'vault') return <span className="roof-prop roof-vault" aria-hidden="true">◆</span>;
  if (kind === 'gate') return <span className="roof-prop roof-gate" aria-hidden="true" />;
  return (
    <svg className="roof-prop roof-antenna" viewBox="0 0 30 64" aria-hidden="true">
      <path d="M15 64 V10 M6 24 H24 M9 36 H21" /><circle cx="15" cy="7" r="3.5" className="beacon" />
    </svg>
  );
}

/* ---------- stop card contents ---------- */
function DemoThumb({ demo, autoplay = false }: { demo: Demo; autoplay?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const play = () => { const v = ref.current; if (v) { v.muted = true; v.play().catch(() => {}); } };
  const pause = () => { ref.current?.pause(); };
  /* Projects stop open = demos play themselves, muted loop, no hover/tap
     needed; closing the stop pauses them again. */
  useEffect(() => { if (autoplay) play(); else pause(); }, [autoplay]);
  return (
    <figure className="world-demo" onMouseEnter={play} onMouseLeave={() => { if (!autoplay) pause(); }}>
      <video ref={ref} src={demo.src} poster={demo.poster} muted loop playsInline
        preload={autoplay ? 'auto' : 'metadata'} autoPlay={autoplay}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        aria-label={`${demo.title} demo video`} />
      <button type="button" className="world-demo-btn" onClick={() => (playing ? pause() : play())}
        aria-label={`${playing ? 'Pause' : 'Play'} ${demo.title} demo`}>
        {playing ? <Pause size={15} /> : <Play size={15} />}
      </button>
      <figcaption>{demo.title.split(' — ')[0]}<span>{demo.duration}</span></figcaption>
    </figure>
  );
}

/* Animated NEXUS clip panel for a stop card — replaces the old static
   photo panels. Only the open stop's clip plays. */
function WorldClip({ src, pose, caption, open }: {
  src: string; pose: Pose; caption: string; open: boolean;
}) {
  return (
    <figure className="world-clip">
      <NexusAlphaVideo src={src} className="world-clip-video" active={open}
        label={`NEXUS animated — ${caption}`}
        fallback={<CharacterPose pose={pose} sizes="120px" />} />
      <figcaption className="mono">{caption}</figcaption>
    </figure>
  );
}

function StopContent({ index, open, animate, onEnterLive, onEnterWork, onEnterSecurity }:
  { index: number; open: boolean; animate: boolean } & Props) {
  if (index === 0) return (
    <div className="world-identity">
      <WorldClip src="/character/nexus-idle.webm" pose="wave" caption="NEXUS · live" open={open} />
      <div>
        <h3 className="world-identity-name">
          <Image className="world-identity-avatar" src="/images/bw-portrait.webp" alt="Anand George" width={96} height={96} loading="lazy" sizes="48px" />
          Anand George
        </h3>
        <p className="world-role">AI &amp; Automation Developer · Operations Transformation Lead · DigiNexAI</p>
        <p>I ran the operations. <em>Now I build the intelligence.</em> Ten years of regulated
          immigration operations across 14 GCC branches, now building the governed AI systems that run them.</p>
        <div className="world-chips"><span>10+ years</span><span>14 GCC branches</span><span>−15% human error</span><span>Dubai, UAE</span></div>
      </div>
    </div>
  );
  if (index === 1) return (
    <div className="world-stop-row">
      <WorldClip src="/character/nexus-badge.webm" pose="inspect" caption="pushing proof out" open={open} />
      <div className="world-stop-main">
      <div className="world-badges">
        {CREDLY_BADGES_BY_VALUE.slice(0, 6).map((b) => (
          <a key={b.rank} href={b.verifyUrl} target="_blank" rel="noreferrer"
            aria-label={`Rank ${b.rank}: ${b.name} — verify on Credly`} title={`#${b.rank} ${b.name} · ${b.issuer}`}>
            <BadgeArt badge={b} size={62} /><span>#{b.rank}</span>
          </a>
        ))}
      </div>
      <p className="world-note">Top 6 of <b>20 verified Credly badges</b>, ranked by value — every one links to its
        verification page. Microsoft Learn <b>Level {MS_LEARN.level}</b> · {MS_LEARN.xp.toLocaleString()} XP · {MS_LEARN.badges} badges · {MS_LEARN.trophies} trophies.</p>
      <button type="button" className="btn btn-sm" onClick={onEnterSecurity}>open the full vault <ArrowRight size={14} /></button>
      </div>
    </div>
  );
  if (index === 2) return (
    <div className="world-stop-row">
      <WorldClip src="/character/nexus-run.webm" pose="keyboard" caption="systems in motion" open={open} />
      <div className="world-stop-main">
      <div className="world-layers">
      {LAYERS.map((l) => (
        <article key={l.id}>
          <h4>{l.name}</h4><p className="world-layer-tag">{l.tag}</p>
          <p>{l.guardrail}</p>
        </article>
      ))}
      </div>
      <p className="world-note">Built to <em>think</em>. Designed to <em>execute</em>. Engineered to <em>scale</em> — automation
        prepares and routes, accountable humans sign off.</p>
      </div>
    </div>
  );
  if (index === 3) return (
    <div>
      <div className="world-demos">{DEMOS.map((d) => <DemoThumb key={d.id} demo={d} autoplay={open && animate} />)}</div>
      <p className="world-note">Five UI / interaction engineering demos — playing live. Behind them:
        30 public GitHub repositories, Eurovina, TGA automation, prompts library.</p>
      <button type="button" className="btn btn-sm" onClick={onEnterWork}>enter projects district <ArrowRight size={14} /></button>
    </div>
  );
  if (index === 4) return (
    <>
    <div className="world-journey-banner">
      <WorldClip src="/character/nexus-jump.webm" pose="walk" caption="next chapter" open={open} />
      <p className="world-note">Ten years, six chapters — every jump landed in a harder
        operation, until he started building the systems himself.</p>
    </div>
    <ol className="world-journey">
      {JOURNEY.map((j) => (
        <li key={j.year + j.role}>
          <span className="world-j-year mono">{j.year}</span>
          <span><b>{j.role}</b><small>{j.place} · {j.proof}</small></span>
        </li>
      ))}
    </ol>
    </>
  );
  return (
    <div className="world-stop-row">
      <WorldClip src="/character/nexus-idle.webm" pose="shy" caption="say hello" open={open} />
      <div className="world-stop-main">
      <p className="world-note">Dubai, UAE — open to AI transformation and techno-functional roles.
        One gate, a human on the other side, reply within 24h.</p>
      <div className="world-contact-actions">
        <a className="btn btn-sm" href={`mailto:${EMAIL}`}><Mail size={14} /> {EMAIL}</a>
        <a className="btn btn-ghost btn-sm" href="/cv/Anand_George_Resume_Brief.pdf" download><Download size={14} /> resume_brief.pdf</a>
        <a className="btn btn-ghost btn-sm" href="/cv/Anand_George_CV_Detailed.pdf" download><Download size={14} /> cv_detailed.pdf</a>
      </div>
      <div className="world-socials mono">
        <a href={LINKS.linkedin} target="_blank" rel="noreferrer">linkedin ↗</a>
        <a href={LINKS.github} target="_blank" rel="noreferrer">github ↗</a>
        <a href={LINKS.gdev} target="_blank" rel="noreferrer">g.dev/agm_dev ↗</a>
        <a href={LINKS.credly} target="_blank" rel="noreferrer">credly ↗</a>
        <a href={LINKS.diginexai} target="_blank" rel="noreferrer">diginexai.dev ↗</a>
      </div>
      <button type="button" className="btn btn-sm world-live-cta" onClick={onEnterLive}>
        ▶ switch to Live Ops Simulation
      </button>
      </div>
    </div>
  );
}

function StopCard({ index, open, animate = true, ...props }:
  { index: number; open: boolean; animate?: boolean } & Props) {
  const stop = STOPS[index];
  const Icon = stop.icon;
  return (
    <article className={`world-card ${open ? 'open' : ''}`} aria-label={stop.label}>
      <header>
        <span className="world-card-icon"><Icon size={17} /></span>
        <span>
          <small className="mono">{stop.kicker}</small>
          <h2>{stop.label}</h2>
        </span>
        <span className="world-card-state mono">{open ? '● OPEN' : '○ scroll'}</span>
      </header>
      <div className="world-card-body" aria-hidden={!open}>
        <StopContent index={index} open={open} animate={animate} {...props} />
      </div>
    </article>
  );
}

/* ---------- skyline layers ---------- */
function SkylineLayer({ count, seed, className }: { count: number; seed: number; className: string }) {
  return (
    <div className={`world-skyline ${className}`} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const h = 22 + rand(seed + i * 1.3) * 46;
        const w = 3.2 + rand(seed + i * 2.9) * 4.5;
        return <span key={i} style={{ height: `${h}%`, width: `${w}vw` }} />;
      })}
    </div>
  );
}

const STARS = Array.from({ length: 80 }, (_, i) => ({
  left: `${rand(i * 1.7) * 100}%`, top: `${rand(i * 2.3) * 46}%`,
  size: 1 + rand(i * 3.1) * 2, delay: `${rand(i * 4.7) * 4}s`,
}));

/* ---------- reduced-motion: static stacked chapters ---------- */
function WorldStatic(props: Props) {
  return (
    <div className="world-static">
      <div className="world-static-hero">
        <p className="mono green">// EXPLORE MY WORLD — NIGHT CITY, SIX STOPS</p>
        <h2>Scroll the city.<br /><em>Every door is open.</em></h2>
        <span className="world-static-clip">
          <NexusAlphaVideo src="/character/nexus-idle.webm" label="NEXUS animated"
            fallback={<CharacterPose pose="wave" sizes="132px" />} />
        </span>
      </div>
      {STOPS.map((s, i) => (
        <section key={s.id} className="world-static-stop" aria-label={s.label}>
          <StopCard index={i} open animate={false} {...props} />
        </section>
      ))}
    </div>
  );
}

/* ---------- main scroll-driven scene ---------- */
export default function WorldJourney(props: Props) {
  const reduced = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [walking, setWalking] = useState(false);
  const [facing, setFacing] = useState<1 | -1>(1);
  const prevP = useRef(0);
  const walkTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { scrollYProgress } = useScroll({ target: trackRef, offset: ['start start', 'end end'] });
  const smooth = useSpring(scrollYProgress, { stiffness: 85, damping: 24, mass: 0.45 });
  const offset = useTransform(smooth, offsetFor);
  const stripX = useTransform(offset, (v) => `${-v * 100}vw`);
  const midX = useTransform(offset, (v) => `${-v * 34}vw`);
  const farX = useTransform(offset, (v) => `${-v * 14}vw`);
  const moonX = useTransform(offset, (v) => `${-v * 4}vw`);
  const charShift = useTransform(smooth, (p) => {
    if (p <= 0 || p >= 1) return '0vw';
    const seg = p * (STOPS.length - 1);
    const frac = seg - Math.floor(seg);
    const t = Math.min(1, Math.max(0, (frac - 0.42) / 0.58));
    return `${Math.sin(t * Math.PI) * 7}vw`;
  });

  useMotionValueEvent(smooth, 'change', (p) => {
    const next = Math.round(offsetFor(p));
    setActive((cur) => (cur === next ? cur : next));
    const delta = p - prevP.current;
    if (Math.abs(delta) > 0.0004) setFacing(delta > 0 ? 1 : -1);
    prevP.current = p;
    if (travelling(p) && Math.abs(delta) > 0.0002) {
      setWalking(true);
      if (walkTimer.current) clearTimeout(walkTimer.current);
      /* run pose persists 900ms after scroll ends / arrival dwell
         begins, so the run clip is actually seen before idle */
      walkTimer.current = setTimeout(() => setWalking(false), 900);
    }
  });
  useEffect(() => () => { if (walkTimer.current) clearTimeout(walkTimer.current); }, []);

  if (reduced) return <WorldStatic {...props} />;

  const goStop = (i: number) => {
    const track = trackRef.current; if (!track) return;
    const p = i === STOPS.length - 1 ? 1 : (i + 0.2) / (STOPS.length - 1);
    const top = track.offsetTop + p * (track.offsetHeight - window.innerHeight);
    window.scrollTo({ top, behavior: 'smooth' });
  };

  return (
    <div className="world-track" ref={trackRef}>
      <div className="world-scene" role="region" aria-label="Explore my world — scroll to walk the night city">
        {/* sky */}
        <div className="world-sky" aria-hidden="true">
          {STARS.map((s, i) => (
            <i key={i} className="world-star" style={{ left: s.left, top: s.top, width: s.size, height: s.size, animationDelay: s.delay }} />
          ))}
        </div>
        <motion.div className="world-moon" style={{ x: moonX }} aria-hidden="true" />
        <motion.div className="world-layer world-layer-far" style={{ x: farX }} aria-hidden="true">
          <SkylineLayer count={46} seed={11} className="sky-far" />
        </motion.div>
        <motion.div className="world-layer world-layer-mid" style={{ x: midX }} aria-hidden="true">
          <SkylineLayer count={34} seed={47} className="sky-mid" />
        </motion.div>

        {/* heading */}
        <div className="world-heading">
          <p className="mono green">// EXPLORE MY WORLD · {STOPS[active].kicker}</p>
          {active === 0 && <h2>Scroll the city.<br /><em>He opens every door.</em></h2>}
        </div>

        {/* travelling city strip: one 100vw panel per stop */}
        <motion.div className="world-strip" style={{ x: stripX }}>
          {STOPS.map((stop, i) => (
            <section key={stop.id} className={`world-panel ${active === i ? 'active' : ''}`} aria-label={stop.label}>
              {BUILDINGS[i].map((b, bi) => (
                <div key={bi} className="world-building" style={{ left: b.left, width: b.width, height: b.height }}>
                  <RoofProp kind={b.roof} />
                  <Windows seed={i * 100 + bi * 37} cols={b.cols} rows={b.rows} lit={active === i} />
                </div>
              ))}
              <div className="world-rooftop" aria-hidden="true">
                <span className="roof-unit" /><span className="roof-unit small" /><span className="roof-rail" />
              </div>
              <StopCard index={i} open={active === i} {...props} />
            </section>
          ))}
        </motion.div>

        {/* character */}
        <motion.div className="world-character" style={{ x: charShift }}>
          <CharacterTraveller active={active} walking={walking} facing={facing} />
        </motion.div>

        {/* journey timeline */}
        <nav className="world-timeline" aria-label="World stops">
          <div className="world-timeline-track">
            <motion.span className="world-timeline-fill" style={{ scaleX: smooth }} />
            {STOPS.map((s, i) => (
              <button key={s.id} type="button" className={active === i ? 'on' : active > i ? 'done' : ''}
                style={{ left: `${(i / (STOPS.length - 1)) * 100}%` }}
                onClick={() => goStop(i)} aria-label={`Go to ${s.label}`} aria-current={active === i ? 'true' : undefined}>
                <i /><span>{s.short}</span>
              </button>
            ))}
          </div>
          <p className="world-scroll-hint mono">
            {active === STOPS.length - 1 ? 'end of the line — gate open ↑' : 'scroll to walk →'}
          </p>
        </nav>
      </div>
    </div>
  );
}
