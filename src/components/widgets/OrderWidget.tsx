import { LayoutGroup, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import type { OrderCard } from '../../types/lesson';
import { useT } from '../../i18n/useT';
import { layoutSpring } from '../../engine/motionTokens';
import { playSound } from '../../engine/soundEngine';
import CodeBlock, { highlight } from '../CodeBlock';
import { GhostButton, PrimaryButton } from '../ui';
import type { WidgetProps } from './types';

/** Tap-to-Reorder: tap a line in the pool to append it; tap a placed line to send it back. */
export default function OrderWidget({ card, onAttempt, solved, assist }: WidgetProps<OrderCard>) {
  const { ui, app } = useT();
  const all = card.scrambledLines.map((_, i) => i);
  const [placed, setPlaced] = useState<number[]>([]);
  const [wrongAt, setWrongAt] = useState<number | null>(null);
  const pool = all.filter((i) => !placed.includes(i));

  /** Scaffold nudge: lock in the correct prefix plus one more correct line. */
  useEffect(() => {
    if (assist === 0) return;
    setPlaced((p) => {
      let k = 0;
      while (k < p.length && card.scrambledLines[p[k]] === card.correctOrder[k]) k++;
      const prefix = p.slice(0, k);
      const nextText = card.correctOrder[k];
      const idx = card.scrambledLines.findIndex((l, i) => l === nextText && !prefix.includes(i));
      return idx === -1 ? prefix : [...prefix, idx];
    });
    setWrongAt(null);
  }, [assist, card]);

  const toggle = (i: number) => {
    if (solved) return;
    playSound('tap');
    setWrongAt(null);
    setPlaced((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]));
  };

  const check = () => {
    const firstBad = placed.findIndex((i, pos) => card.scrambledLines[i] !== card.correctOrder[pos]);
    const ok = firstBad === -1 && placed.length === card.correctOrder.length;
    setWrongAt(ok ? null : firstBad);
    onAttempt(ok);
  };

  const renderLine = (i: number, pos?: number, poolIdx?: number) => {
    const isWrong = pos !== undefined && wrongAt !== null && pos >= wrongAt;
    const isRight = solved && pos !== undefined;
    return (
      <motion.li key={i} layout layoutId={`ord-${card.id}-${i}`} transition={layoutSpring}>
        <button
          onClick={() => toggle(i)}
          disabled={solved}
          data-key-choice={poolIdx !== undefined ? poolIdx + 1 : undefined}
          className={`w-full min-h-[52px] flex items-center gap-3 rounded-xl border-[1.5px] border-b-[3px] px-3 text-left code-font text-[14px] sm:text-[15px] transition-colors ${
            pos === undefined
              ? 'bg-card border-subtle border-b-tactile text-ink'
              : isRight
                ? 'bg-emerald-950 border-emerald-500 text-slate-100'
                : isWrong
                  ? 'bg-code border-red-400 text-slate-100'
                  : 'bg-code border-slate-700 border-b-slate-950 text-slate-100'
          }`}
        >
          <span className={`w-5 shrink-0 text-right tabular-nums ${pos === undefined ? 'text-tactile' : 'text-slate-500'}`}>
            {pos === undefined ? '+' : pos + 1}
          </span>
          <span className="whitespace-pre overflow-hidden text-ellipsis">{pos === undefined ? card.scrambledLines[i] : highlight(card.scrambledLines[i])}</span>
        </button>
      </motion.li>
    );
  };

  return (
    <div className="grid gap-4">
      {card.contextLines && card.contextLines.length > 0 && <CodeBlock lines={card.contextLines} label={app.widget.already} />}

      <LayoutGroup id={card.id}>
        <section>
          <div className="text-xs font-bold uppercase tracking-[0.12em] text-muted mb-2">{app.widget.program}</div>
          <ol className="grid gap-2 min-h-[64px] rounded-2xl border-2 border-dashed border-tactile p-2">
            {placed.map((i, pos) => (
              renderLine(i, pos)
            ))}
            {placed.length === 0 && <li className="grid place-items-center text-sm text-muted min-h-[44px]">{app.widget.orderHint}</li>}
          </ol>
        </section>

        {pool.length > 0 && (
          <section>
            <div className="text-xs font-bold uppercase tracking-[0.12em] text-muted mb-2">{app.widget.available}</div>
            <ul className="grid gap-2">
              {pool.map((i, k) => (
                renderLine(i, undefined, k)
              ))}
            </ul>
          </section>
        )}
      </LayoutGroup>

      {!solved && (
        <div className="flex gap-2">
          <GhostButton
            className="flex-1"
            disabled={placed.length === 0}
            onClick={() => {
              playSound('tap');
              setPlaced([]);
              setWrongAt(null);
            }}
            data-key="r"
          >
            {ui.buttons.reset}
          </GhostButton>
          <PrimaryButton className="flex-1" disabled={pool.length > 0} onClick={check} data-key="enter">
            {ui.buttons.check}
          </PrimaryButton>
        </div>
      )}
    </div>
  );
}
