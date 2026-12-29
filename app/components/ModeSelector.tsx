'use client';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight, Award, Building2, Clapperboard, Cpu, FolderGit2, Moon, Music2,
  Pause, Play, Route, ShieldCheck, Sparkles, Sun, Workflow,
} from 'lucide-react';
import { SelectorCredentialStrip } from './CredentialShowcase';
import { CharacterPose, NLogoChip } from './Character';
import NexusAlphaVideo from './NexusAlphaVideo';
import { DEMOS, JOURNEY, LINKS, MARQUEE } from '@/content/data';
import { MS_LEARN } from '@/content/credentials';

export type Mode = 'live' | 'cinematic' | 'world';
const MODE_ORDER: Mode[] = ['live', 'cinematic', 'world'];

/* Deterministic lit-window pattern so SSR/CSR markup matches. */
const lit = (b: number, w: number) => ((b * 37 + w * 17 + 11) % 10) < 5;
const BUILDINGS = [
  { x: 0, w: 13, h: 58 }, { x: 12, w: 11, h: 74 }, { x: 22, w: 14, h: 48 },
  { x: 35, w: 10, h: 84 }, { x: 44, w: 15, h: 62 }, { x: 58, w: 11, h: 92 },
  { x: 68, w: 14, h: 56 }, { x: 81, w: 10, h: 78 }, { x: 90, w: 12, h: 64 },
];

function CityScene({ className = '' }: { className?: string }) {
  return (
    <div className={`home-city ${className}`} aria-hidden="true">
      <span className="home-moon" />
      <span className="home-stars" />
      <svg className="home-skyline" viewBox="0 0 100 100" preserveAspectRatio="none">
        {BUILDINGS.map((b, bi) => (
          <g key={bi}>
            <rect x={b.x} y={100 - b.h} width={b.w} height={b.h} className="home-bldg" />
            <rect x={b.x} y={100 - b.h} width={b.w} height="1.1" className="home-bldg-roof" />
            {Array.from({ length: Math.floor(b.h / 4.6) }, (_, r) =>
              Array.from({ length: 5 }, (_, c) =>
                lit(bi, r * 5 + c) ? (
                  <rect key={`${r}-${c}`}
                    x={b.x + 1.2 + c * ((b.w - 2.2) / 5)} y={100 - b.h + 2.6 + r * 4.6}
                    width="0.72" height="1.25"
                    className={(bi + r + c) % 6 === 0 ? 'home-win home-win-green' : 'home-win'}
                    style={{ animationDelay: `${((bi * 7 + r * 3 + c) % 9) * 0.7}s` }} />
                ) : null,
              ),
            )}
          </g>
        ))}
      </svg>
      <span className="home-crane home-crane-a"><i /><b /></span>
      <span className="home-crane home-crane-b"><i /><b /></span>
      <span className="home-holo"><i /><i /><i /></span>
      <span className="home-street" />
      <span className="home-rooftop" />
    </div>
  );
}

