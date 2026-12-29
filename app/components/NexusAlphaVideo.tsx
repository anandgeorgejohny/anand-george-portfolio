'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';

/* Anand's transparent VP9-alpha action clips. Robust support detection:
   Android Chrome answers canPlayType differently across versions for the
   quoted-codecs form, so try every spelling + MediaSource before giving
   up. Safari is excluded (WebM there has no alpha -> black box). */
export function supportsAlphaVideo(): boolean {
  if (typeof document === 'undefined') return false;
  const ua = navigator.userAgent;
  const safari = /Apple/.test(navigator.vendor) && !/Chrome|Chromium|Edg|OPR/.test(ua);
  if (safari) return false;
  const v = document.createElement('video');
  const types = [
    'video/webm; codecs="vp9"',
    'video/webm; codecs=vp9',
    'video/webm; codecs="vp09.00.10.08"',
    'video/webm',
  ];
  if (types.some((t) => v.canPlayType(t) !== '')) return true;
  try {
    return typeof MediaSource !== 'undefined' &&
      types.some((t) => MediaSource.isTypeSupported(t));
  } catch { return false; }
}

/* React's muted prop does not reliably set the DOM property before
   autoplay checks on Android Chrome — set property + attributes. */
export function primeVideoEl(el: HTMLVideoElement | null) {
  if (!el) return;
  el.muted = true;
  el.defaultMuted = true;
  el.setAttribute('muted', '');
  el.setAttribute('playsinline', '');
  el.setAttribute('webkit-playsinline', '');
}

type Props = {
  src: string;
  className?: string;
  /** false pauses + hides (crossfade partner) */
  active?: boolean;
  loop?: boolean;
  /** horizontal flip (run clip faces right natively) */
  flip?: boolean;
  /** static pose shown before first frame / no-alpha / reduced motion */
  fallback?: ReactNode;
  label?: string;
};

export default function NexusAlphaVideo({
  src, className = '', active = true, loop = true, flip = false, fallback,
  label = 'NEXUS, the DigiNexAI robot character, animated',
}: Props) {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  /* optimistic: clip in first HTML so Android starts loading/playing
     immediately; effect below corrects Safari/reduced-motion */
  const [supported, setSupported] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setSupported(!reduced && supportsAlphaVideo());
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    const wrap = wrapRef.current;
    if (!supported || failed || !video || !wrap) return;
    primeVideoEl(video);
    let onscreen = true;
    const sync = () => {
      if (active && onscreen && !document.hidden) {
        primeVideoEl(video);
        /* autoplay rejection is NOT a decode failure — keep the clip and
           retry on visibility / first touch instead of dropping to image */
        video.play().catch(() => {});
      } else video.pause();
    };
    const io = new IntersectionObserver(
      ([e]) => { onscreen = e.isIntersecting; sync(); }, { threshold: 0.05 },
    );
    io.observe(wrap);
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('pointerdown', sync, { passive: true });
    video.addEventListener('canplay', sync);
    sync();
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('pointerdown', sync);
      video.removeEventListener('canplay', sync);
    };
  }, [supported, failed, active, src]);

  const showVideo = supported && !failed;
  return (
    <span ref={wrapRef}
      className={`nexus-alpha ${playing ? 'is-playing' : ''} ${active ? 'is-active' : 'is-inactive'} ${className}`}
      data-nexus-video={src}>
      {fallback && <span className="nexus-alpha-fallback" aria-hidden="true">{fallback}</span>}
      {showVideo && (
        <video
          ref={(el) => { videoRef.current = el; primeVideoEl(el); }}
          className="nexus-alpha-media"
          src={src}
          autoPlay={active}
          muted
          loop={loop}
          playsInline
          preload="auto"
          aria-label={label}
          style={flip ? { transform: 'scaleX(-1)' } : undefined}
          onPlaying={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => { setFailed(true); setPlaying(false); }}
        />
      )}
    </span>
  );
}
