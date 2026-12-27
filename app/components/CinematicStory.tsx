'use client';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { ArrowRight, Check, Copy, Download, Play } from 'lucide-react';
import { DEMOS, EMAIL, LAYERS, LINKS } from '@/content/data';
import { MS_LEARN, TOP_CREDLY_BADGES } from '@/content/credentials';
import { BadgeArt, CinematicCredentialStrip } from './CredentialShowcase';
import { CharacterPose, NLogoChip } from './Character';

/* ============================================================
   CINEMATIC STORY — scroll the journey. 2016 → intelligence.
   ============================================================ */

function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y: 44 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-18% 0px' }}
      transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function CountTo({ value, suffix = '', prefix = '' }: { value: number; suffix?: string; prefix?: string }) {
  const reduced = useReducedMotion();
  const [n, setN] = useState(reduced ? value : 0);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (reduced) { setN(value); return; }
    const el = ref.current; if (!el) return;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - t0) / 1600);
        setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value, reduced]);
  return <span ref={ref}>{prefix}{n}{suffix}</span>;
}

const BRANCHES = [
  { code: 'DXB', x: 62, y: 46, main: true }, { code: 'AUH', x: 52, y: 54 }, { code: 'SHJ', x: 67, y: 41 },
  { code: 'KWI', x: 30, y: 26 }, { code: 'DOH', x: 40, y: 40 }, { code: 'MCT', x: 76, y: 58 },
  { code: 'RUH', x: 34, y: 52 }, { code: 'BAH', x: 38, y: 33 }, { code: 'JED', x: 14, y: 48 },
  { code: 'DMM', x: 36, y: 38 }, { code: 'AJM', x: 70, y: 38 }, { code: 'RAK', x: 72, y: 34 },
  { code: 'FUJ', x: 74, y: 44 }, { code: 'ALA', x: 57, y: 60 },
];

function BranchMap() {
  const reduced = useReducedMotion();
  return (
    <svg className="branch-map" viewBox="0 0 100 78" role="img" aria-label="Map of 14 GCC branches: Dubai, Abu Dhabi, Sharjah, Kuwait, Doha, Muscat, Riyadh and more">
      {BRANCHES.filter((b) => !b.main).map((b) => (
        <line key={`l-${b.code}`} x1={62} y1={46} x2={b.x} y2={b.y} className="branch-line" />
      ))}
      {BRANCHES.map((b, i) => (
        <motion.g key={b.code}
          initial={reduced ? false : { opacity: 0, scale: 0 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: '-15% 0px' }}
          transition={{ delay: 0.15 + i * 0.13, type: 'spring', stiffness: 260, damping: 16 }}
          style={{ transformOrigin: `${b.x}px ${b.y}px` }}
        >
          <circle cx={b.x} cy={b.y} r={b.main ? 2.6 : 1.5} className={b.main ? 'branch-dot main' : 'branch-dot'} />
          <text x={b.x} y={b.y - 3.4} textAnchor="middle" className="branch-label">{b.code}</text>
        </motion.g>
      ))}
    </svg>
  );
}

const CHAOS_WORDS = [
  'REFUSED', 'missing document', 'SLA BREACH', 'manual entry', 'copy-paste error',
  'escalation!!', 'wrong form', 'deadline missed', 'queue: 214', 'rework', 'lost file',
  'human error', 'overtime', 'appeal window closing', 'spreadsheet v47_final_FINAL',
];