export default function ModeSelector({
  onChoose, onEnterModule,
}: {
  onChoose: (m: Mode) => void;
  onEnterModule?: (moduleId: string, layerId?: string) => void;
}) {
  const reduced = useReducedMotion();
  const [dawn, setDawn] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [playing, setPlaying] = useState<string | null>(null);
  const demoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const portalRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === '1') onChoose('live');
      else if (e.key === '2') onChoose('cinematic');
      else if (e.key === '3') onChoose('world');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onChoose]);

  const enterModule = (id: string, layerId?: string) => {
    if (onEnterModule) onEnterModule(id, layerId);
    else onChoose('live');
  };
  const scrollTo = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });

  const cards = [
    { icon: Sparkles, title: 'ASSIST', sub: 'Grounded knowledge assistants', cls: 'hc-assist', act: () => enterModule('system', 'assist') },
    { icon: Workflow, title: 'FLOW', sub: 'Automation · human override', cls: 'hc-flow', act: () => enterModule('system', 'flow') },
    { icon: Award, title: 'Credentials Vault', sub: '20 verified badges · by value', cls: 'hc-vault', act: () => enterModule('security') },
    { icon: FolderGit2, title: 'Projects District', sub: 'Demos, repos & builds', cls: 'hc-projects', act: () => scrollTo('home-projects') },
    { icon: Building2, title: 'System HQ', sub: 'ASSIST · FLOW · ETHERA · SYNAPSE', cls: 'hc-hq', act: () => onChoose('world') },
    { icon: Route, title: 'Journey', sub: '2016 → DigiNexAI', cls: 'hc-journey', act: () => scrollTo('home-journey') },
  ];

  const modes: { mode: Mode; icon: typeof Play; tag: string; title: string; desc: string }[] = [
    { mode: 'live', icon: Play, tag: 'MODE 01 · KEY 1', title: 'Live Ops Simulation', desc: 'Run the operations floor — approve at the human gate, inject chaos.' },
    { mode: 'cinematic', icon: Clapperboard, tag: 'MODE 02 · KEY 2', title: 'Cinematic Story', desc: 'Scroll the film: 2016 → network → chaos → intelligence.' },
    { mode: 'world', icon: Building2, tag: 'MODE 03 · KEY 3', title: 'Explore My World', desc: 'Walk the rooftops with NEXUS, door by door.' },
  ];

  const fade = (delay: number) => ({
    initial: reduced ? false : { opacity: 0, y: 22 },
    animate: { opacity: 1, y: 0 },
    transition: { delay, duration: 0.75, ease: [0.22, 1, 0.36, 1] as const },
  });

  return (
    <div className={`home ${dawn ? 'home-dawn' : ''}`} id="home-top">
      {/* ===== top nav ===== */}
      <header className="home-nav">
        <a className="home-brand" href="#home-top" onClick={(e) => { e.preventDefault(); scrollTo('home-top'); }}>
          <NLogoChip size={30} />
          <span>Anand<b> George</b></span>
        </a>
        <nav className="home-links" aria-label="Home sections">
          <button onClick={() => scrollTo('home-top')}>Home</button>
          <button onClick={() => enterModule('identity')}>About</button>
          <button onClick={() => scrollTo('home-badges')}>Skills</button>
          <button onClick={() => scrollTo('home-projects')}>Projects</button>
          <button onClick={() => scrollTo('home-journey')}>Journey</button>
          <button onClick={() => enterModule('connect')}>Contact</button>
        </nav>
        <div className="home-nav-right">
          <button className="home-theme" onClick={() => setDawn((v) => !v)}
            aria-label={dawn ? 'Switch scene to night' : 'Switch scene to dawn'}
            aria-pressed={dawn}>
            {dawn ? <Moon size={16} /> : <Sun size={16} />}
          </button>
          <button className="home-connect" onClick={() => enterModule('connect')}>Let&apos;s Connect</button>
        </div>
      </header>

      {/* ===== hero: night city ===== */}
      <section className="home-hero" aria-label="Introduction">
        <CityScene />
        <div className="home-hero-shade" aria-hidden="true" />

        <ol className="home-rail" aria-hidden="true">
          {['Home', 'Proof', 'Modes', 'Projects', 'Journey', 'Connect'].map((s, i) => (
            <li key={s} className={i === 0 ? 'on' : ''}><span>{String(i + 1).padStart(2, '0')}</span>{s}</li>
          ))}
        </ol>

        <div className="home-hero-grid">
          <div className="home-copy">
            <motion.p className="home-hello" {...fade(0.1)}>Hello, I&apos;m <b>Anand George</b></motion.p>
            <motion.h1 {...fade(0.2)}>
              A Builder of<br />Ideas <em>&amp;</em> Experiences.
            </motion.h1>
            <motion.p className="home-line" {...fade(0.34)}>
              I ran the operations. <em>Now I build the intelligence.</em>
            </motion.p>
            <motion.p className="home-sub" {...fade(0.44)}>
              10 years across 14 GCC branches of regulated immigration operations —
              now building governed AI systems at DigiNexAI: ASSIST · FLOW · ETHERA · SYNAPSE.
            </motion.p>
            <motion.div className="home-ctas" {...fade(0.54)}>
              <button className="home-cta-primary" onClick={() => onChoose('world')}>
                Explore My World <ArrowRight size={16} />
              </button>
              <button className="home-cta-ghost" onClick={() => scrollTo('home-projects')}>
                View Projects
              </button>
            </motion.div>
            <motion.div className="home-tech" {...fade(0.64)}>
              <span>Tech I Work With</span>
              <div>
                {MARQUEE.slice(0, 7).map((t) => <i key={t}>{t}</i>)}
              </div>
            </motion.div>
          </div>

          <div className="home-scene">
            <div className="home-scene-panel">
              <CityScene className="home-city-mobile" />
              <div className="home-nexus" aria-hidden="true">
                <span className="home-nexus-shadow" />
                {/* solid silhouette backing stays behind the animated clip;
                    the static pose is only a pre-play / no-alpha fallback */}
                {[0, 1, 2, 3].map((i) => (
                  <CharacterPose key={i} pose="side" className="home-nexus-solid" decorative sizes="(max-width:820px) 34vw, 240px" />
                ))}
                <NexusAlphaVideo
                  src="/character/nexus-idle.webm"
                  className="home-nexus-video"
                  label="NEXUS robot character animated on the rooftop"
                  fallback={<CharacterPose pose="side" priority sizes="(max-width:820px) 34vw, 240px" />}
                />
              </div>
            </div>
            <p className="home-scroll-hint mono" aria-hidden="true">
              <span className="home-mouse"><i /></span> Scroll to explore
            </p>
          </div>

          <motion.div id="home-badges" className="home-badges" {...fade(0.74)}>
            <SelectorCredentialStrip />
          </motion.div>

          <div className="home-cards">
            {cards.map((c, i) => (
              <motion.button key={c.title} type="button"
                className={`home-card ${c.cls}`}
                onClick={c.act}
                initial={reduced ? false : { opacity: 0, y: 14, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.55 + i * 0.13, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                aria-label={`${c.title} — ${c.sub}`}>
                <c.icon size={17} />
                <span><b>{c.title}</b><small>{c.sub}</small></span>
              </motion.button>
            ))}
          </div>
        </div>

        {/* bottom strip: journey timeline + focus card */}
        <div className="home-hero-foot">
          <div className="home-journey-strip">
            <p>My Journey So Far</p>
            <ol>
              {JOURNEY.filter((_, i) => [0, 2, 4, 5, 6].includes(i)).map((j) => (
                <li key={j.year + j.role}>
                  <i />
                  <b>{j.role.split(' — ')[1] ?? j.role}</b>
                  <small>{j.year}</small>
                </li>
              ))}
            </ol>
          </div>
          <div className={`home-focus ${focusMode ? 'on' : ''}`}>
            <div className="home-focus-head">
              <Music2 size={15} />
              <span>{focusMode ? 'Currently vibing' : 'Focus Mode'}</span>
              <span className="home-eq" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /></span>
            </div>
            <p>Deep work · governed AI systems</p>
            <button onClick={() => setFocusMode((v) => !v)} aria-pressed={focusMode}>
              {focusMode ? <Pause size={14} /> : <Play size={14} />}
              {focusMode ? 'Pause focus' : 'Start focus'}
            </button>
          </div>
        </div>
      </section>

      {/* ===== three modes ===== */}
      <section className="home-section" aria-label="Choose how to enter">
        <p className="home-eyebrow mono">02 · CHOOSE HOW YOU ENTER — KEYS 1 / 2 / 3</p>
        <div className="home-modes">
          {modes.map((m, i) => (
            <button key={m.mode} ref={(el) => { portalRefs.current[i] = el; }} type="button"
              className="home-mode" onClick={() => onChoose(m.mode)}
              aria-label={`Enter ${m.title}`}>
              <span className="home-mode-tag mono"><m.icon size={13} /> {m.tag}</span>
              <b>{m.title}</b>
              <small>{m.desc}</small>
              <span className="home-mode-cta">enter <ArrowRight size={14} /></span>
            </button>
          ))}
        </div>
      </section>

      {/* ===== featured projects ===== */}
      <section className="home-section" id="home-projects" aria-label="Featured projects">
        <div className="home-sec-head">
          <div>
            <p className="home-eyebrow mono">03 · MY FEATURED PROJECTS</p>
            <h2>Things I&apos;ve <em>Built</em></h2>
            <p>Real interface engineering demos — hover or tap to play. Full repos live in Live Ops.</p>
          </div>
          <button className="home-cta-ghost" onClick={() => enterModule('work')}>
            View All Projects <ArrowRight size={15} />
          </button>
        </div>
        <div className="home-projects-grid">
          <div className="home-demo-row">
            {DEMOS.map((d) => (
              <article key={d.id} className="home-demo">
                <button type="button" className="home-demo-media"
                  aria-label={`${playing === d.id ? 'Pause' : 'Play'} ${d.title} demo`}
                  onMouseEnter={() => { if (!reduced) { demoRefs.current[d.id]?.play().catch(() => {}); setPlaying(d.id); } }}
                  onMouseLeave={() => { demoRefs.current[d.id]?.pause(); setPlaying(null); }}
                  onClick={() => {
                    const v = demoRefs.current[d.id];
                    if (!v) return;
                    if (v.paused) { v.play().catch(() => {}); setPlaying(d.id); }
                    else { v.pause(); setPlaying(null); }
                  }}>
                  <video ref={(el) => { demoRefs.current[d.id] = el; }}
                    src={d.src} poster={d.poster} muted loop playsInline preload="none" />
                  <span className="home-demo-play">{playing === d.id ? <Pause size={16} /> : <Play size={16} />}</span>
                  <span className="home-demo-dur mono">{d.duration}</span>
                </button>
                <h3>{d.title}</h3>
                <p>{d.desc.split(': ').slice(1).join(': ') || d.desc}</p>
                <div className="home-demo-tags">{d.tags.map((t) => <i key={t}>{t}</i>)}</div>
              </article>
            ))}
          </div>
          <aside className="home-stats" aria-label="Proof in numbers">
            <div><Cpu size={18} /><b>10+</b><span>Years in operations &amp; building</span></div>
            <div><Building2 size={18} /><b>14</b><span>GCC branches led</span></div>
            <div><ShieldCheck size={18} /><b>20</b><span>Verified Credly badges</span></div>
            <div><Award size={18} /><b>{Math.round(MS_LEARN.xp / 1000)}k</b><span>Microsoft Learn XP · Level {MS_LEARN.level}</span></div>
          </aside>
        </div>
      </section>

      {/* ===== journey ===== */}
      <section className="home-section" id="home-journey" aria-label="Journey">
        <p className="home-eyebrow mono">04 · MY JOURNEY</p>
        <h2>The Path That <em>Shaped Me</em></h2>
        <ol className="home-path">
          {JOURNEY.map((j) => (
            <li key={j.year + j.role}>
              <span className="home-path-year mono">{j.year}</span>
              <i aria-hidden="true" />
              <b>{j.role}</b>
              <small>{j.place} · {j.proof}</small>
              <em>{j.skill}</em>
            </li>
          ))}
        </ol>
        <div className="home-foot-cta">
          <Image src="/images/avatar.webp" alt="Anand George" width={54} height={54} />
          <div>
            <b>Built to think. Designed to execute. Engineered to scale.</b>
            <span>DigiNexAI · Dubai, UAE · <a href={LINKS.diginexai} target="_blank" rel="noreferrer">diginexai.dev ↗</a></span>
          </div>
          <button className="home-cta-primary" onClick={() => enterModule('connect')}>
            Let&apos;s Work Together <ArrowRight size={15} />
          </button>
        </div>
      </section>
    </div>
  );
}
