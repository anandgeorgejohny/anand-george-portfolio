'use client';
import Image from 'next/image';

/* DigiNexAI character assets — chibi black-armor robot, cyan visor, N logo.
   Poses have dark studio backgrounds, so they are presented as cinematic
   framed cutouts whose edges fade into the scene. */

export const POSES = {
  wave: { src: '/character/wave.webp', alt: 'DigiNexAI robot character waving hello' },
  stressed: { src: '/character/stressed.webp', alt: 'DigiNexAI robot character stressed, hands on helmet' },
  thinking: { src: '/character/thinking.webp', alt: 'DigiNexAI robot character thinking, question marks overhead' },
  side: { src: '/character/side.webp', alt: 'DigiNexAI robot character in side profile, ready to walk' },
  inspect: { src: '/character/inspect.webp', alt: 'DigiNexAI robot character inspecting data with a magnifier hologram' },
  tablet: { src: '/character/tablet.webp', alt: 'DigiNexAI robot character holding a holographic tablet' },
  keyboard: { src: '/character/keyboard.webp', alt: 'DigiNexAI robot character typing on a holographic keyboard' },
  standing: { src: '/character/standing.webp', alt: 'DigiNexAI robot character standing, hands in hoodie pockets' },
} as const;

export type Pose = keyof typeof POSES;

export function CharacterPose({
  pose, className = '', priority = false, sizes = '(max-width: 820px) 40vw, 260px',
}: { pose: Pose; className?: string; priority?: boolean; sizes?: string }) {
  const p = POSES[pose];
  return (
    <span className={`char-frame ${className}`}>
      <Image src={p.src} alt={p.alt} width={607} height={1080} sizes={sizes}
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
