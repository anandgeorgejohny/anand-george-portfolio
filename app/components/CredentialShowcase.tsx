'use client';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, BadgeCheck } from 'lucide-react';
import {
  CREDLY_BADGES_BY_VALUE, CREDLY_PROFILE_URL, MS_LEARN, TOP_CREDLY_BADGES,
  type CredlyBadge,
} from '@/content/credentials';

/* Badge artwork with 340px -> 128px fallback. */
export function BadgeArt({ badge, size = 96 }: { badge: CredlyBadge; size?: number }) {
  const [src, setSrc] = useState(badge.imageUrl);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={`${badge.name} badge issued by ${badge.issuer}`}
      width={size} height={size} loading="lazy" decoding="async"
      onError={() => { if (src !== badge.imageFallbackUrl) setSrc(badge.imageFallbackUrl); }} />
  );
}

/* Automatic badge sequence: when the badges are in view and scrolling
   has settled (he has stopped there), NEXUS works each badge loose in
   rotation — push / pull / shoulder-shove — and it pops into the wall.
   Scrolling away pauses (he runs off); returning resumes. Reduced
   motion: every badge visible immediately, no sequence. */
const STRUGGLE_STYLES = ['push', 'pull', 'shove', 'push', 'pull', 'shove'] as const;
function dispatchBadge(phase: 'struggle' | 'pop' | 'done' | 'pause', style: string, index: number, total: number) {
  window.dispatchEvent(new CustomEvent('nexus-badge', { detail: { phase, style, index, total } }));
}
function useBadgeReveal(total: number, cycleMs: number, firstDelayMs: number) {
  const ref = useRef<HTMLElement | null>(null);
  const [revealed, setRevealed] = useState(0);
  const [inView, setInView] = useState(false);
  const [settled, setSettled] = useState(true);
  const [reduced, setReduced] = useState(false);
  const revealedRef = useRef(0);
  const startedRef = useRef(false);
  useEffect(() => { revealedRef.current = revealed; }, [revealed]);

  useEffect(() => {
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setReduced(rm);
    if (rm) setRevealed(total);
  }, [total]);

  /* Sequence runs only while at least 30% of the badge section is on
     screen (measured against the smaller of section/viewport height,
     so a taller-than-viewport wall on mobile can still qualify).
     Dropping below 30% pauses: timers clear via the effect below and
     a 'pause' event sends NEXUS back to his corner with no bubble
     pointing at an off-screen card. Returning resumes in place. */
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let wasIn = false;
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => {
        const denom = Math.min(e.boundingClientRect.height, window.innerHeight);
        const visible = denom > 0 && e.intersectionRect.height / denom >= 0.3;
        if (wasIn && !visible && revealedRef.current < total) {
          dispatchBadge('pause', '', revealedRef.current, total);
        }
        wasIn = visible;
        setInView(visible);
      }),
      { threshold: Array.from({ length: 51 }, (_, i) => i / 50) },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (wasIn && revealedRef.current < total) {
        dispatchBadge('pause', '', revealedRef.current, total);
      }
    };
  }, [total]);

  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | null = null;
    const onScroll = () => {
      setSettled(false);
      if (t) clearTimeout(t);
      t = setTimeout(() => setSettled(true), 450);
    };
    document.addEventListener('scroll', onScroll, { passive: true, capture: true });
    return () => {
      document.removeEventListener('scroll', onScroll, { capture: true });
      if (t) clearTimeout(t);
    };
  }, []);

  useEffect(() => {
    if (reduced || !inView || !settled || revealed >= total) return;
    const style = STRUGGLE_STYLES[revealed % STRUGGLE_STYLES.length];
    const startDelay = revealed === 0 && !startedRef.current ? firstDelayMs : 120;
    let popTimer: ReturnType<typeof setTimeout> | null = null;
    let doneTimer: ReturnType<typeof setTimeout> | null = null;
    const startTimer = setTimeout(() => {
      startedRef.current = true;
      dispatchBadge('struggle', style, revealed, total);
      popTimer = setTimeout(() => {
        dispatchBadge('pop', style, revealed, total);
        if (revealed + 1 >= total) {
          doneTimer = setTimeout(() => dispatchBadge('done', style, revealed, total), 650);
        }
        setRevealed(revealed + 1);
      }, cycleMs * 0.74);
    }, startDelay);
    return () => {
      clearTimeout(startTimer);
      if (popTimer) clearTimeout(popTimer);
      if (doneTimer) clearTimeout(doneTimer);
    };
  }, [reduced, inView, settled, revealed, total, cycleMs, firstDelayMs]);

  return { ref, revealed, reduced };
}

/* Entry-screen strip: proof before entering either mode. Top 6 by value.
   Badges pop in automatically, one by one, as NEXUS struggles them out. */
