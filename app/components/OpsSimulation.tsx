'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react';
import {
  Activity, AlertTriangle, Bot, Check, Database, Inbox, Network, Pause, Play,
  ShieldCheck, Workflow, X, Zap,
} from 'lucide-react';

/* ============================================================
   LIVE OPS SIMULATION — the operations floor, running.
   Cases stream in from 14 GCC branches and flow through
   ASSIST → FLOW → ETHERA → HUMAN GATE → SYNAPSE.
   ============================================================ */

type Priority = 'high' | 'med' | 'low';
type CaseItem = {
  id: number;
  type: string;
  branch: string;
  priority: Priority;
  stage: number; // 0 intake, 1 assist, 2 flow, 3 ethera, 4 gate, 5 synapse(done)
  needsGate: boolean;
  gateAge: number; // ticks spent waiting at the gate
  note?: string;
};

const STAGES = [
  { name: 'INTAKE', sub: '14 branches', icon: Inbox },
  { name: 'ASSIST', sub: 'answers', icon: Bot },
  { name: 'FLOW', sub: 'routes', icon: Workflow },
  { name: 'ETHERA', sub: 'verifies', icon: Database },
  { name: 'HUMAN GATE', sub: 'judgement', icon: ShieldCheck },
  { name: 'SYNAPSE', sub: 'logged ✓', icon: Network },
];

const TYPES = [
  'Visa application', 'Document verification', 'Client query', 'Appointment booking',
  'Refusal appeal', 'Passport expiry check', 'Sponsor letter', 'Biometrics slot',
  'Ireland CSEP file', 'Germany Opportunity Card', 'NZ AEWV case', 'Study-abroad file',
];
const BRANCHES = ['DXB', 'AUH', 'SHJ', 'KWI', 'DOH', 'MCT', 'RUH', 'BAH', 'DXB', 'AUH'];
const LOG_LINES: Record<number, (c: CaseItem) => string> = {
  1: (c) => `ASSIST answered case #${c.id} from approved sources`,
  2: (c) => `FLOW routed #${c.id} → ${c.branch} documentation queue`,
  3: (c) => `ETHERA verified #${c.id} — documents consistent`,
  5: (c) => `SYNAPSE logged #${c.id} · SLA met · audit trail sealed`,
};
const GATE_NOTES = [
  'passport expiry mismatch', 'refusal history — judgement call',
  'sponsor income borderline', 'VIP escalation', 'missing attestation',
];

const seed = (): CaseItem[] => [
  { id: 4817, type: 'Visa application', branch: 'DXB', priority: 'med', stage: 2, needsGate: false, gateAge: 0 },
  { id: 4818, type: 'Document verification', branch: 'AUH', priority: 'low', stage: 3, needsGate: false, gateAge: 0 },
  { id: 4819, type: 'Client query', branch: 'SHJ', priority: 'low', stage: 1, needsGate: false, gateAge: 0 },
  { id: 4820, type: 'Refusal appeal', branch: 'KWI', priority: 'high', stage: 4, needsGate: true, gateAge: 2, note: 'refusal history — judgement call' },
  { id: 4821, type: 'Ireland CSEP file', branch: 'DXB', priority: 'med', stage: 0, needsGate: false, gateAge: 0 },
  { id: 4822, type: 'Appointment booking', branch: 'DOH', priority: 'low', stage: 5, needsGate: false, gateAge: 0 },
];

