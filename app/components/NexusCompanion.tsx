'use client';
import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { POSES, type Pose } from './Character';

/* Global persistent NEXUS companion — realistic animated video when idle/
   excited, cutout sprites for reactions (crossfaded). Rich animation
   system: idle behaviour cycle (breathe / look-around / wave / dance /
   peek), sleep after 30s idle with Zzz, scroll run with lean + dust +
   speed lines, double-jump on fast flicks, landing ripple, skid sparks
   on direction reverse, tap combos (shy hearts -> dance -> confetti
   celebrate spin), typing speech bubble, emoji floaters, drop-in
   entrance. Character design untouched — movement only. */

type State =
  | 'enter' | 'idle' | 'look' | 'wave' | 'dance' | 'peek' | 'sleep'
  | 'run' | 'stop' | 'jump' | 'double' | 'land' | 'skid' | 'shy' | 'celebrate'
  | 'badge-push' | 'badge-pull' | 'badge-shove' | 'badge-pop';
const SPRITE: Record<State, Pose> = {
  enter: 'wave', idle: 'side', look: 'side', wave: 'wave', dance: 'wave',
  peek: 'side', sleep: 'side', run: 'walk', stop: 'walk', jump: 'wave', double: 'wave',
  land: 'walk', skid: 'walk', shy: 'shy', celebrate: 'shy',
  'badge-push': 'walk', 'badge-pull': 'side', 'badge-shove': 'angry', 'badge-pop': 'shy',
};
const SPRITES: Pose[] = ['side', 'walk', 'wave', 'shy', 'angry', 'stressed', 'confused', 'inspect'];
const IDLE_BEHAVIOURS: { s: State; ms: number }[] = [
  { s: 'look', ms: 2600 }, { s: 'wave', ms: 2300 }, { s: 'dance', ms: 3200 },
  { s: 'peek', ms: 2400 }, { s: 'look', ms: 2600 }, { s: 'dance', ms: 3200 },
];
const FLOATERS = ['✨', '💚', '⚡', '✨', '💙'];
const CONFETTI = Array.from({ length: 26 }, (_, i) => ({
  left: 8 + ((i * 37) % 84),
  delay: (i % 7) * 0.07,
  drift: ((i * 53) % 90) - 45,
  spin: 240 + ((i * 71) % 420),
  color: ['#00c8ff', '#39c95a', '#ff7eb6', '#ffd98f'][i % 4],
  round: i % 3 === 0,
}));

const CINE_TIPS = [
  '2016: where it started 🏠', '14 branches, one network 🌐', 'the chaos years 😖',
  'DMAIC cut errors 15% 📉', 'ASSIST · FLOW · ETHERA · SYNAPSE ⚡',
  '20 verified badges! 🏅', 'Say hello 👋',
];
const WORLD_TIPS: Record<string, string> = {
  Identity: 'That’s Anand — the operator 🗼', Credentials: '20 verified badges! 🏅',
  System: 'Four layers, one intelligence ⚡', Projects: 'Tap a demo to watch ▶',
  Journey: '2016 → now, still climbing 📈', Contact: 'Say hello 👋',
};

/* speech bubble text types in, char by char */
function TypedText({ text, instant }: { text: string; instant: boolean }) {
  const [n, setN] = useState(instant ? text.length : 0);
  useEffect(() => {
    if (instant) { setN(text.length); return; }
    setN(0);
    const id = setInterval(() => {
      setN((cur) => {
        if (cur >= text.length) { clearInterval(id); return cur; }
        return cur + 1;
      });
    }, 24);
    return () => clearInterval(id);
  }, [text, instant]);
  return <span>{text.slice(0, n)}{n < text.length && <span className="nc-caret" aria-hidden="true" />}</span>;
}

