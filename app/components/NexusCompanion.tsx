'use client';
import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { POSES, type Pose } from './Character';
import NexusVideo from './NexusVideo';

/* Global persistent NEXUS companion — realistic animated video when idle/
   excited, cutout sprites for scroll run/jump/skid and tap reactions
   (crossfaded). He runs with your scroll, jumps on flicks, and offers
   contextual tips in every mode. */

type State = 'idle' | 'run' | 'jump' | 'skid' | 'wave' | 'shy';
const SPRITE: Record<State, Pose> = {
  idle: 'side', run: 'walk', jump: 'wave', skid: 'walk', wave: 'wave', shy: 'shy',
};
const SPRITES: Pose[] = ['side', 'walk', 'wave', 'shy'];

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

export default function NexusCompanion({ mode, tip, contextKey }: {
  mode: string; tip: string; contextKey: string;
}) {
  const [state, setState] = useState<State>('idle');
  const [dir, setDir] = useState<1 | -1>(1); // 1 = running right (scroll down)
  const [speed, setSpeed] = useState(0);
  const [bubble, setBubble] = useState<string | null>(null);
  const [hidden, setHidden] = useState(false);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [reduced, setReduced] = useState(false);

  const stateRef = useRef<State>('idle');
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const lastJump = useRef(0);
  const drag = useRef<{ dx: number; dy: number; moved: boolean } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const set = useCallback((s: State) => { stateRef.current = s; setState(s); }, []);
  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  }, []);
  const jump = useCallback((then: State = 'idle') => {
    if (reduced) return;
    lastJump.current = Date.now();
    set('jump');
    later(() => { if (stateRef.current === 'jump') set(then); }, 680);
  }, [later, reduced, set]);

  /* restore dragged position (session) + reduced-motion */
  useEffect(() => {
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    try {
      const raw = sessionStorage.getItem('nexus-companion-pos');
      if (raw) setPos(JSON.parse(raw));
      if (sessionStorage.getItem('nexus-companion-hidden') === '1') setHidden(true);
    } catch { /* private mode */ }
    return () => timers.current.forEach(clearTimeout);
  }, []);

  /* contextual tip on mode/module change + a little hop */
  const firstCtx = useRef(true);
  useEffect(() => {
    setBubble(tip);
    const t = setTimeout(() => setBubble(null), 5200);
    if (!firstCtx.current && !reduced) {
      jump('wave');
      later(() => { if (stateRef.current === 'wave') set('idle'); }, 2400);
    }
    firstCtx.current = false;
    return () => clearTimeout(t);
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
        later(() => setBubble((b) => (b === next ? null : b)), 5200);
      }
    }, 700);
    return () => clearInterval(id);
  }, [mode, later]);

  /* scroll -> run / jump / skid */
  useEffect(() => {
    if (reduced || hidden) return;
    let lastY = window.scrollY;
    let lastT = performance.now();
    let vel = 0;
    let raf = 0;
    let stopTimer: ReturnType<typeof setTimeout> | null = null;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const now = performance.now();
        const y = window.scrollY;
        const dt = Math.max(16, now - lastT);
        vel = vel * 0.55 + ((y - lastY) / dt) * 1000 * 0.45; // px/s, smoothed
        lastY = y; lastT = now;
        const v = Math.abs(vel);
        setSpeed(Math.min(1, v / 2200));
        if (v > 90) {
          setDir(vel > 0 ? 1 : -1);
          if (v > 2600 && Date.now() - lastJump.current > 1400 && stateRef.current !== 'shy') {
            jump('run');
          } else if (stateRef.current !== 'jump' && stateRef.current !== 'shy') {
            set('run');
          }
          if (stopTimer) clearTimeout(stopTimer);
          stopTimer = setTimeout(() => {
            if (stateRef.current === 'run') {
              set('skid');
              later(() => { if (stateRef.current === 'skid') set('idle'); }, 320);
            }
            setSpeed(0);
          }, 160);
        }
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
      if (stopTimer) clearTimeout(stopTimer);
    };
  }, [reduced, hidden, jump, later, set]);

  /* periodic idle wave */
  useEffect(() => {
    if (reduced || hidden) return;
    const id = setInterval(() => {
      if (stateRef.current === 'idle') {
        set('wave');
        later(() => { if (stateRef.current === 'wave') set('idle'); }, 2300);
      }
    }, 15000);
    return () => clearInterval(id);
  }, [reduced, hidden, later, set]);

  const sayHi = useCallback(() => {
    setBubble('Hi! I’m NEXUS 🤖 Scroll and I’ll run with you!');
    later(() => setBubble(null), 4200);
    if (reduced) { set('shy'); later(() => set('idle'), 2000); return; }
    jump('shy');
    later(() => { if (stateRef.current === 'shy') set('idle'); }, 2600);
  }, [jump, later, reduced, set]);

  /* drag to move (click = say hi) */
  const onPointerDown = (e: React.PointerEvent) => {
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
    if (d.moved) {
      const nx = Math.min(Math.max(4, x), window.innerWidth - el.offsetWidth - 4);
      const ny = Math.min(Math.max(4, y), window.innerHeight - el.offsetHeight - 4);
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
    } else {
      sayHi();
    }
  };

  const toggleHidden = (h: boolean) => {
    setHidden(h);
    try { sessionStorage.setItem('nexus-companion-hidden', h ? '1' : '0'); } catch { /* noop */ }
  };

  if (hidden) {
    return (
      <button type="button" className="nexus-companion-reopen" aria-label="Show NEXUS companion"
        onClick={() => toggleHidden(false)}>N</button>
    );
  }

  const pose = SPRITE[state];
  const videoActive = state === 'idle' || state === 'wave';
  return (
    <div
      ref={rootRef}
      className={`nexus-companion nc-${state}`}
      style={{
        ...(pos ? { left: pos.x, top: pos.y, right: 'auto', bottom: 'auto' } : {}),
        ['--nc-speed' as string]: speed.toFixed(2),
      }}
    >
      {bubble && (
        <div className="nc-bubble" role="status">
          <span>{bubble}</span>
          <button type="button" aria-label="Dismiss NEXUS tip" onClick={() => setBubble(null)}>×</button>
        </div>
      )}
      <button
        type="button"
        className="nc-body"
        aria-label="NEXUS companion — tap to say hi, drag to move"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sayHi(); } }}
      >
        <span className="nc-shadow" aria-hidden="true" />
        {state === 'run' && !reduced && (
          <span className="nc-fx" aria-hidden="true"><i /><i /><i /><b /><b /></span>
        )}
        {/* cut-walk faces left natively: flip to run right on scroll down */}
        <span className="nc-flip" style={{ transform: `scaleX(${state === 'run' || state === 'skid' ? -dir : 1})` }}>
          <span className="nc-anim">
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
            <NexusVideo active={videoActive} className="nc-video"
              label="Animated NEXUS companion" />
          </span>
        </span>
      </button>
      <button type="button" className="nc-hide" aria-label="Hide NEXUS companion"
        onClick={() => toggleHidden(true)}>×</button>
    </div>
  );
}