export default function CinematicStory({ onEnterLive, onEnterSecurity }: { onEnterLive: () => void; onEnterSecurity?: () => void }) {
  const reduced = useReducedMotion();
  const [copied, setCopied] = useState(false);
  const [activeChapter, setActiveChapter] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const demoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 });
  const heroY = useTransform(scrollYProgress, [0, 0.12], [0, reduced ? 0 : -70]);

  useEffect(() => {
    const chapters = rootRef.current?.querySelectorAll('[data-chapter]');
    if (!chapters?.length) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) setActiveChapter(Number((e.target as HTMLElement).dataset.chapter));
      }),
      { rootMargin: '-45% 0px -45% 0px' },
    );
    chapters.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);

  const jump = (i: number) => {
    rootRef.current?.querySelector(`[data-chapter="${i}"]`)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  };
  const copyEmail = async () => {
    try { await navigator.clipboard.writeText(EMAIL); } catch { /* unavailable */ }
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="cine" ref={rootRef}>
      {/* progress rail */}
      <div className="cine-progress" aria-hidden="true">
        <motion.div className="cine-progress-fill" style={{ scaleY: progress }} />
      </div>
      <nav className="cine-dots" aria-label="Chapters">
        {['2016', 'Network', 'Chaos', 'The Turn', 'The System', 'Proof', 'Finale'].map((label, i) => (
          <button key={label} className={activeChapter === i ? 'on' : ''} onClick={() => jump(i)} aria-label={`Chapter ${i + 1}: ${label}`}>
            <span>{label}</span><i />
          </button>
        ))}
      </nav>

      {/* Ch.1 — 2016 */}
      <section className="cine-chapter" data-chapter={0} aria-label="Chapter 1: 2016 beginnings">
        <motion.figure className="cine-hero-media cine-home-media" style={{ y: heroY }}>
          <Image src="/images/couch-warm.webp" alt="Anand George in profile, resting on a couch under a warm lamp" width={896} height={1171} priority sizes="(max-width: 720px) 78vw, 480px" />
        </motion.figure>
        <div className="cine-inner">
          <Reveal><p className="cine-kicker">CHAPTER 01 · 2016 · KERALA → DUBAI</p></Reveal>
          <Reveal delay={0.1}><h2 className="cine-h">Where operations<br />are <em>unforgiving.</em></h2></Reveal>
          <Reveal delay={0.2}>
            <p className="cine-p">
              VFS Global. Biometrics and secure data under UKVI compliance — where one wrong
              fingerprint, one misfiled passport, ends a family&apos;s plans. Anand learned the
              first rule of regulated operations: <b>accuracy is not a KPI. It is the product.</b>
            </p>
          </Reveal>
          <Reveal delay={0.3}><CinematicCredentialStrip onInspect={onEnterSecurity} /></Reveal>
          <Reveal delay={0.38}><p className="cine-scroll-hint">scroll the journey ↓</p></Reveal>
        </div>
      </section>

      {/* Ch.2 — The Network */}
      <section className="cine-chapter" data-chapter={1} aria-label="Chapter 2: the network">
        <div className="cine-inner">
          <Reveal><p className="cine-kicker">CHAPTER 02 · THE NETWORK · 2019–2024</p></Reveal>
          <Reveal delay={0.1}><h2 className="cine-h"><CountTo value={14} /> branches.<br />One operator.</h2></Reveal>
          <Reveal delay={0.2}><BranchMap /></Reveal>
          <Reveal delay={0.25}>
            <p className="cine-p">
              DM Immigration Consultants: Study Abroad operations across <b>14 GCC branches</b>,
              a team of <b>10+</b>, final escalation point for the cases nobody else could close —
              UK appeals, USA M1/J1/C1, Canada Super Visa. Airport logistics at DXB, AUH, SHJ.
              VIP movements. Crisis, daily, on schedule.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Ch.3 — The Chaos */}
      <section className="cine-chapter cine-chaos" data-chapter={2} aria-label="Chapter 3: the chaos">
        <figure className="cine-chaos-media">
          <Image src="/images/red-profile.webp" alt="Anand George in profile lit by crimson light" width={384} height={672} loading="lazy" sizes="(max-width: 720px) 62vw, 420px" />
        </figure>
        <div className="chaos-field" aria-hidden="true">
          {CHAOS_WORDS.map((w, i) => (
            <span key={w} className="chaos-word" style={{
              left: `${(i * 37) % 86}%`, top: `${6 + ((i * 53) % 84)}%`,
              transform: `rotate(${((i * 29) % 17) - 8}deg)`,
              animationDelay: `${(i % 5) * 0.4}s`,
            }}>{w}</span>
          ))}
        </div>
        <CharacterPose pose="stressed" className="cine-char" sizes="(max-width: 820px) 128px, 210px" />
        <div className="cine-inner">
          <Reveal><p className="cine-kicker crimson">CHAPTER 03 · THE CHAOS</p></Reveal>
          <Reveal delay={0.1}><h2 className="cine-h">The system was<br /><em className="crimson">people + paper.</em></h2></Reveal>
          <Reveal delay={0.2}>
            <p className="cine-p">
              Refusal cases. Missing documents. Manual entry across fourteen branches.
              Every error was a human being copying data at midnight — and every error
              landed on a client whose future depended on it. The bottleneck was never
              effort. <b>It was architecture.</b>
            </p>
          </Reveal>
        </div>
      </section>

      {/* Ch.4 — The Turn */}
      <section className="cine-chapter" data-chapter={3} aria-label="Chapter 4: the turn">
        <div className="cine-inner">
          <Reveal><p className="cine-kicker">CHAPTER 04 · THE TURN · 2024</p></Reveal>
          <Reveal delay={0.1}><h2 className="cine-h">So he audited<br />the pipeline. <em>DMAIC.</em></h2></Reveal>
          <div className="cine-big-metrics">
            <Reveal delay={0.15}><div><b><CountTo value={15} prefix="−" suffix="%" /></b><span>human error, eliminated by custom automation</span></div></Reveal>
            <Reveal delay={0.25}><div><b><CountTo value={3} /></b><span>flagship pathways: Ireland CSEP · NZ AEWV · Germany Opportunity Card</span></div></Reveal>
            <Reveal delay={0.35}><div><b><CountTo value={10} suffix="+" /></b><span>years of operations, now encoded into systems</span></div></Reveal>
          </div>
          <Reveal delay={0.3}>
            <p className="cine-p">
              Operations Transformation Lead at The Global Axis. Six Sigma audits found where
              error entered; document-generation automation closed the gaps. The lesson became
              the thesis: <b>automation prepares and routes — accountable humans sign off.</b>
            </p>
          </Reveal>
        </div>
      </section>

      {/* Ch.5 — The System */}
      <section className="cine-chapter" data-chapter={4} aria-label="Chapter 5: the system">
        <div className="cine-inner">
          <Reveal><p className="cine-kicker">CHAPTER 05 · THE SYSTEM · DIGINEXAI</p></Reveal>
          <Reveal delay={0.1}><h2 className="cine-h">Four layers.<br /><em>One intelligence.</em></h2></Reveal>
          <Reveal delay={0.15}><CharacterPose pose="keyboard" className="cine-char cine-system-char" sizes="(max-width: 820px) 150px, 200px" /></Reveal>
          <div className="cine-layers">
            {LAYERS.map((l, i) => (
              <Reveal key={l.id} delay={0.12 * i}>
                <article className="cine-layer">
                  <span className="cine-layer-idx">0{i + 1}</span>
                  <h3>{l.name}</h3>
                  <p className="cine-layer-tag">{l.tag}</p>
                  <p>{l.desc}</p>
                  <p className="cine-layer-guard">⚠ {l.guardrail}</p>
                </article>
              </Reveal>
            ))}
          </div>
          <Reveal delay={0.2}><p className="cine-tagline">Built to <em>think</em>. Designed to <em>execute</em>. Engineered to <em>scale</em>.</p></Reveal>
        </div>
      </section>

      {/* Ch.6 — The Proof */}
      <section className="cine-chapter" data-chapter={5} aria-label="Chapter 6: the proof">
        <div className="cine-inner cine-wide">
          <Reveal><p className="cine-kicker">CHAPTER 06 · THE PROOF</p></Reveal>
          <Reveal delay={0.1}><h2 className="cine-h">Don&apos;t take<br />his word. <em>Watch.</em></h2></Reveal>
          <Reveal delay={0.16} className="cine-proof-photo-wrap">
            <figure className="cine-proof-photo">
              <Image src="/images/sunglasses.webp" alt="Anand George in a white shirt and sunglasses, wearing a steel watch" width={900} height={961} loading="lazy" sizes="(max-width: 720px) 190px, 300px" />
              <figcaption className="mono">operator, daylight mode</figcaption>
            </figure>
          </Reveal>
          <div className="cine-demos">
            {DEMOS.map((d, i) => (
              <Reveal key={d.id} delay={0.08 * i}>
                <article className="cine-demo"
                  onMouseEnter={() => { if (!reduced) demoRefs.current[d.id]?.play().catch(() => {}); }}
                  onMouseLeave={() => demoRefs.current[d.id]?.pause()}>
                  <div className="cine-demo-screen">
                    <video ref={(el) => { demoRefs.current[d.id] = el; }}
                      src={d.src} poster={d.poster} muted loop playsInline preload="none"
                      aria-label={`${d.title} demo video`} />
                    <span className="cine-demo-play"><Play size={18} /></span>
                  </div>
                  <h3>{d.title}</h3>
                  <p>{d.tags.join(' · ')}</p>
                </article>
              </Reveal>
            ))}
          </div>
          <Reveal delay={0.2}>
            <div className="cine-badge-strip" aria-label="Verified credential badges">
              {TOP_CREDLY_BADGES.map((b) => (
                  <a key={b.rank} className="cine-badge" href={b.verifyUrl} target="_blank" rel="noreferrer"
                    aria-label={`${b.name} — verify on Credly`}>
                    <BadgeArt badge={b} size={84} />
                    <span>#{b.rank} {b.issuer}</span>
                  </a>
                ))}
            </div>
            <div className="cine-creds">
              <span>20 Credly badges — each verifiable</span>
              <span>Microsoft Learn Level {MS_LEARN.level} · {MS_LEARN.xp.toLocaleString()} XP</span>
              <span>{MS_LEARN.badges} Learn badges · {MS_LEARN.trophies} trophies</span>
              <span>87 Google Developer badges</span><span>30 public repos</span>
            </div>
            <button className="btn btn-ghost cine-badge-cta" onClick={onEnterSecurity ?? onEnterLive}>
              inspect the badge wall in security.soc <ArrowRight size={15} />
            </button>
          </Reveal>
        </div>
      </section>

      {/* Finale */}
      <section className="cine-chapter cine-finale" data-chapter={6} aria-label="Finale">
        <CharacterPose pose="bubble" className="cine-char cine-finale-char" sizes="(max-width: 820px) 118px, 190px" />
        <span className="cine-hearts" aria-hidden="true"><i>💚</i><i>✨</i><i>💙</i><i>✨</i><i>💚</i></span>
        <figure className="cine-finale-media">
          <Image src="/images/bw-portrait.webp" alt="Black-and-white studio portrait of Anand George" width={384} height={688} loading="lazy" sizes="(max-width: 720px) 60vw, 520px" />
        </figure>
        <div className="cine-inner">
          <Reveal><p className="cine-kicker">FINALE · DUBAI, UAE</p></Reveal>
          <Reveal delay={0.1}>
            <h2 className="cine-h cine-h-xl">ANAND<br /><span className="outline">GEORGE</span></h2>
          </Reveal>
          <Reveal delay={0.2}><p className="cine-tagline">Built to <em>think</em>. Designed to <em>execute</em>. Engineered to <em>scale</em>.</p></Reveal>
          <Reveal delay={0.25}><p className="cine-finale-logo"><NLogoChip size={44} /> DIGINEXAI · BUILT BY ANAND GEORGE</p></Reveal>
          <Reveal delay={0.3}>
            <div className="cta-row">
              <a className="btn" href="/cv/Anand_George_Resume_Brief.pdf" download><Download size={15} /> resume_brief.pdf</a>
              <a className="btn btn-ghost" href="/cv/Anand_George_CV_Detailed.pdf" download><Download size={15} /> cv_detailed.pdf</a>
              <button className="btn btn-ghost" onClick={copyEmail}>
                {copied ? <Check size={15} /> : <Copy size={15} />} {copied ? 'copied' : EMAIL}
              </button>
              <button className="btn cine-live-btn" onClick={onEnterLive}>▶ Enter Live Ops <ArrowRight size={15} /></button>
            </div>
          </Reveal>
          <Reveal delay={0.4}>
            <div className="socials">
              <a href={LINKS.linkedin} target="_blank" rel="noreferrer">linkedin</a>
              <a href={LINKS.github} target="_blank" rel="noreferrer">github</a>
              <a href={LINKS.gdev} target="_blank" rel="noreferrer">g.dev/agm_dev</a>
              <a href={LINKS.credly} target="_blank" rel="noreferrer">credly</a>
              <a href={LINKS.diginexai} target="_blank" rel="noreferrer">diginexai.dev</a>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
