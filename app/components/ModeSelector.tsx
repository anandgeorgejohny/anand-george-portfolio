'use client';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Clapperboard, Play } from 'lucide-react';
import { SelectorCredentialStrip } from './CredentialShowcase';

export type Mode = 'live' | 'cinematic';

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
  const liveRef = useRef<HTMLButtonElement>(null);
  const cineRef = useRef<HTMLButtonElement>(null);

  useEffect(() => { liveRef.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '1') onChoose('live');
      else if (e.key === '2') onChoose('cinematic');
      else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); setFocus('cinematic'); cineRef.current?.focus(); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); setFocus('live'); liveRef.current?.focus(); }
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
          AGM_DEV · DUBAI, UAE · <span className="green">● systems nominal</span>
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
            <figcaption><span className="rec">● REC</span> OPERATOR · IDENTITY VERIFIED ✓</figcaption>
          </motion.figure>
        </div>

        <motion.div initial={reduced ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.08, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
          <SelectorCredentialStrip />
        </motion.div>

        <div className="portals">
          <motion.button ref={liveRef} type="button"
            className={`portal portal-live ${focus === 'live' ? 'focused' : ''}`}
            onMouseEnter={() => setFocus('live')} onFocus={() => setFocus('live')}
            onClick={() => onChoose('live')}
            initial={reduced ? false : { opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.15, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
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

          <motion.button ref={cineRef} type="button"
            className={`portal portal-cine ${focus === 'cinematic' ? 'focused' : ''}`}
            onMouseEnter={() => setFocus('cinematic')} onFocus={() => setFocus('cinematic')}
            onClick={() => onChoose('cinematic')}
            initial={reduced ? false : { opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.28, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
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
        </div>

        <p className="selector-hint mono">← → select · enter ↵ open · keys 1 / 2 · your choice is remembered</p>
      </div>
    </div>
  );
}