export default function NexusCompanion({ mode, tip, contextKey }: {
  mode: string; tip: string; contextKey: string;
}) {
  const [state, setState] = useState<State>('enter');
  const [dir, setDir] = useState<1 | -1>(1);
  const [speed, setSpeed] = useState(0);
  const [bubble, setBubble] = useState<string | null>(null);
  const [hidden, setHidden] = useState(false);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [reduced, setReduced] = useState(false);
  const [floaters, setFloaters] = useState<{ id: number; ch: string; left: number; delay: number }[]>([]);
  const [confettiKey, setConfettiKey] = useState(0);
  const [alphaOk, setAlphaOk] = useState(false);
  const runVideoRef = useRef<HTMLVideoElement>(null);
  const stopVideoRef = useRef<HTMLVideoElement>(null);

  const stateRef = useRef<State>('enter');
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const lastJump = useRef(0);
  const lastActivity = useRef(Date.now());
  const behaviourIdx = useRef(0);
  const taps = useRef<number[]>([]);
  const floaterId = useRef(0);
  const drag = useRef<{ dx: number; dy: number; moved: boolean } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const alphaOkRef = useRef(false);
  useEffect(() => { alphaOkRef.current = alphaOk; }, [alphaOk]);

  const set = useCallback((s: State) => { stateRef.current = s; setState(s); }, []);
  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  }, []);
  const poke = useCallback(() => { lastActivity.current = Date.now(); }, []);

  const spawnFloaters = useCallback((count = 3) => {
    if (reduced) return;
    const batch = Array.from({ length: count }, (_, i) => ({
      id: ++floaterId.current,
      ch: FLOATERS[(floaterId.current + i) % FLOATERS.length],
      left: 12 + ((floaterId.current * 29 + i * 31) % 72),
      delay: i * 0.16,
    }));
    setFloaters((f) => [...f.slice(-8), ...batch]);
    later(() => setFloaters((f) => f.filter((x) => !batch.some((b) => b.id === x.id))), 2400);
  }, [later, reduced]);

  const land = useCallback((then: State) => {
    set('land');
    later(() => { if (stateRef.current === 'land') set(then); }, 340);
  }, [later, set]);

  const jump = useCallback((then: State = 'idle', dbl = false) => {
    if (reduced) return;
    lastJump.current = Date.now();
    set(dbl ? 'double' : 'jump');
    later(() => {
      if (stateRef.current === 'jump' || stateRef.current === 'double') land(then);
    }, dbl ? 980 : 680);
  }, [land, later, reduced, set]);

  const wake = useCallback(() => {
    poke();
    if (stateRef.current === 'sleep') {
      setBubble('I’m awake! ⚡');
      later(() => setBubble((b) => (b === 'I’m awake! ⚡' ? null : b)), 2200);
      jump('wave');
      later(() => { if (stateRef.current === 'wave') set('idle'); }, 2600);
      return true;
    }
    return false;
  }, [jump, later, poke, set]);

  /* restore dragged position (session) + reduced-motion + drop-in entrance */
  useEffect(() => {
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setReduced(rm);
    try {
      const raw = sessionStorage.getItem('nexus-companion-pos');
      /* mobile: never restore a dragged position — he stays clamped
         to the right inset so he cannot slide offscreen */
      if (raw && window.innerWidth > 820) {
        const p = JSON.parse(raw) as { x?: unknown; y?: unknown };
        if (typeof p.x === 'number' && typeof p.y === 'number') {
          /* clamp restored drag position fully inside the viewport */
          setPos({
            x: Math.min(Math.max(12, p.x), Math.max(12, window.innerWidth - 116)),
            y: Math.min(Math.max(12, p.y), Math.max(12, window.innerHeight - 224)),
          });
        }
      }
      if (sessionStorage.getItem('nexus-companion-hidden') === '1') setHidden(true);
    } catch { /* private mode */ }
    if (rm) { set('idle'); return; }
    /* drops in with a bounce, then waves */
    const t1 = setTimeout(() => { set('wave'); spawnFloaters(2); }, 950);
    const t2 = setTimeout(() => { if (stateRef.current === 'wave') set('idle'); }, 3200);
    timers.current.push(t1, t2);
    return () => timers.current.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* transparent VP9-alpha action videos: run loop while scrolling,
     sudden-stop once on settle. Safari has no reliable WebM alpha, so
     it (and any no-VP9 browser) keeps the cutout sprite fallback. */
  useEffect(() => {
    const v = document.createElement('video');
    const safari = /Apple/.test(navigator.vendor) && !/Chrome|Chromium|Edg/.test(navigator.userAgent);
    setAlphaOk(!safari && v.canPlayType('video/webm; codecs="vp9"') !== '');
  }, []);
  useEffect(() => {
    const run = runVideoRef.current;
    const stop = stopVideoRef.current;
    if (!alphaOk || hidden) { run?.pause(); stop?.pause(); return; }
    if (state === 'run' && run) {
      run.playbackRate = 0.85 + speed * 0.9;
      run.play().catch(() => setAlphaOk(false));
    } else run?.pause();
    if (state === 'stop' && stop) {
      stop.currentTime = 0;
      stop.playbackRate = 2; /* 6s clip -> ~3s skid-to-thumbs-up */
      stop.play().catch(() => setAlphaOk(false));
    } else stop?.pause();
  }, [alphaOk, hidden, state, speed]);
  useEffect(() => {
    const onVis = () => {
      if (document.hidden) { runVideoRef.current?.pause(); stopVideoRef.current?.pause(); }
      else if (stateRef.current === 'run') runVideoRef.current?.play().catch(() => {});
      else if (stateRef.current === 'stop') stopVideoRef.current?.play().catch(() => {});
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  /* automatic badge struggle: CredentialShowcase dispatches nexus-badge
     events as each badge is worked loose; he pushes / pulls / shoves in
     rotation, pops it out, counts it, celebrates when the wall is done. */
  useEffect(() => {
    if (reduced || hidden) return;
    const PHRASES: Record<string, string> = {
      push: 'push… push! 💪', pull: 'pull… pull! 😖',
      shove: 'shoulder shove! 💥', pop: 'got it! 🏅',
    };
    const onBadge = (e: Event) => {
      const d = (e as CustomEvent).detail as {
        phase: 'struggle' | 'pop' | 'done'; style: string; index: number; total: number;
      };
      if (!d || ['run', 'jump', 'double'].includes(stateRef.current)) return;
      poke();
      if (d.phase === 'struggle') {
        set(`badge-${d.style}` as State);
        setBubble(`${d.index + 1}/${d.total} — ${PHRASES[d.style] ?? 'heave! 💪'}`);
      } else if (d.phase === 'pop') {
        set('badge-pop');
        setBubble(`${d.index + 1}/${d.total} out! 🏅`);
        spawnFloaters(2);
        later(() => { if (stateRef.current === 'badge-pop') set('idle'); }, 760);
      } else {
        set('celebrate');
        setConfettiKey((k) => k + 1);
        spawnFloaters(4);
        setBubble(`All ${d.total} badges out! 🏅💪`);
        later(() => setBubble(null), 3600);
        later(() => { if (stateRef.current === 'celebrate') set('idle'); }, 2600);
      }
    };
    window.addEventListener('nexus-badge', onBadge);
    return () => window.removeEventListener('nexus-badge', onBadge);
  }, [reduced, hidden, later, poke, set, spawnFloaters]);

  /* contextual tip on mode/module change + hop with pose flash */
  const firstCtx = useRef(true);
  useEffect(() => {
    poke();
    /* first tip delayed so it never occludes Mode 01 on entry */
    const show = setTimeout(() => setBubble(tip), firstCtx.current ? 1600 : 0);
    const t = setTimeout(() => setBubble(null), (firstCtx.current ? 1600 : 0) + 3000);
    if (!firstCtx.current && !reduced && stateRef.current !== 'sleep') {
      jump('wave');
      later(() => { if (stateRef.current === 'wave') set('idle'); }, 2400);
    }
    firstCtx.current = false;
    return () => { clearTimeout(t); clearTimeout(show); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contextKey]);

  /* cinematic chapter / world stop tips, detected from the DOM */
  useEffect(() => {
    if (mode !== 'cinematic' && mode !== 'world') return;
    let last = '';
    const id = setInterval(() => {
      let next: string | null = null;
      if (mode === 'cinematic') {
        const mid = window.innerHeight / 2;
        document.querySelectorAll<HTMLElement>('[data-chapter]').forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.top <= mid && r.bottom >= mid) next = CINE_TIPS[Number(el.dataset.chapter)] ?? null;
        });
      } else {
        const label = document.querySelector('.world-timeline button.on span')?.textContent?.trim();
        if (label) next = WORLD_TIPS[label] ?? null;
      }
      if (next && next !== last) {
        last = next;
        setBubble(next);
        later(() => setBubble((b) => (b === next ? null : b)), 3000);
      }
    }, 700);
    return () => clearInterval(id);
  }, [mode, later]);

  /* scroll -> run / jump / skid. Delta-based and immediate: ANY scroll
     movement (window or inner container, captured at document) puts him
     into run with the cut-walk sprite; fast flicks jump. */
  useEffect(() => {
    if (reduced || hidden) return;
    let lastY = window.scrollY;
    let lastT = performance.now();
    let lastDir: 1 | -1 = 1;
    let stopTimer: ReturnType<typeof setTimeout> | null = null;
    const onScroll = (e: Event) => {
      const target = e.target as (Document | HTMLElement | null);
      const y = target && target !== document && target !== (window as unknown as EventTarget)
        && typeof (target as HTMLElement).scrollTop === 'number'
        ? (target as HTMLElement).scrollTop : window.scrollY;
      const now = performance.now();
      const dy = y - lastY;
      /* accumulate tiny deltas until >2px so slow scrolls still run */
      if (Math.abs(dy) <= 1) return;
      const dt = Math.max(16, now - lastT);
      lastY = y; lastT = now;
      const vel = (dy / dt) * 1000;
      const v = Math.abs(vel);
      poke();
      if (stateRef.current === 'sleep') { wake(); return; }
      setSpeed(Math.min(1, v / 1800));
      const nd: 1 | -1 = dy > 0 ? 1 : -1;
      const reversed = nd !== lastDir && stateRef.current === 'run';
      lastDir = nd;
      setDir(nd);
      const busy = ['shy', 'dance', 'celebrate', 'enter'].includes(stateRef.current);
      if (!busy) {
        if (v > 1500 && Date.now() - lastJump.current > 1100) jump('run', true);
        else if (v > 850 && Date.now() - lastJump.current > 1000) jump('run');
        else if (reversed) {
          set('skid');
          later(() => { if (stateRef.current === 'skid') set('run'); }, 320);
        } else if (!['jump', 'double', 'land', 'skid'].includes(stateRef.current)) set('run');
      }
      if (stopTimer) clearTimeout(stopTimer);
      stopTimer = setTimeout(() => {
        if (stateRef.current === 'run') {
          if (alphaOkRef.current) set('stop'); /* sudden-stop video, once */
          else {
            set('skid');
            later(() => { if (stateRef.current === 'skid') set('idle'); }, 320);
          }
        }
        setSpeed(0);
      }, 220);
    };
    document.addEventListener('scroll', onScroll, { passive: true, capture: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    /* wheel/touch intent also runs him even where the page itself
       cannot scroll further (selector, chapter edges) */
    let wheelAcc = 0;
    const onWheel = (e: WheelEvent) => {
      wheelAcc += e.deltaY;
      if (Math.abs(wheelAcc) <= 8) return;
      const dirY = wheelAcc; wheelAcc = 0;
      if (stateRef.current === 'sleep') { wake(); return; }
      poke();
      const nd: 1 | -1 = dirY > 0 ? 1 : -1;
      setDir(nd); setSpeed(0.7);
      if (!['shy','dance','celebrate','enter','jump','double','land'].includes(stateRef.current)) {
        if (Math.abs(dirY) > 140 && Date.now() - lastJump.current > 1000) jump('run');
        else set('run');
      }
      if (stopTimer) clearTimeout(stopTimer);
      stopTimer = setTimeout(() => {
        if (stateRef.current === 'run') set(alphaOkRef.current ? 'stop' : 'idle');
        setSpeed(0);
      }, 420);
    };
    window.addEventListener('wheel', onWheel, { passive: true });
    return () => {
      document.removeEventListener('scroll', onScroll, { capture: true });
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('wheel', onWheel);
      if (stopTimer) clearTimeout(stopTimer);
    };
  }, [reduced, hidden, jump, later, poke, set, wake]);

  /* idle behaviour cycle + sleep after 30s of no activity */
  useEffect(() => {
    if (reduced || hidden) return;
    const id = setInterval(() => {
      if (stateRef.current === 'sleep') return;
      if (Date.now() - lastActivity.current > 30000 && stateRef.current === 'idle') {
        set('sleep');
        setBubble(null);
        return;
      }
      if (stateRef.current !== 'idle') return;
      if (Date.now() - lastActivity.current < 5000) return;
      const b = IDLE_BEHAVIOURS[behaviourIdx.current % IDLE_BEHAVIOURS.length];
      behaviourIdx.current += 1;
      set(b.s);
      if (b.s === 'dance' || b.s === 'wave') spawnFloaters(2);
      later(() => { if (stateRef.current === b.s) set('idle'); }, b.ms);
    }, 6500);
    return () => clearInterval(id);
  }, [reduced, hidden, later, set, spawnFloaters]);

  /* tap combos: 1 shy hearts · 2 dance · 3 confetti celebrate spin */
  const sayHi = useCallback(() => {
    poke();
    if (wake()) return;
    const now = Date.now();
    taps.current = [...taps.current.filter((t) => now - t < 1100), now];
    const combo = Math.min(3, taps.current.length);
    if (reduced) {
      setBubble('Hi! I’m NEXUS 🤖');
      later(() => setBubble(null), 4200);
      set('shy'); later(() => set('idle'), 2000);
      return;
    }
    if (combo === 1) {
      setBubble('Hi! I’m NEXUS 🤖 Scroll and I’ll run with you!');
      later(() => setBubble(null), 4600);
      spawnFloaters(3);
      jump('shy');
      later(() => { if (stateRef.current === 'shy') set('idle'); }, 2800);
    } else if (combo === 2) {
      setBubble('Dance break! 🎵');
      later(() => setBubble(null), 3200);
      spawnFloaters(4);
      set('dance');
      later(() => { if (stateRef.current === 'dance') set('idle'); }, 3400);
    } else {
      taps.current = [];
      setBubble('CELEBRATE! 🎉');
      later(() => setBubble(null), 3400);
      spawnFloaters(5);
      setConfettiKey((k) => k + 1);
      set('celebrate');
      later(() => { if (stateRef.current === 'celebrate') set('idle'); }, 2600);
    }
  }, [jump, later, poke, reduced, set, spawnFloaters, wake]);

  /* drag to move (click = tap combo) */
  const onPointerDown = (e: React.PointerEvent) => {
    poke();
    const el = rootRef.current; if (!el) return;
    const r = el.getBoundingClientRect();
    drag.current = { dx: e.clientX - r.left, dy: e.clientY - r.top, moved: false };
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current; const el = rootRef.current;
    if (!d || !el) return;
    const x = e.clientX - d.dx;
    const y = e.clientY - d.dy;
    if (Math.abs(x - el.getBoundingClientRect().left) + Math.abs(y - el.getBoundingClientRect().top) > 6) d.moved = true;
    if (d.moved && window.innerWidth > 820) {
      const nx = Math.min(Math.max(12, x), Math.max(12, window.innerWidth - el.offsetWidth - 12));
      const ny = Math.min(Math.max(12, y), Math.max(12, window.innerHeight - el.offsetHeight - 12));
      setPos({ x: nx, y: ny });
    }
  };
  const onPointerUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (d.moved) {
      setPos((p) => {
        try { if (p) sessionStorage.setItem('nexus-companion-pos', JSON.stringify(p)); } catch { /* noop */ }
        return p;
      });
      if (!reduced && stateRef.current !== 'sleep') jump('idle');
    } else {
      sayHi();
    }
  };

  useEffect(() => {
    const clamp = () => {
      if (window.innerWidth <= 820) { setPos(null); return; }
      const el = rootRef.current;
      setPos((p) => {
        if (!p) return p;
        const w = el?.offsetWidth ?? 92;
        const h = el?.offsetHeight ?? 200;
        const nx = Math.min(Math.max(12, p.x), Math.max(12, window.innerWidth - w - 12));
        const ny = Math.min(Math.max(12, p.y), Math.max(12, window.innerHeight - h - 12));
        return nx === p.x && ny === p.y ? p : { x: nx, y: ny };
      });
    };
    clamp();
    window.addEventListener('resize', clamp);
    return () => window.removeEventListener('resize', clamp);
  }, [hidden]);

  const toggleHidden = (h: boolean) => {
    setHidden(h);
    poke();
    try { sessionStorage.setItem('nexus-companion-hidden', h ? '1' : '0'); } catch { /* noop */ }
  };

  if (hidden) {
    return (
      <button type="button" className="nexus-companion-reopen" aria-label="Show NEXUS companion"
        onClick={() => toggleHidden(false)}>N</button>
    );
  }

  const pose = SPRITE[state];
  const running = state === 'run' || state === 'skid' || state === 'land';
  const videoActive = alphaOk && (state === 'run' || state === 'stop');
  return (
    <div
      ref={rootRef}
      className={`nexus-companion nc-${state}`} data-nexus-state={state} data-state={state} data-dir={dir}
      style={{
        ...(pos ? { left: pos.x, top: pos.y, right: 'auto', bottom: 'auto' } : {}),
        ['--nc-speed' as string]: speed.toFixed(2),
      }}
    >
      {bubble && (
        <div className="nc-bubble" role="status" key={bubble}>
          <TypedText text={bubble} instant={reduced} />
        </div>
      )}
      {state === 'sleep' && !reduced && (
        <span className="nc-zzz" aria-hidden="true"><i>z</i><i>z</i><i>Z</i></span>
      )}
      {floaters.map((f) => (
        <span key={f.id} className="nc-floater" aria-hidden="true"
          style={{ left: `${f.left}%`, animationDelay: `${f.delay}s` }}>{f.ch}</span>
      ))}
      {state === 'celebrate' && !reduced && (
        <span className="nc-confetti" aria-hidden="true" key={confettiKey}>
          {CONFETTI.map((c, i) => (
            <i key={i} style={{
              left: `${c.left}%`, background: c.color, animationDelay: `${c.delay}s`,
              borderRadius: c.round ? '50%' : '2px',
              ['--drift' as string]: `${c.drift}px`,
              ['--spin' as string]: `${c.spin}deg`,
            }} />
          ))}
        </span>
      )}
      <button
        type="button"
        className="nc-body"
        aria-label="NEXUS companion — tap to play, drag to move"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sayHi(); } }}
      >
        <span className="nc-shadow" aria-hidden="true" />
        {state === 'land' && !reduced && <span className="nc-ripple" aria-hidden="true" />}
        {(state === 'run' || state === 'skid') && !reduced && (
          <span className={`nc-fx ${state === 'skid' ? 'nc-sparks' : ''}`} aria-hidden="true">
            <i /><i /><i /><b /><b />
          </span>
        )}
        {/* cut-walk faces left natively: flip to run right on scroll down */}
        <span className="nc-flip" style={{ transform: `scaleX(${running ? -dir : 1})` }}>
          <span className="nc-anim">
            {alphaOk && (
              <>
                {/* run clip faces right natively; counter-flip the sprite
                    container (cut-walk faces left) so net facing = dir */}
                <span className="nc-video-flip">
                  <video ref={runVideoRef} className={`nc-action-video ${state === 'run' ? 'on' : ''}`}
                    src="/character/nexus-run.webm" muted loop playsInline preload="auto"
                    aria-hidden="true" onError={() => setAlphaOk(false)} />
                </span>
                <video ref={stopVideoRef} className={`nc-action-video ${state === 'stop' ? 'on' : ''}`}
                  src="/character/nexus-stop.webm" muted playsInline preload="auto"
                  aria-hidden="true" onError={() => setAlphaOk(false)}
                  onEnded={() => { if (stateRef.current === 'stop') set('idle'); }} />
              </>
            )}
            {SPRITES.map((p) => (
              <Image
                key={p}
                src={POSES[p].src}
                alt=""
                width={POSES[p].w}
                height={POSES[p].h}
                sizes="120px"
                className={p === pose && !videoActive ? 'on' : ''}
                priority={p === 'side'}
              />
            ))}
          </span>
        </span>
      </button>
      <button type="button" className="nc-hide" aria-label="Hide NEXUS companion"
        onClick={() => toggleHidden(true)}>×</button>
    </div>
  );
}
