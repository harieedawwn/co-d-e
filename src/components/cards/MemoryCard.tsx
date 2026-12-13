import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useId, useState } from 'react';
import type { MemoryCard as MemoryCardData, MemorySlot } from '../../types/lesson';
import { useT } from '../../i18n/useT';
import { layoutSpring } from '../../engine/motionTokens';
import { playSound } from '../../engine/soundEngine';
import CodeBlock from '../CodeBlock';
import { GhostButton, PrimaryButton } from '../ui';
import type { WidgetProps } from '../widgets/types';
import ChoiceList from './ChoiceList';

const ROW = 52;
const GAP = 6;
const GUTTER = 72;
const ADDRS = ['0x01', '0x02', '0x03', '0x04', '0x05', '0x06'];

const TINT: Record<NonNullable<MemorySlot['highlight']>, { row: string; bar: string; arrow: string }> = {
  cobalt: { row: 'bg-blue-50 border-blue-200', bar: 'bg-cobalt', arrow: '#2563EB' },
  amber: { row: 'bg-amber-50 border-amber-200', bar: 'bg-amber', arrow: '#D97706' },
  emerald: { row: 'bg-emerald-50 border-emerald-200', bar: 'bg-emerald', arrow: '#059669' },
  none: { row: 'bg-white border-subtle', bar: 'bg-transparent', arrow: '#94A3B8' },
};

/** Always six rows, 0x01–0x06, whatever the data lists. */
function normalise(slots: MemorySlot[]): MemorySlot[] {
  return ADDRS.map((a) => slots.find((s) => s.address === a) ?? { address: a, value: '—', highlight: 'none' });
}

const rowY = (i: number) => i * (ROW + GAP) + ROW / 2;

export default function MemoryCard({ card, onAttempt, onReady, solved, assist }: WidgetProps<MemoryCardData>) {
  const { ui, app } = useT();
  const uid = useId().replace(/:/g, '');
  const [mutated, setMutated] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [wrong, setWrong] = useState<number[]>([]);
  const [tried, setTried] = useState(false);

  const graded = !!card.choices?.length;
  const slots = normalise(mutated ? card.mutatedSlots : card.initialSlots);
  const codeLines = card.code.split('\n');

  useEffect(() => {
    if (assist > 0) setMutated(true);
  }, [assist]);

  useEffect(() => {
    if (solved) setMutated(true);
  }, [solved]);

  const run = () => {
    playSound('tap');
    setMutated((m) => !m);
    if (!graded) onReady();
  };

  const check = () => {
    if (picked === null) return;
    setTried(true);
    const ok = picked === card.correctIndex;
    if (!ok) {
      setWrong((w) => [...w, picked]);
      setPicked(null);
    }
    onAttempt(ok);
  };

  // arrows: from each pointer row to its target row, curving through the right gutter
  const arrows = slots
    .map((s, i) => ({ s, i, t: s.pointsTo ? ADDRS.indexOf(s.pointsTo) : -1 }))
    .filter((a) => a.t >= 0 && a.t !== a.i);
  const height = ADDRS.length * (ROW + GAP) - GAP;
  const canRun = !graded || tried || solved || assist > 0;

  return (
    <div className="grid gap-4">
      <CodeBlock lines={codeLines} activeLine={mutated ? codeLines.length : null} />

      <div>
        <div className="flex items-baseline justify-between mb-2">
          <span className="text-xs font-bold uppercase tracking-[0.12em] text-muted">{app.widget.ram}</span>
          <span className="text-xs font-semibold text-muted">{mutated ? app.widget.ramAfter : app.widget.ramBefore}</span>
        </div>
        <div className="relative" style={{ height, paddingRight: GUTTER }}>
          <ol className="grid" style={{ gap: GAP }}>
            {slots.map((s) => {
              const tint = TINT[s.highlight ?? 'none'];
              return (
                <li
                  key={s.address}
                  className={`relative flex items-center gap-3 rounded-xl border-[1.5px] px-3 overflow-hidden transition-colors duration-300 ${tint.row}`}
                  style={{ height: ROW }}
                >
                  <span className={`absolute left-0 top-0 bottom-0 w-1 transition-colors duration-300 ${tint.bar}`} aria-hidden />
                  <span className="code-font text-xs text-muted w-9 shrink-0">{s.address}</span>
                  <span className="w-16 shrink-0">
                    {s.label && <span className="code-font text-[12px] font-semibold rounded-md bg-ink text-white px-1.5 py-0.5">{s.label}</span>}
                  </span>
                  <span className="relative flex-1 min-w-0 h-full">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span
                        key={s.value}
                        className="absolute inset-y-0 left-0 flex items-center code-font text-[15px] font-semibold text-ink whitespace-nowrap"
                        initial={{ y: 14, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -14, opacity: 0 }}
                        transition={layoutSpring}
                      >
                        {s.value}
                      </motion.span>
                    </AnimatePresence>
                  </span>
                </li>
              );
            })}
          </ol>

          <svg className="pointer-events-none absolute top-0 right-0 overflow-visible" width={GUTTER} height={height} aria-hidden>
            <defs>
              {Object.entries(TINT).map(([k, v]) => (
                <marker key={k} id={`m-${uid}-${k}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M0 0 10 5 0 10z" fill={v.arrow} />
                </marker>
              ))}
            </defs>
            {arrows.map(({ s, i, t }, k) => {
              const ys = rowY(i);
              const yt = rowY(t);
              const reach = 26 + k * 16;
              const d = `M 2 ${ys} C ${reach} ${ys}, ${reach} ${yt}, 6 ${yt}`;
              const key = s.highlight ?? 'none';
              return (
                <motion.path
                  key={s.address}
                  fill="none"
                  stroke={TINT[key].arrow}
                  strokeWidth={2.25}
                  strokeLinecap="round"
                  markerEnd={`url(#m-${uid}-${key})`}
                  initial={{ pathLength: 0, d }}
                  animate={{ pathLength: 1, d }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                />
              );
            })}
          </svg>
        </div>
      </div>

      {card.question && <p className="font-bold text-[16px]">{card.question}</p>}
      {graded && (
        <ChoiceList
          choices={card.choices!}
          picked={picked}
          wrong={wrong}
          correctIndex={card.correctIndex}
          solved={solved}
          onPick={setPicked}
          mono={card.choices!.every((c) => c.length <= 8)}
        />
      )}

      <div className="flex gap-2">
        {canRun && (
          <GhostButton className="flex-1" onClick={run} data-key="space">
            {mutated ? `↺ ${ui.buttons.reset}` : `▶ ${ui.buttons.run}`}
          </GhostButton>
        )}
        {graded && !solved && (
          <PrimaryButton className="flex-1" disabled={picked === null} onClick={check} data-key="enter">
            {ui.buttons.check}
          </PrimaryButton>
        )}
      </div>
    </div>
  );
}