export default function OpsSimulation() {
  const reduced = useReducedMotion();
  const [cases, setCases] = useState<CaseItem[]>(seed);
  const [running, setRunning] = useState(true);
  const [processed, setProcessed] = useState(1284);
  const [handling, setHandling] = useState(31.4); // avg minutes, trending down
  const [errorRate, setErrorRate] = useState(-11.2); // % vs manual baseline, trending to -15
  const [sla, setSla] = useState(98.1);
  const [log, setLog] = useState<string[]>([
    'SYNAPSE logged #4816 · SLA met · audit trail sealed',
    'ETHERA flagged mismatch: passport expiry on #4820',
    'FLOW rerouted #4817 → DXB documentation queue',
  ]);
  const [chaos, setChaos] = useState(0);
  const nextId = useRef(4823);
  const tickRef = useRef(0);

  const pushLog = useCallback((line: string) => {
    setLog((l) => [line, ...l].slice(0, 5));
  }, []);

  const spawn = useCallback((force?: Partial<CaseItem>): CaseItem => {
    const id = nextId.current++;
    const roll = Math.random();
    return {
      id,
      type: TYPES[Math.floor(Math.random() * TYPES.length)],
      branch: BRANCHES[Math.floor(Math.random() * BRANCHES.length)],
      priority: roll > 0.82 ? 'high' : roll > 0.45 ? 'med' : 'low',
      stage: 0,
      needsGate: Math.random() < 0.34,
      gateAge: 0,
      ...force,
    };
  }, []);

  const resolveGate = useCallback((id: number, decision: 'approved' | 'escalated', by: string) => {
    setCases((cs) => cs.map((c) => (c.id === id && c.stage === 4 ? { ...c, stage: 5, gateAge: 0 } : c)));
    setProcessed((p) => p + 1);
    pushLog(`HUMAN GATE ${decision} #${id} · operator: ${by}`);
  }, [pushLog]);

  useEffect(() => {
    if (reduced || !running) return;
    const id = setInterval(() => {
      tickRef.current++;
      setCases((cs) => {
        let next = [...cs];
        // advance cases
        next = next.map((c) => {
          if (c.stage >= 5) return c;
          if (c.stage === 4) {
            // waiting at gate — auto-resolve after ~8 ticks
            if (c.needsGate) {
              if (c.gateAge >= 8) {
                setTimeout(() => resolveGate(c.id, 'approved', 'AGM (auto)'), 0);
                return { ...c, gateAge: 0 };
              }
              return { ...c, gateAge: c.gateAge + 1 };
            }
            return { ...c, stage: 5 };
          }
          // probabilistic advance so flow feels organic
          if (Math.random() < 0.72) {
            const stage = c.stage + 1;
            const moved = { ...c, stage };
            if (stage === 4 && c.needsGate) {
              moved.note = c.note ?? GATE_NOTES[Math.floor(Math.random() * GATE_NOTES.length)];
              setTimeout(() => pushLog(`⚠ ETHERA held #${c.id} at HUMAN GATE — ${moved.note}`), 0);
            } else if (LOG_LINES[stage] && Math.random() < 0.75) {
              setTimeout(() => pushLog(LOG_LINES[stage](c)), 0);
            }
            if (stage === 5) setTimeout(() => setProcessed((p) => p + 1), 0);
            return moved;
          }
          return c;
        });
        // retire finished cases after a beat (keep max 2 in synapse column)
        const done = next.filter((c) => c.stage === 5);
        if (done.length > 2) {
          const retire = new Set(done.slice(0, done.length - 2).map((c) => c.id));
          next = next.filter((c) => !retire.has(c.id));
        }
        // stream new cases in
        if (next.length < 13 && Math.random() < 0.8) {
          const c = spawn();
          next = [...next, c];
          if (Math.random() < 0.5) setTimeout(() => pushLog(`INTAKE #${c.id} ${c.type.toLowerCase()} · ${c.branch}`), 0);
        }
        return next.slice(0, 15);
      });
      // metrics drift toward the real story: faster, -15% error, SLA held
      setHandling((h) => Math.max(17.8, h - Math.random() * 0.14));
      setErrorRate((e) => Math.max(-15, e - Math.random() * 0.05));
      setSla((s) => Math.min(99.4, Math.max(97.6, s + (Math.random() - 0.42) * 0.08)));
    }, 950);
    return () => clearInterval(id);
  }, [reduced, running, spawn, pushLog, resolveGate]);

  const injectChaos = () => {
    const surge: CaseItem[] = [
      spawn({ type: 'Refusal appeal', branch: 'DXB', priority: 'high', needsGate: true, note: 'refusal history — judgement call' }),
      spawn({ type: 'Document verification', branch: 'AUH', priority: 'high', needsGate: true, note: 'missing attestation' }),
      spawn({ type: 'VIP escalation', branch: 'SHJ', priority: 'high', needsGate: true, note: 'VIP escalation' }),
    ];
    setCases((cs) => [...cs, ...surge].slice(0, 16));
    setChaos((n) => n + 1);
    pushLog('🔥 CHAOS INJECTED — refusal + missing document + VIP escalation');
    setRunning(true);
  };

  if (reduced) {
    return (
      <div className="panel sim sim-static" aria-label="Live operations simulation summary">
        <div className="sim-head">
          <span className="sim-title"><Activity size={16} /> LIVE OPS — operations floor</span>
          <span className="sim-sub">reduced-motion summary</span>
        </div>
        <p className="sim-static-copy">
          Cases stream in from 14 GCC branches and flow through <b>ASSIST</b> (answers) → <b>FLOW</b> (routes) →
          <b> ETHERA</b> (verifies) → <b>HUMAN GATE</b> (judgement) → <b>SYNAPSE</b> (logged).
          Result: 1,284+ cases processed, average handling down to ~18 minutes, human error <b>−15%</b>, SLA 98%+.
        </p>
        <div className="sim-metrics">
          <div><b>1,284</b><span>cases today</span></div>
          <div><b>~18 min</b><span>avg handling</span></div>
          <div><b>−15%</b><span>human error</span></div>
          <div><b>98%+</b><span>SLA compliance</span></div>
          <div><b>14</b><span>active branches</span></div>
        </div>
      </div>
    );
  }

  const gateWaiting = cases.filter((c) => c.stage === 4 && c.needsGate).length;

  return (
    <div className="panel sim" aria-label="Live operations simulation">
      <div className="sim-head">
        <span className="sim-title"><span className="pulse" /> LIVE OPS — the operations floor, running</span>
        <span className="sim-sub">14 branches · 4 AI layers · 1 human gate{gateWaiting > 0 && <b className="sim-gate-alert"> · {gateWaiting} awaiting you</b>}</span>
        <span className="sim-controls">
          <button className="sim-btn" onClick={() => setRunning((r) => !r)} aria-label={running ? 'Pause simulation' : 'Play simulation'}>
            {running ? <Pause size={13} /> : <Play size={13} />} {running ? 'pause' : 'run'}
          </button>
          <button className="sim-btn sim-chaos" onClick={injectChaos}>
            <Zap size={13} /> inject chaos{chaos > 0 ? ` ×${chaos}` : ''}
          </button>
        </span>
      </div>

      <LayoutGroup>
        <div className="sim-board">
          {STAGES.map((stage, si) => (
            <div key={stage.name} className={`sim-col ${si === 4 ? 'sim-col-gate' : ''} ${si === 5 ? 'sim-col-done' : ''}`}>
              <div className="sim-col-head">
                <stage.icon size={15} />
                <span>{stage.name}</span>
                <small>{stage.sub}</small>
              </div>
              <div className="sim-col-body">
                <AnimatePresence>
                  {cases.filter((c) => c.stage === si).map((c) => (
                    <motion.article
                      key={c.id}
                      layoutId={`case-${c.id}`}
                      initial={{ opacity: 0, scale: 0.85, y: -8 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.85 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 30 }}
                      className={`case pri-${c.priority} ${si === 4 && c.needsGate ? 'case-gate' : ''} ${si === 5 ? 'case-done' : ''}`}
                    >
                      <div className="case-top">
                        <b>#{c.id}</b>
                        <span className="case-branch">{c.branch}</span>
                        <span className={`case-pri pri-${c.priority}`}>{c.priority}</span>
                      </div>
                      <p className="case-type">{c.type}</p>
                      {si === 4 && c.needsGate && (
                        <div className="gate-box">
                          <p><AlertTriangle size={12} /> {c.note ?? 'judgement required'}</p>
                          <div className="gate-actions">
                            <button className="gate-approve" onClick={() => resolveGate(c.id, 'approved', 'you')}>
                              <Check size={12} /> APPROVE
                            </button>
                            <button className="gate-escalate" onClick={() => resolveGate(c.id, 'escalated', 'you')}>
                              <X size={12} /> ESCALATE
                            </button>
                          </div>
                          <small>auto-resolves · operator: AGM</small>
                        </div>
                      )}
                      {si === 5 && <p className="case-status">✓ approved · logged</p>}
                    </motion.article>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          ))}
        </div>
      </LayoutGroup>

      <div className="sim-metrics" aria-label="Live metrics">
        <div><b>{processed.toLocaleString()}</b><span>cases processed today</span></div>
        <div><b>{handling.toFixed(1)} min</b><span>avg handling ↓</span></div>
        <div><b>{errorRate.toFixed(1)}%</b><span>human error vs manual</span></div>
        <div><b>{sla.toFixed(1)}%</b><span>SLA compliance</span></div>
        <div><b>14</b><span>active branches</span></div>
      </div>

      <div className="sim-log" aria-label="Operations log" aria-live="off">
        <span className="sim-log-head">ops.log</span>
        <AnimatePresence initial={false}>
          {log.map((line, i) => (
            <motion.span
              key={`${line}-${log.length - i}`}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1 - i * 0.18, y: 0 }}
              className="sim-log-line"
            >
              {line}
            </motion.span>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
