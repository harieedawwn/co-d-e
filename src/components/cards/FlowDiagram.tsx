import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { FlowEdge, FlowNode } from '../../types/lesson';
import { EASE_OUT_EXPO, tapSpring } from '../../engine/motionTokens';

/* ---------- geometry ---------- */

const NODE = 44; // icon tile size (px)

interface Pt {
  x: number;
  y: number;
}

function edgePath(a: Pt, b: Pt, pad = NODE / 2 + 6): { d: string; mid: Pt } {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const s = { x: a.x + ux * pad, y: a.y + uy * pad };
  const e = { x: b.x - ux * pad, y: b.y - uy * pad };
  // gentle arc: bend toward the "up" normal so parallel wires don't overlap
  const bulge = Math.min(26, len * 0.16);
  const nx = uy;
  const ny = -ux;
  const sign = ny <= 0 ? 1 : -1;
  const c = { x: (s.x + e.x) / 2 + nx * bulge * sign, y: (s.y + e.y) / 2 + ny * bulge * sign };
  // point on a quadratic curve at t=.5
  const mid = { x: 0.25 * s.x + 0.5 * c.x + 0.25 * e.x, y: 0.25 * s.y + 0.5 * c.y + 0.25 * e.y };
  return { d: `M ${s.x.toFixed(1)} ${s.y.toFixed(1)} Q ${c.x.toFixed(1)} ${c.y.toFixed(1)} ${e.x.toFixed(1)} ${e.y.toFixed(1)}`, mid };
}

/** Edges in the order a packet would travel them, starting from nodes with no incoming wire. */
export function travelOrder(nodes: FlowNode[], edges: FlowEdge[]): FlowEdge[] {
  const incoming = new Set(edges.map((e) => e.to));
  const queue = nodes.filter((n) => !incoming.has(n.id)).map((n) => n.id);
  if (queue.length === 0 && nodes[0]) queue.push(nodes[0].id);
  const seen = new Set<string>();
  const out: FlowEdge[] = [];
  while (queue.length) {
    const id = queue.shift()!;
    for (const e of edges) {
      if (e.from === id && !seen.has(e.id)) {
        seen.add(e.id);
        out.push(e);
        queue.push(e.to);
      }
    }
  }
  return [...out, ...edges.filter((e) => !seen.has(e.id))];
}

/* ---------- node icons (UI glyphs, not illustrations) ---------- */

const KIND_STYLE: Record<FlowNode['kind'], string> = {
  ui: 'text-cobalt bg-blue-50 border-blue-200',
  logic: 'text-violet-600 bg-violet-50 border-violet-200',
  store: 'text-emerald-600 bg-emerald-50 border-emerald-200',
  storage: 'text-amber-600 bg-amber-50 border-amber-200',
  sensor: 'text-sky-600 bg-sky-50 border-sky-200',
  motor: 'text-rose-600 bg-rose-50 border-rose-200',
};

function KindIcon({ kind }: { kind: FlowNode['kind'] }) {
  const p = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden>
      {kind === 'ui' && (
        <g {...p}>
          <rect x="3" y="4" width="18" height="14" rx="2.5" />
          <path d="M3 8h18M9 21h6" />
        </g>
      )}
      {kind === 'logic' && (
        <g {...p}>
          <path d="M12 3 21 12 12 21 3 12z" />
          <path d="M9.5 12h5" />
        </g>
      )}
      {kind === 'store' && (
        <g {...p}>
          <rect x="4" y="4" width="16" height="5" rx="1.5" />
          <rect x="4" y="10" width="16" height="5" rx="1.5" />
          <rect x="4" y="16" width="16" height="4" rx="1.5" />
        </g>
      )}
      {kind === 'storage' && (
        <g {...p}>
          <ellipse cx="12" cy="6" rx="7.5" ry="2.8" />
          <path d="M4.5 6v12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8V6M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8" />
        </g>
      )}
      {kind === 'sensor' && (
        <g {...p}>
          <circle cx="12" cy="12" r="2.5" />
          <path d="M7.5 7.5a6.4 6.4 0 0 0 0 9M16.5 7.5a6.4 6.4 0 0 1 0 9M4.6 4.6a10.5 10.5 0 0 0 0 14.8M19.4 4.6a10.5 10.5 0 0 1 0 14.8" />
        </g>
      )}
      {kind === 'motor' && (
        <g {...p}>
          <circle cx="12" cy="12" r="2.2" />
          <path d="M12 9.8C11 6 12 3.5 14.5 3.5S16 7.5 13.8 10.6M14.2 12.6c3.4 1.6 5.5 3.6 4.3 5.7s-4.6.3-5.7-3.1M10 13.4c-2.9 2.6-5.6 3.3-6.7 1.2s1.9-4.1 5.6-4.4" />
        </g>
      )}
    </svg>
  );
}

