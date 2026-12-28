'use client';
import Image from 'next/image';

/* DigiNexAI / NEXUS character — high-quality transparent cutouts (alpha),
   presented frameless with a soft drop-shadow + cyan glow so he stands
   directly in the scene. Only `bubble` is a framed studio shot. */

export const POSES = {
  wave: { src: '/character/cut-wave.webp', w: 524, h: 960, alt: 'NEXUS robot character waving hello' },
  inspect: { src: '/character/cut-inspect.webp', w: 529, h: 960, alt: 'NEXUS robot character inspecting data with a magnifier hologram' },
  keyboard: { src: '/character/cut-keyboard.webp', w: 545, h: 960, alt: 'NEXUS robot character typing on a holographic keyboard' },
  confused: { src: '/character/cut-confused.webp', w: 490, h: 960, alt: 'NEXUS robot character thinking, question marks overhead' },
  stressed: { src: '/character/cut-stressed.webp', w: 486, h: 960, alt: 'NEXUS robot character stressed, hands on helmet' },
  angry: { src: '/character/cut-angry.webp', w: 409, h: 960, alt: 'NEXUS robot character standing determined, hands in hoodie pockets' },
  shy: { src: '/character/cut-shy.webp', w: 408, h: 960, alt: 'NEXUS robot character shy and happy, pink hearts floating' },
  side: { src: '/character/cut-side.webp', w: 372, h: 960, alt: 'NEXUS robot character in side profile, hands in pockets' },
  walk: { src: '/character/cut-walk.webp', w: 441, h: 960, alt: 'NEXUS robot character walking in side profile' },
  bubble: { src: '/character/bubble.webp', w: 607, h: 1080, alt: 'NEXUS robot character blowing a holographic bubble, pointing at a floating cube' },
} as const;

export type Pose = keyof typeof POSES;

export function CharacterPose({
  pose, className = '', priority = false, sizes = '(max-width: 820px) 40vw, 260px', decorative = false,
}: { pose: Pose; className?: string; priority?: boolean; sizes?: string; decorative?: boolean }) {
  const p = POSES[pose];
  const framed = pose === 'bubble';
  return (
    <span
      className={`${framed ? 'char-frame' : 'char-cut'} ${className}`}
      style={{ aspectRatio: `${p.w} / ${p.h}` }}
    >
      <Image src={p.src} alt={decorative ? '' : p.alt} aria-hidden={decorative || undefined} width={p.w} height={p.h} sizes={sizes}
        priority={priority} loading={priority ? undefined : 'lazy'} />
    </span>
  );
}

/* Metallic DigiNexAI "N" logo — white background, so it sits on a white glass chip. */
export function NLogoChip({ className = '', size = 30 }: { className?: string; size?: number }) {
  return (
    <span className={`n-logo-chip ${className}`} style={{ width: size, height: size }}
      role="img" aria-label="DigiNexAI N logo">
      <Image src="/character/diginexai-n-logo.png" alt="" width={120} height={120} sizes="60px" />
    </span>
  );
}
