'use client';
import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { POSES, type Pose } from './Character';
import { primeVideoEl, supportsAlphaVideo } from './NexusAlphaVideo';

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
  const [alphaOk, setAlphaOk] = useState(true); /* optimistic, corrected on mount */
  const runVideoRef = useRef<HTMLVideoElement>(null);
  const stopVideoRef = useRef<HTMLVideoElement>(null);
  const jumpVideoRef = useRef<HTMLVideoElement>(null);
  const idleVideoRef = useRef<HTMLVideoElement>(null);
  const badgeVideoRef = useRef<HTMLVideoElement>(null);
  /* which action clip is actually playing — sprite stays visible until
     then, so a still-loading clip never leaves a blank companion */
  const [playingKey, setPlayingKey] = useState<string | null>(null);
  const badgeDoneRef = useRef(false);
  const [atBadges, setAtBadges] = useState(false);
  const badgeActiveRef = useRef(false);
  const badgeIndexRef = useRef<number | null>(null);
  const badgeRafRef = useRef(0);
  const badgeTrackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [badgeTracking, setBadgeTracking] = useState(false);
  const preBadgePosRef = useRef<{ x: number; y: number } | null>(null);
  const posRef = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => { posRef.current = pos; }, [pos]);
  const prevStateRef = useRef<State>('enter');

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

  /* badge sequence: he leaves the corner and stands LEFT of the badge
     wall, hands on the current card, pushing right; returns after. */
  /* hard viewport clamp: companion box can never leave the screen,
     whatever pos/drag/badge-glide produced the coordinates */
  const clampPos = useCallback((pt: { x: number; y: number }) => {
    const el = rootRef.current;
    const w = el?.offsetWidth || 92;
    const h = el?.offsetHeight || 200;
    return {
      x: Math.min(Math.max(12, pt.x), Math.max(12, window.innerWidth - w - 12)),
      y: Math.min(Math.max(12, pt.y), Math.max(12, window.innerHeight - h - 12)),
    };
  }, []);

  /* anchored stance at the wall: feet = current card bottom, body LEFT
     of the card with only his pushing hands overlapping its left edge.
     Pure function of the card rect, so it can be recomputed on every
     scroll/resize frame while the sequence runs. */
  const computeBadgePos = useCallback((index: number) => {
    const grid = document.querySelector('.cred-front-grid');
    const card = grid?.children[Math.min(index, (grid?.children.length ?? 1) - 1)] as HTMLElement | undefined;
    if (!grid || !card) return null;
    const mobile = window.innerWidth <= 820;
    const w = mobile ? 76 : 110;
    const h = mobile ? 166 : 240;
    const cr = card.getBoundingClientRect();
    return {
      x: Math.min(Math.max(8, cr.left - w + 12), Math.max(8, window.innerWidth - w - 8)),
      y: Math.min(Math.max(8, cr.bottom - h + 4), Math.max(8, window.innerHeight - h - 12)),
    };
  }, []);

  const moveToBadge = useCallback((index: number) => {
    const el = rootRef.current; if (!el) return;
    const target = computeBadgePos(index);
    if (!target) return;
    badgeIndexRef.current = index;
    if (!badgeActiveRef.current) {
      badgeActiveRef.current = true;
      preBadgePosRef.current = posRef.current;
      const r = el.getBoundingClientRect();
      setPos({ x: r.left, y: r.top }); /* anchor in left/top so transition can run */
    }
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!badgeActiveRef.current || badgeIndexRef.current !== index) return;
      setAtBadges(true);
      /* recompute at glide time: the page may have scrolled since dispatch */
      setPos(computeBadgePos(index) ?? target);
    }));
  }, [computeBadgePos]);

  const restoreFromBadges = useCallback(() => {
    if (!badgeActiveRef.current) return;
    badgeActiveRef.current = false;
    badgeIndexRef.current = null;
    setBadgeTracking(false);
    setAtBadges(false);
    setPos(preBadgePosRef.current ? clampPos(preBadgePosRef.current) : null);
    preBadgePosRef.current = null;
  }, [clampPos]);

  /* While the badge sequence runs, his fixed left/top must track the
     card as the page scrolls/resizes — recompute on rAF (coalesced),
     transition disabled via .nc-badge-tracking so he never lags/drifts
     behind the card. Glide transition returns once scrolling settles,
     for the hop to the next card. */
  useEffect(() => {
    const schedule = () => {
      if (!badgeActiveRef.current || badgeIndexRef.current === null) return;
      setBadgeTracking(true);
      if (badgeTrackTimer.current) clearTimeout(badgeTrackTimer.current);
      badgeTrackTimer.current = setTimeout(() => setBadgeTracking(false), 180);
      if (badgeRafRef.current) return;
      badgeRafRef.current = requestAnimationFrame(() => {
        badgeRafRef.current = 0;
        if (!badgeActiveRef.current || badgeIndexRef.current === null) return;
        const next = computeBadgePos(badgeIndexRef.current);
        if (!next) return;
        const cur = posRef.current;
        if (!cur || Math.abs(cur.x - next.x) > 0.5 || Math.abs(cur.y - next.y) > 0.5) {
          setPos(next);
        }
      });
    };
    document.addEventListener('scroll', schedule, { passive: true, capture: true });
    window.addEventListener('resize', schedule);
    return () => {
      document.removeEventListener('scroll', schedule, { capture: true });
      window.removeEventListener('resize', schedule);
      if (badgeRafRef.current) cancelAnimationFrame(badgeRafRef.current);
      if (badgeTrackTimer.current) clearTimeout(badgeTrackTimer.current);
    };
  }, [computeBadgePos]);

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
    later(() => {
      if (stateRef.current !== 'land') return;
      set(then);
      if (then === 'run') {
        later(() => {
          if (stateRef.current === 'run' && Date.now() - lastActivity.current > 700) {
            set(alphaOkRef.current ? 'stop' : 'idle');
          }
        }, 1000);
      }
    }, 340);
  }, [later, set]);

  const jump = useCallback((then: State = 'idle', dbl = false) => {
    if (reduced) return;
    lastJump.current = Date.now();
    set(dbl ? 'double' : 'jump');
    /* jump clip is 3.4s: at 2.2x/1.7x it needs ~1.55s/2s on screen */
    const ms = alphaOkRef.current ? (dbl ? 2000 : 1550) : (dbl ? 980 : 680);
    later(() => {
      if (stateRef.current === 'jump' || stateRef.current === 'double') land(then);
    }, ms);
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

  /* transparent VP9-alpha action videos (Anand-supplied, pink-keyed):
     scroll = run loop, settle = sudden-stop once, then idle loop;
     flick/tap = jump clip; badge sequence = push->hold badge clip.
     Safari has no reliable WebM alpha, so it (and any no-VP9 browser)
     keeps the cutout sprite fallback for every state. */
  useEffect(() => { setAlphaOk(supportsAlphaVideo()); }, []);
  const videoKeyFor = useCallback((st: State): string | null => {
    if (st === 'run') return 'run';
    if (st === 'stop') return 'stop';
    if (st === 'jump' || st === 'double') return 'jump';
    if (st.startsWith('badge-')) return 'badge';
    if (st === 'celebrate' && badgeDoneRef.current) return 'badge';
    if (st === 'skid' || st === 'land') return 'stop';
    /* every remaining state (enter/idle/look/wave/dance/peek/sleep/shy/
       celebrate) shows the animated idle clip — never a static image
       when alpha video is supported */
    return 'idle';
  }, []);
  useEffect(() => {
    const videos: Record<string, HTMLVideoElement | null> = {
      run: runVideoRef.current, stop: stopVideoRef.current,
      jump: jumpVideoRef.current, idle: idleVideoRef.current,
      badge: badgeVideoRef.current,
    };
    const entered = prevStateRef.current !== state;
    prevStateRef.current = state;
    if (!alphaOk || hidden || reduced) {
      Object.values(videos).forEach((v) => v?.pause());
      return;
    }
    const active = videoKeyFor(state);
    Object.entries(videos).forEach(([k, v]) => { if (v && k !== active) v.pause(); });
    if (!active) return;
    const v = videos[active];
    if (!v) return;
    if (active === 'run') v.playbackRate = 0.85 + speed * 0.9;
    if (active === 'stop' && entered) {
      /* clip opens with him entering from off-frame (thin dark sliver
         for ~0.8s) — start at the bright skid-sparks segment instead,
         and cap the whole stop at 1.2s before idle */
      v.currentTime = 1.2; v.playbackRate = 1.4;
      later(() => { if (stateRef.current === 'stop') set('idle'); }, 1200);
    }
    if (active === 'jump' && entered) {
      v.currentTime = 0;
      v.playbackRate = state === 'double' ? 1.7 : 2.2;
    }
    if (active === 'badge') {
      if (state === 'celebrate' && entered) {
        /* sequence done: jump to the glowing-badge hold */
        v.currentTime = 6.2; v.playbackRate = 1;
      } else if (v.paused) {
        /* first struggle (or resume after scroll-away / clip ended):
           push from the start; mid-sequence state changes keep it rolling */
        if (v.ended || entered) v.currentTime = 0;
        v.playbackRate = 1.5;
      }
    }
    primeVideoEl(v);
    /* autoplay rejection != decode failure: keep clips, retry below */
    if (v.paused) v.play().catch(() => {});
  }, [alphaOk, hidden, reduced, state, speed, videoKeyFor, later, set]);
  useEffect(() => {
    const retry = () => {
      if (!alphaOkRef.current || document.hidden) return;
      const key = videoKeyFor(stateRef.current);
      const ref = { run: runVideoRef, stop: stopVideoRef, jump: jumpVideoRef, idle: idleVideoRef, badge: badgeVideoRef }[key ?? ''];
      const v = ref?.current;
      if (v && v.paused) { primeVideoEl(v); v.play().catch(() => {}); }
    };
    window.addEventListener('pointerdown', retry, { passive: true });
    window.addEventListener('touchstart', retry, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', retry);
      window.removeEventListener('touchstart', retry);
    };
  }, [videoKeyFor]);
  useEffect(() => {
    const onVis = () => {
      const videos = [runVideoRef, stopVideoRef, jumpVideoRef, idleVideoRef, badgeVideoRef];
      if (document.hidden) {
        videos.forEach((r) => r.current?.pause());
      } else {
        const key = videoKeyFor(stateRef.current);
        const ref = { run: runVideoRef, stop: stopVideoRef, jump: jumpVideoRef, idle: idleVideoRef, badge: badgeVideoRef }[key ?? ''];
        const v = ref?.current;
        if (v && !v.ended) v.play().catch(() => {});
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [videoKeyFor]);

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
        phase: 'struggle' | 'pop' | 'done' | 'pause'; style: string; index: number; total: number;
      };
      if (!d) return;
      if (d.phase === 'pause') {
        /* badge section dropped below 30% visible: sequence is paused
           in CredentialShowcase — clear the bubble (never point at an
           off-screen card) and walk back to his corner until resume */
        setBubble(null);
        if (stateRef.current.startsWith('badge-')) set('idle');
        restoreFromBadges();
        return;
      }
      if (['run', 'jump', 'double'].includes(stateRef.current)) return;
      poke();
      if (d.phase === 'struggle') {
        badgeDoneRef.current = false;
        moveToBadge(d.index);
        set(`badge-${d.style}` as State);
        setBubble(`${d.index + 1}/${d.total} — ${PHRASES[d.style] ?? 'heave! 💪'}`);
      } else if (d.phase === 'pop') {
        moveToBadge(d.index);
        set('badge-pop');
        setBubble(`${d.index + 1}/${d.total} out! 🏅`);
        spawnFloaters(2);
        later(() => { if (stateRef.current === 'badge-pop') set('idle'); }, 760);
      } else {
        badgeDoneRef.current = true;
        set('celebrate');
        setConfettiKey((k) => k + 1);
        spawnFloaters(4);
        setBubble(`All ${d.total} badges out! 🏅💪`);
        later(() => setBubble(null), 3600);
        later(() => {
          if (stateRef.current === 'celebrate') set('idle');
          restoreFromBadges(); /* walk back to his corner */
        }, 2600);
      }
    };
    window.addEventListener('nexus-badge', onBadge);
    return () => window.removeEventListener('nexus-badge', onBadge);
  }, [reduced, hidden, later, poke, set, spawnFloaters, moveToBadge, restoreFromBadges]);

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
    const lastYByTarget = new WeakMap<object, number>();
    let lastT = performance.now();
    let lastDir: 1 | -1 = 1;
    let stopTimer: ReturnType<typeof setTimeout> | null = null;
    const onScroll = (e: Event) => {
      const target = e.target as (Document | HTMLElement | null);
      const y = target && target !== document && target !== (window as unknown as EventTarget)
        && typeof (target as HTMLElement).scrollTop === 'number'
        ? (target as HTMLElement).scrollTop : window.scrollY;
      const now = performance.now();
      const key = (target ?? document) as object;
      const prevY = lastYByTarget.get(key);
      lastYByTarget.set(key, y);
      if (prevY === undefined) return; /* first sighting: no direction yet */
      const dy = y - prevY;
      if (Math.abs(dy) <= 1) return;
      const dt = Math.max(16, now - lastT);
      lastT = now;
      const vel = (dy / dt) * 1000;
      const v = Math.abs(vel);
      poke();
      if (stateRef.current === 'sleep') { wake(); return; }
      setSpeed(Math.min(1, v / 1800));
      const nd: 1 | -1 = dy > 0 ? 1 : -1;
      const reversed = nd !== lastDir && stateRef.current === 'run';
      lastDir = nd;
      setDir(nd);
      if (posRef.current && !badgeActiveRef.current) {
        const c = clampPos(posRef.current);
        if (c.x !== posRef.current.x || c.y !== posRef.current.y) setPos(c);
      }
      /* during the badge sequence scroll only re-anchors him to the
         card (tracking effect above); it must not flip him into
         run/jump/skid or the tour loses its place */
      const busy = badgeActiveRef.current
        || ['shy', 'dance', 'celebrate', 'enter'].includes(stateRef.current);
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
      }, 900); /* run persists 900ms after scroll ends, then stop/idle */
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
      if (!badgeActiveRef.current
        && !['shy','dance','celebrate','enter','jump','double','land'].includes(stateRef.current)) {
        if (Math.abs(dirY) > 140 && Date.now() - lastJump.current > 1000) jump('run');
        else set('run');
      }
      if (stopTimer) clearTimeout(stopTimer);
      stopTimer = setTimeout(() => {
        if (stateRef.current === 'run') set(alphaOkRef.current ? 'stop' : 'idle');
        setSpeed(0);
      }, 900); /* run persists 900ms after wheel intent ends */
    };
    window.addEventListener('wheel', onWheel, { passive: true });
    return () => {
      document.removeEventListener('scroll', onScroll, { capture: true });
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('wheel', onWheel);
      if (stopTimer) clearTimeout(stopTimer);
    };
  }, [reduced, hidden, jump, later, poke, set, wake, restoreFromBadges, clampPos]);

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
      /* airborne first — greeting only after he lands */
      setBubble(null);
      jump('shy');
      later(() => {
        setBubble('Hi! I’m NEXUS 🤖 Scroll and I’ll run with you!');
        spawnFloaters(3);
      }, alphaOkRef.current ? 1750 : 900);
      later(() => setBubble(null), 5600);
      later(() => { if (stateRef.current === 'shy') set('idle'); }, 3600);
    } else if (combo === 2) {
      /* second tap (mid-air or not): higher double jump, dance on landing */
      setBubble(null);
      jump('dance', true);
      later(() => { setBubble('Dance break! 🎵'); spawnFloaters(4); },
        alphaOkRef.current ? 2200 : 1200);
      later(() => setBubble(null), 5200);
      later(() => { if (stateRef.current === 'dance') set('idle'); }, 4600);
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
    if (d.moved && window.innerWidth > 820) setPos(clampPos({ x, y }));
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
      if (badgeActiveRef.current) return; /* tracking effect re-anchors */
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
  const running = state === 'run' || state === 'skid' || state === 'land' || state === 'stop';
  const activeVideo = alphaOk && !reduced ? videoKeyFor(state) : null;
  /* sprite hides only once the clip is really playing (no blank gap) */
  const videoActive = !!activeVideo && playingKey === activeVideo;
  const clipProps = (key: string) => ({
    className: `nc-action-video ${activeVideo === key ? 'on' : ''}`,
    muted: true, playsInline: true, autoPlay: true, 'aria-hidden': true as const,
    onError: () => setAlphaOk(false),
    onPlaying: () => setPlayingKey(key),
    onPause: () => setPlayingKey((k) => (k === key ? null : k)),
  });
  return (
    <div
      ref={rootRef}
      className={`nexus-companion nc-${state}${atBadges ? ' nc-at-badges' : ''}${badgeTracking ? ' nc-badge-tracking' : ''}`} data-nexus-state={state} data-state={state} data-dir={dir} data-facing={running ? (dir === 1 ? 'right' : 'left') : 'front'}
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
        {/* Facing, one explicit layer per medium (frame-checked):
            run/stop clips face RIGHT natively (eye/front on the right,
            fin trailing left) -> scaleX(dir): scroll down dir=1 = right,
            scroll up dir=-1 = left. Sprite walk toes point left ->
            scaleX(-dir). No nested counter-flips. */}
        <span className="nc-flip">
          <span className="nc-anim">
            {/* solid silhouette backing stack: black armour on dark bg
                was reading ghost/transparent — stacked dark copies of the
                current pose compound alpha behind the animated clip */}
            {[0, 1, 2].map((i) => (
              <Image key={`solid-${i}`} src={POSES[pose].src} alt="" aria-hidden="true"
                width={POSES[pose].w} height={POSES[pose].h} sizes="150px"
                className="nc-solid" />
            ))}
            {alphaOk && (
              <>
                <span className="nc-video-flip" style={{ transform: `scaleX(${dir})` }}>
                  <video ref={runVideoRef} {...clipProps('run')}
                    src="/character/nexus-run.webm" loop preload="auto" />
                </span>
                <span className="nc-video-flip" style={{ transform: `scaleX(${dir})` }}>
                  <video ref={stopVideoRef} {...clipProps('stop')}
                  src="/character/nexus-stop.webm" preload="auto"
                    onEnded={() => { if (stateRef.current === 'stop') set('idle'); }} />
                </span>
                <video ref={idleVideoRef} {...clipProps('idle')}
                  src="/character/nexus-idle.webm" loop preload="auto" />
                <video ref={jumpVideoRef} {...clipProps('jump')}
                  src="/character/nexus-jump.webm" preload="metadata" />
                <video ref={badgeVideoRef} {...clipProps('badge')}
                  src="/character/nexus-badge.webm" preload="metadata" />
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
                className={p === pose && !videoActive && !(state === 'stop' && alphaOk) ? 'on' : ''}
                style={running ? { transform: `scaleX(${-dir})` } : undefined}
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