/* ---------- component ---------- */

export interface FlowDiagramProps {
  nodes: FlowNode[];
  edges: FlowEdge[];
  height?: number;
  /** Increment to play one packet run through the graph. */
  runToken?: number;
  onRunEnd?: (result: { stoppedAt?: string }) => void;
  /** Draw broken / reversed wires as repaired (after a correct answer). */
  repaired?: boolean;
  onNodeClick?: (id: string) => void;
  selectedNodeId?: string | null;
  onEdgeClick?: (id: string) => void;
  selectedEdgeId?: string | null;
  ariaLabel?: string;
}

type Phase = 'travel' | 'fizzle';

export default function FlowDiagram({
  nodes,
  edges,
  height,
  runToken = 0,
  onRunEnd,
  repaired = false,
  onNodeClick,
  selectedNodeId,
  onEdgeClick,
  selectedEdgeId,
  ariaLabel = 'System diagram',
}: FlowDiagramProps) {
  const uid = useId().replace(/:/g, '');
  const boxRef = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  const flat = nodes.every((n) => n.y === nodes[0]?.y);
  const h = height ?? (flat ? 150 : 300);

  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(el);
    setW(el.getBoundingClientRect().width);
    return () => ro.disconnect();
  }, []);

  const pos = useMemo(() => {
    const m = new Map<string, Pt>();
    const half = 40; // keep labels inside the box
    for (const n of nodes) {
      const x = Math.min(Math.max((n.x / 100) * w, half), Math.max(half, w - half));
      const y = Math.min(Math.max((n.y / 100) * h, NODE / 2 + 4), h - 40);
      m.set(n.id, { x, y });
    }
    return m;
  }, [nodes, w, h]);

  const order = useMemo(() => travelOrder(nodes, edges), [nodes, edges]);

  // run state
  const [step, setStep] = useState(-1); // index into order; -1 idle
  const [phase, setPhase] = useState<Phase>('travel');
  const [reached, setReached] = useState<string[]>([]);
  const [litEdges, setLitEdges] = useState<string[]>([]);
  const [fizzleAt, setFizzleAt] = useState<string | null>(null);
  const endRef = useRef(onRunEnd);
  endRef.current = onRunEnd;

  useEffect(() => {
    if (runToken === 0 || order.length === 0) return;
    const incoming = new Set(edges.map((e) => e.to));
    setReached(nodes.filter((n) => !incoming.has(n.id)).map((n) => n.id).concat(order[0].from));
    setLitEdges([]);
    setFizzleAt(null);
    setPhase('travel');
    setStep(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runToken]);

  const current = step >= 0 ? order[step] : null;
  const isBroken = (e: FlowEdge) => !!e.broken && !repaired;
  const isReversed = (e: FlowEdge) => !!e.reversed && !repaired;

  const finishEdge = () => {
    if (!current) return;
    if (isBroken(current)) {
      setFizzleAt(current.id);
      setPhase('fizzle');
      setTimeout(() => {
        setStep(-1);
        endRef.current?.({ stoppedAt: current.id });
      }, 650);
      return;
    }
    setLitEdges((l) => [...l, current.id]);
    setReached((r) => [...r, current.to]);
    // next edge whose source has been reached
    let next = step + 1;
    const reachedNow = new Set([...reached, current.to]);
    while (next < order.length && !reachedNow.has(order[next].from)) next++;
    if (next >= order.length) {
      setStep(-1);
      endRef.current?.({});
    } else setStep(next);
  };

  return (
    <div
      ref={boxRef}
      role="group"
      aria-label={ariaLabel}
      className="relative w-full rounded-2xl border border-subtle bg-[radial-gradient(circle,#E5E7EB_1px,transparent_1.2px)] [background-size:18px_18px] bg-white/70 overflow-hidden"
      style={{ height: h }}
    >
      {w > 0 && (
        <>
          <svg className="absolute inset-0" width={w} height={h} aria-hidden={!onEdgeClick}>
            <defs>
              <marker id={`ah-${uid}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M0 0 10 5 0 10z" fill="#94A3B8" />
              </marker>
              <marker id={`ahc-${uid}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M0 0 10 5 0 10z" fill="#2563EB" />
              </marker>
              <marker id={`ahr-${uid}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M0 0 10 5 0 10z" fill="#EF4444" />
              </marker>
            </defs>
            {edges.map((e) => {
              const a = pos.get(e.from);
              const b = pos.get(e.to);
              if (!a || !b) return null;
              const { d, mid } = edgePath(a, b);
              const broken = isBroken(e);
              const reversed = isReversed(e);
              const lit = litEdges.includes(e.id);
              const sel = selectedEdgeId === e.id;
              const base = broken ? '#CBD5E1' : reversed ? '#FCA5A5' : '#CBD5E1';
              return (
                <g key={e.id}>
                  <path
                    d={d}
                    fill="none"
                    stroke={sel ? '#2563EB' : base}
                    strokeWidth={sel ? 3 : 2.25}
                    strokeDasharray={broken ? '6 6' : undefined}
                    markerEnd={reversed ? undefined : `url(#ah-${uid})`}
                    markerStart={reversed ? `url(#ahr-${uid})` : undefined}
                  />
                  <motion.path
                    d={d}
                    fill="none"
                    stroke={reversed ? '#EF4444' : '#2563EB'}
                    strokeWidth={2.5}
                    strokeLinecap="round"
                    initial={false}
                    animate={{ pathLength: lit ? 1 : 0, opacity: lit ? 1 : 0 }}
                    transition={{ duration: 0.25 }}
                    markerEnd={lit && !reversed ? `url(#ahc-${uid})` : undefined}
                  />
                  {broken && (
                    <g transform={`translate(${mid.x} ${mid.y})`}>
                      <circle r="10" fill="#FEF2F2" stroke="#FCA5A5" strokeWidth="1.5" />
                      <path d="M-3.5 -3.5 3.5 3.5M3.5 -3.5 -3.5 3.5" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" />
                    </g>
                  )}
                  {e.label && (
                    <text x={mid.x} y={mid.y - 12} textAnchor="middle" className="fill-slate-500 text-[10px] font-semibold">
                      {e.label}
                    </text>
                  )}
                  {onEdgeClick && (
                    <path
                      d={d}
                      fill="none"
                      stroke="transparent"
                      strokeWidth={26}
                      style={{ cursor: 'pointer', pointerEvents: 'stroke' }}
                      onClick={() => onEdgeClick(e.id)}
                      role="button"
                      aria-label={`Wire ${e.from} to ${e.to}`}
                    />
                  )}
                </g>
              );
            })}
          </svg>

          {/* travelling packet: a bright head and two fading trail dots on the same path */}
          {current && (() => {
            const a = pos.get(current.from)!;
            const b = pos.get(current.to)!;
            const reversed = isReversed(current);
            const { d } = reversed ? edgePath(b, a) : edgePath(a, b);
            const end = isBroken(current) ? '46%' : '100%';
            return (
              <div key={`${runToken}-${step}`} className="pointer-events-none absolute inset-0" aria-hidden>
                {[0, 1, 2].map((i) => (
                  <motion.span
                    key={i}
                    className={`absolute left-0 top-0 rounded-full ${reversed ? 'bg-coral' : 'bg-cobalt'}`}
                    style={{
                      width: 12 - i * 3,
                      height: 12 - i * 3,
                      marginLeft: -(12 - i * 3) / 2,
                      marginTop: -(12 - i * 3) / 2,
                      offsetPath: `path("${d}")`,
                      offsetRotate: '0deg',
                      opacity: 1 - i * 0.32,
                      boxShadow: i === 0 ? `0 0 0 4px ${reversed ? 'rgba(239,68,68,.18)' : 'rgba(37,99,235,.18)'}, 0 0 14px ${reversed ? 'rgba(239,68,68,.55)' : 'rgba(37,99,235,.55)'}` : undefined,
                    }}
                    initial={{ offsetDistance: '0%' }}
                    animate={{ offsetDistance: end }}
                    transition={{ duration: isBroken(current) ? 0.5 : 0.7, ease: [0.45, 0, 0.25, 1], delay: i * 0.05 }}
                    onAnimationComplete={i === 0 && phase === 'travel' ? finishEdge : undefined}
                  />
                ))}
              </div>
            );
          })()}

          {/* fizzle burst on a broken wire */}
          <AnimatePresence>
            {fizzleAt && (() => {
              const e = edges.find((x) => x.id === fizzleAt)!;
              const { mid } = edgePath(pos.get(e.from)!, pos.get(e.to)!);
              return (
                <motion.span
                  key={`fz-${runToken}`}
                  className="pointer-events-none absolute size-10 -ml-5 -mt-5 rounded-full border-2 border-coral"
                  style={{ left: mid.x, top: mid.y }}
                  initial={{ scale: 0.3, opacity: 1 }}
                  animate={{ scale: 1.6, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
                />
              );
            })()}
          </AnimatePresence>

          {nodes.map((n) => {
            const p = pos.get(n.id)!;
            const on = reached.includes(n.id) && (step >= 0 || litEdges.length > 0 || fizzleAt !== null);
            const sel = selectedNodeId === n.id;
            const Tag = onNodeClick ? motion.button : motion.div;
            return (
              <Tag
                key={n.id}
                type={onNodeClick ? 'button' : undefined}
                onClick={onNodeClick ? () => onNodeClick(n.id) : undefined}
                className="absolute flex flex-col items-center w-[84px] -ml-[42px] text-center"
                style={{ left: p.x, top: p.y - NODE / 2 }}
                whileTap={onNodeClick ? { scale: 0.94 } : undefined}
                transition={tapSpring}
              >
                <motion.span
                  className={`grid place-items-center rounded-xl border-[1.5px] border-b-[3px] ${KIND_STYLE[n.kind]} ${sel ? '!border-cobalt ring-2 ring-cobalt/30' : ''}`}
                  style={{ width: NODE, height: NODE }}
                  animate={on ? { scale: [1, 1.12, 1] } : { scale: 1 }}
                  transition={{ duration: 0.35 }}
                >
                  <KindIcon kind={n.kind} />
                </motion.span>
                <span className={`mt-1 code-font text-[11px] font-semibold leading-tight break-words max-w-full ${on ? 'text-cobalt' : 'text-ink'}`}>{n.label}</span>
                {n.sublabel && <span className="text-[10px] leading-tight text-muted">{n.sublabel}</span>}
              </Tag>
            );
          })}
        </>
      )}
    </div>
  );
}
