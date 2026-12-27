'use client';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Building2, Clapperboard, Play } from 'lucide-react';
import { SelectorCredentialStrip } from './CredentialShowcase';
import { NLogoChip } from './Character';
import NexusVideo from './NexusVideo';

export type Mode = 'live' | 'cinematic' | 'world';
const MODE_ORDER: Mode[] = ['live', 'cinematic', 'world'];

const MINI_CASES = [
  '#4821 · DXB · visa application → FLOW',
  '#4822 · AUH · documents → ETHERA ✓',
  '#4823 · SHJ · client query → ASSIST',
  '#4824 · KWI · refusal → HUMAN GATE ⚠',
  '#4825 · DOH · booking → SYNAPSE ✓',
  '#4826 · MCT · CSEP file → FLOW',
];

export default function ModeSelector({ onChoose }: { onChoose: (m: Mode) => void }) {
  const reduced = useReducedMotion();
  const [focus, setFocus] = useState<Mode>('live');
  const [hovered, setHovered] = useState<Mode | null>(null);
  const PORTAL_LINES: Record<Mode, string> = {
    live: "Let's run ops! ⚙️", cinematic: 'Roll film 🎬', world: 'Explore with me 🌆',
  };
  const portalRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => { portalRefs.current[0]?.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    const move = (dir: 1 | -1) => {
      setFocus((cur) => {
        const next = MODE_ORDER[(MODE_ORDER.indexOf(cur) + dir + MODE_ORDER.length) % MODE_ORDER.length];
        portalRefs.current[MODE_ORDER.indexOf(next)]?.focus();
        return next;
      });
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '1') onChoose('live');
      else if (e.key === '2') onChoose('cinematic');
      else if (e.key === '3') onChoose('world');
      else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); move(1); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onChoose]);

  const letters = (word: string, base: number) =>
    word.split('').map((ch, i) => (
      <motion.span key={i} className="kinetic-letter"
        initial={reduced ? false : { y: '110%', rotate: 6 }}
        animate={{ y: 0, rotate: 0 }}
        transition={{ delay: base + i * 0.045, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
        {ch}
      </motion.span>
    ));

  return (
    <div className="selector" role="dialog" aria-label="Choose your experience">
      <div className="selector-glow" aria-hidden="true" />
      <div className="selector-inner">
        <motion.p className="selector-eyebrow"
          initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
          <NLogoChip size={30} /> AGM_DEV · DIGINEXAI · DUBAI, UAE · <span className="green">● systems nominal</span>
        </motion.p>

        <div className="selector-hero">
          <div>
            <h1 className="kinetic" aria-label="Anand George">
              <span className="kinetic-line">{letters('ANAND', 0.15)}</span>
              <span className="kinetic-line outline">{letters('GEORGE', 0.42)}</span>
            </h1>
            <motion.p className="selector-line"
              initial={reduced ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.85, duration: 0.7 }}>
              I ran the operations. <em>Now I build the intelligence.</em>
            </motion.p>
            <motion.p className="selector-sub"
              initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.05 }}>
              10 years · 14 GCC branches · regulated immigration operations → governed AI systems.
              Choose how you enter.
            </motion.p>
          </div>
          <motion.figure className="selector-portrait"
            initial={reduced ? false : { opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>
            <Image src="/images/hero.webp" alt="Portrait of Anand George" width={540} height={675} priority />
            <span className="corner c-tl" /><span className="corner c-tr" /><span className="corner c-bl" /><span className="corner c-br" />
            <span className="selector-mascot-wrap">
              <NexusVideo priority interactive className="selector-mascot-video" hint="tap me 👋" />
              <span className="mascot-sparkles" aria-hidden="true"><i>✨</i><i>⚡</i><i>✨</i><i>💚</i></span>
              {hovered && (
                <span className="mascot-bubble" role="status" key={hovered}>{PORTAL_LINES[hovered]}</span>
              )}
            </span>
            <figcaption><span className="rec">● REC</span> OPERATOR · IDENTITY VERIFIED ✓</figcaption>
          </motion.figure>
        </div>

        <motion.div initial={reduced ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.08, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
          <SelectorCredentialStrip />
        </motion.div>

        <div className="portals">
          <motion.button ref={(el) => { portalRefs.current[0] = el; }} type="button"
            className={`portal portal-live ${focus === 'live' ? 'focused' : ''}`}
            onMouseEnter={() => { setFocus('live'); setHovered('live'); }} onMouseLeave={() => setHovered(null)} onFocus={() => { setFocus('live'); setHovered('live'); }} onBlur={() => setHovered(null)}
            onClick={() => onChoose('live')}
            initial={reduced ? false : { opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.15, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            whileHover={reduced ? undefined : { y: -7, rotateX: 2.5, scale: 1.015 }} whileTap={reduced ? undefined : { scale: 0.99 }}
            aria-label="Enter Live Ops Simulation">
            <span className="portal-preview mini-stream" aria-hidden="true">
              <span className="mini-track">
                {[...MINI_CASES, ...MINI_CASES].map((c, i) => <span key={i}>{c}</span>)}
              </span>
            </span>
            <span className="portal-body">
              <span className="portal-tag"><Play size={13} /> MODE 01 · INTERACTIVE</span>
              <span className="portal-title">LIVE OPS SIMULATION</span>
              <span className="portal-desc">Enter the operations floor. Run the system — approve cases at the human gate, inject chaos, watch it absorb.</span>
              <span className="portal-cta">enter <ArrowRight size={15} /> <kbd>1</kbd></span>
            </span>
          </motion.button>

          <motion.button ref={(el) => { portalRefs.current[1] = el; }} type="button"
            className={`portal portal-cine ${focus === 'cinematic' ? 'focused' : ''}`}
            onMouseEnter={() => { setFocus('cinematic'); setHovered('cinematic'); }} onMouseLeave={() => setHovered(null)} onFocus={() => { setFocus('cinematic'); setHovered('cinematic'); }} onBlur={() => setHovered(null)}
            onClick={() => onChoose('cinematic')}
            initial={reduced ? false : { opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.28, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            whileHover={reduced ? undefined : { y: -7, rotateX: 2.5, scale: 1.015 }} whileTap={reduced ? undefined : { scale: 0.99 }}
            aria-label="Enter Cinematic Story">
            <span className="portal-preview kenburns" aria-hidden="true">
              <Image src="/images/halfbody.webp" alt="" width={720} height={405} />
            </span>
            <span className="portal-body">
              <span className="portal-tag"><Clapperboard size={13} /> MODE 02 · SCROLL FILM</span>
              <span className="portal-title">CINEMATIC STORY</span>
              <span className="portal-desc">Scroll the journey. 2016 → the network → the chaos → the turn → intelligence.</span>
              <span className="portal-cta">enter <ArrowRight size={15} /> <kbd>2</kbd></span>
            </span>
          </motion.button>

          <motion.button ref={(el) => { portalRefs.current[2] = el; }} type="button"
            className={`portal portal-world ${focus === 'world' ? 'focused' : ''}`}
            onMouseEnter={() => { setFocus('world'); setHovered('world'); }} onMouseLeave={() => setHovered(null)} onFocus={() => { setFocus('world'); setHovered('world'); }} onBlur={() => setHovered(null)}
            onClick={() => onChoose('world')}
            initial={reduced ? false : { opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.41, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            whileHover={reduced ? undefined : { y: -7, rotateX: 2.5, scale: 1.015 }} whileTap={reduced ? undefined : { scale: 0.99 }}
            aria-label="Enter Explore My World night-city journey">
            <span className="portal-preview world-preview" aria-hidden="true">
              <span className="wp-moon" />
              <span className="wp-city">
                {[52, 78, 44, 92, 60, 84, 48, 70, 56].map((h, i) => (
                  <i key={i} style={{ height: `${h}%` }} />
                ))}
              </span>
              <Image src="/character/cut-walk.webp" alt="" width={441} height={960} className="wp-side" sizes="120px" />
            </span>
            <span className="portal-body">
              <span className="portal-tag"><Building2 size={13} /> MODE 03 · NIGHT CITY</span>
              <span className="portal-title">🌆 EXPLORE MY WORLD</span>
              <span className="portal-desc">Scroll the city. The character walks the rooftops and opens every door — identity, credentials, system, projects, journey, contact.</span>
              <span className="portal-cta">enter <ArrowRight size={15} /> <kbd>3</kbd></span>
            </span>
          </motion.button>
        </div>

        <p className="selector-hint mono">← → select · enter ↵ open · keys 1 / 2 / 3 · your choice is remembered</p>
      </div>
    </div>
  );
}