export function SelectorCredentialStrip() {
  const top = CREDLY_BADGES_BY_VALUE.slice(0, 6);
  /* Selector proof is fully lit immediately; the automatic struggle
     sequence belongs to the Live credentials wall only. */
  const revealed = top.length;
  const ref = useRef<HTMLDivElement | null>(null);
  return (
    <div className="selector-creds" aria-label="Verified credentials"
      ref={ref as React.RefObject<HTMLDivElement>} data-badges-revealed={revealed}>
      <div className="selector-creds-badges">
        {top.map((b, i) => (
          <a key={b.rank} href={b.verifyUrl} target="_blank" rel="noreferrer"
            className={i < revealed ? 'badge-in' : 'badge-pending'}
            tabIndex={i < revealed ? undefined : -1}
            aria-label={`${b.name} — verify on Credly`} title={`${b.name} · ${b.issuer}`}>
            <BadgeArt badge={b} size={52} />
          </a>
        ))}
      </div>
      <p className="selector-creds-text mono">
        <BadgeCheck size={14} className="green" />
        <span><b>20 verified badges</b> · ranked by value · Microsoft Learn Level {MS_LEARN.level} · {MS_LEARN.xp.toLocaleString()} XP</span>
      </p>
    </div>
  );
}

/* Live home: prominent verified-credentials section right after the hero.
   Top 8 by value as large artwork cards + MS Learn summary + view-all. */
export function VerifiedCredentials({ onViewAll }: { onViewAll: () => void }) {
  /* first delay lets the sudden-stop video finish before he starts
     struggling badges out, one by one, automatically */
  const { ref, revealed } = useBadgeReveal(TOP_CREDLY_BADGES.length, 1520, 2600);
  return (
    <section className="cred-front" aria-label="Verified credentials"
      ref={ref as React.RefObject<HTMLElement>} data-badges-revealed={revealed}>
      <div className="cred-front-head">
        <div>
          <p className="mono green cred-front-eyebrow">// VERIFIED CREDENTIALS — RANKED BY VALUE, NOT DATE</p>
          <h2 className="cred-front-title">Proof first. <em>Then the system.</em></h2>
        </div>
        <a className="cred-ms-chip" href={MS_LEARN.profileUrl} target="_blank" rel="noreferrer"
          aria-label={`Microsoft Learn Level ${MS_LEARN.level}, ${MS_LEARN.xp.toLocaleString()} XP, ${MS_LEARN.badges} badges — view profile`}>
          <span className="cred-ms-level">{MS_LEARN.level}</span>
          <span className="cred-ms-meta">
            <b>Microsoft Learn · Level {MS_LEARN.level}</b>
            <span>{MS_LEARN.xp.toLocaleString()} XP · {MS_LEARN.badges} badges · {MS_LEARN.trophies} trophies ↗</span>
          </span>
        </a>
      </div>

      <div className="cred-front-grid">
        {TOP_CREDLY_BADGES.map((b, i) => (
          <a key={b.rank} href={b.verifyUrl} target="_blank" rel="noreferrer"
            tabIndex={i < revealed ? undefined : -1}
            className={`panel cred-front-card ${i < revealed ? 'badge-in' : 'badge-pending'}`}
            aria-label={`${b.name} issued by ${b.issuer} — verify on Credly`}>
            <span className="cred-rank mono">#{b.rank}</span>
            <span className="cred-front-img"><BadgeArt badge={b} size={112} /></span>
            <span className="s-cat">{b.issuer}</span>
            <h3>{b.name}</h3>
            <p>issued {b.issued}{b.expiry ? ` · expires ${b.expiry}` : ''}</p>
            <span className="s-verify">✓ verify on Credly ↗</span>
          </a>
        ))}
      </div>

      <div className="cred-front-foot">
        <button className="btn" onClick={onViewAll}>
          view all 20 badges in security.soc <ArrowRight size={15} />
        </button>
        <a className="btn btn-ghost" href={CREDLY_PROFILE_URL} target="_blank" rel="noreferrer">
          full Credly profile ↗
        </a>
      </div>
    </section>
  );
}

/* Cinematic opening strip: top 8 by value, shown in chapter 1. */
export function CinematicCredentialStrip({ onInspect }: { onInspect?: () => void }) {
  return (
    <div className="cine-early-creds" aria-label="Verified credential badges">
      <p className="mono cine-early-creds-label">
        <BadgeCheck size={14} className="green" /> verified credentials — top 8 of 20, ranked by value
      </p>
      <div className="cine-badge-strip cine-badge-strip-early">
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
        <span>Microsoft Learn Level {MS_LEARN.level} · {MS_LEARN.xp.toLocaleString()} XP · {MS_LEARN.badges} badges</span>
      </div>
      {onInspect && (
        <button className="btn btn-ghost cine-badge-cta" onClick={onInspect}>
          inspect all 20 in security.soc <ArrowRight size={15} />
        </button>
      )}
    </div>
  );
}
