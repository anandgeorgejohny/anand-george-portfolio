'use client';
import { useEffect, useRef, useState } from 'react';

/* Realistic animated NEXUS (Anand's exact character design, excited loop).
   Dark studio background is melted into the page with a radial/edge mask —
   no frame, no redesign. Falls back to the poster still for
   prefers-reduced-motion, Data Saver, slow connections, or decode errors.
   Pauses when offscreen, when the tab is hidden, or when `active` is false
   (companion crossfades to cutout sprites for run/jump/tap reactions). */

export const NEXUS_VIDEO_SRC = '/character/nexus-excited.mp4';
export const NEXUS_VIDEO_POSTER = '/character/nexus-excited-poster.webp';

type Props = {
  className?: string;
  /** false = crossfaded away (companion sprite states): pause + hide */
  active?: boolean;
  /** selector hero: eager preload; elsewhere metadata only */
  priority?: boolean;
  /** tap = restart the excited loop + a happy bounce */
  interactive?: boolean;
  hint?: string;
  label?: string;
};

export default function NexusVideo({
  className = '', active = true, priority = false, interactive = false,
  hint, label = 'NEXUS, the DigiNexAI robot character, excited and bouncing',
}: Props) {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [canPlay, setCanPlay] = useState(false); // decided client-side
  const [failed, setFailed] = useState(false);
  const [boing, setBoing] = useState(false);
  const boingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* motion / data preferences */
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const conn = (navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }).connection;
    const saveData = !!conn?.saveData || /(^|-)2g$/.test(conn?.effectiveType ?? '');
    setCanPlay(!reduced && !saveData);
  }, []);

  /* play only while active + onscreen + tab visible */
  useEffect(() => {
    const video = videoRef.current;
    const wrap = wrapRef.current;
    if (!canPlay || failed || !video || !wrap) return;
    let onscreen = true;
    const sync = () => {
      if (active && onscreen && !document.hidden) {
        video.play().catch(() => { /* autoplay policy: poster stays */ });
      } else {
        video.pause();
      }
    };
    const io = new IntersectionObserver(
      ([entry]) => { onscreen = entry.isIntersecting; sync(); },
      { threshold: 0.08 },
    );
    io.observe(wrap);
    document.addEventListener('visibilitychange', sync);
    sync();
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', sync); };
  }, [canPlay, failed, active]);

  useEffect(() => () => { if (boingTimer.current) clearTimeout(boingTimer.current); }, []);

  const tap = () => {
    const video = videoRef.current;
    if (video && canPlay && !failed) {
      video.currentTime = 0;
      video.play().catch(() => {});
    }
    setBoing(false);
    requestAnimationFrame(() => setBoing(true));
    if (boingTimer.current) clearTimeout(boingTimer.current);
    boingTimer.current = setTimeout(() => setBoing(false), 720);
  };

  const inner = canPlay && !failed ? (
    <video
      ref={videoRef}
      className="nexus-video-media"
      src={NEXUS_VIDEO_SRC}
      poster={NEXUS_VIDEO_POSTER}
      autoPlay={active}
      muted
      loop
      playsInline
      preload={priority ? 'auto' : 'metadata'}
      aria-label={label}
      onError={() => setFailed(true)}
    />
  ) : (
    // eslint-disable-next-line @next/next/no-img-element
    <img className="nexus-video-media" src={NEXUS_VIDEO_POSTER} alt={label} loading={priority ? 'eager' : 'lazy'} />
  );

  if (!interactive) {
    return (
      <span ref={wrapRef} className={`nexus-video ${active ? 'on' : ''} ${className}`} aria-hidden={!active}>
        {inner}
      </span>
    );
  }
  return (
    <span ref={wrapRef} className={`nexus-video ${active ? 'on' : ''} ${boing ? 'boing' : ''} ${className}`}>
      <button type="button" className="nexus-video-btn" onClick={tap}
        aria-label="NEXUS character — tap to make him excited">
        {inner}
      </button>
      {hint && <span className="nexus-video-hint mono" aria-hidden="true">{hint}</span>}
    </span>
  );
}
