'use client';
import { useState } from 'react';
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

/* Entry-screen strip: proof before entering either mode. Top 6 by value. */
export function SelectorCredentialStrip() {
  const top = CREDLY_BADGES_BY_VALUE.slice(0, 6);
  return (
    <div className="selector-creds" aria-label="Verified credentials">
      <div className="selector-creds-badges">
        {top.map((b) => (
          <a key={b.rank} href={b.verifyUrl} target="_blank" rel="noreferrer"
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
  return (
    <section className="cred-front" aria-label="Verified credentials">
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
        {TOP_CREDLY_BADGES.map((b) => (
          <a key={b.rank} className="panel cred-front-card" href={b.verifyUrl} target="_blank" rel="noreferrer"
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
