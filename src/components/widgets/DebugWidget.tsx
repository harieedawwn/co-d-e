import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import type { DebugCard } from '../../types/lesson';
import { useT } from '../../i18n/useT';
import { DECO_ASSETS } from '../../i18n/copy';
import { staggerContainer, staggerItem, tapSpring } from '../../engine/motionTokens';
import { playSound } from '../../engine/soundEngine';
import CodeBlock from '../CodeBlock';
import { PrimaryButton } from '../ui';
import type { WidgetProps } from './types';

/** Fix options may carry a hint in trailing parentheses; the code line itself drops it. */
const fixToCode = (fix: string) => fix.replace(/\s*\([^()]*\)\s*$/, '');

type Phase = 'line' | 'fix' | 'done';

export default function DebugWidget({ card, onAttempt, solved, assist }: WidgetProps<DebugCard>) {
  const { ui, app } = useT();
  const [phase, setPhase] = useState<Phase>('line');
  const [pickedLine, setPickedLine] = useState<number | null>(null);
  const [missLine, setMissLine] = useState<number | null>(null);
  const [fix, setFix] = useState<number | null>(null);
  const [badFixes, setBadFixes] = useState<number[]>([]);
  const [ran, setRan] = useState<'buggy' | 'wrong' | 'fixed'>('buggy');

  useEffect(() => {
    if (assist > 0 && phase === 'line') {
      setPickedLine(card.bugLine);
      setPhase('fix');
    }
  }, [assist, phase, card.bugLine]);

  const pickLine = (n: number) => {
    if (phase !== 'line') return;
    if (n === card.bugLine) {
      playSound('tap');
      setPickedLine(n);
      setMissLine(null);
      setPhase('fix');
    } else {
      setMissLine(n);
      onAttempt(false);
    }
  };

  const run = () => {
    if (fix === null) return;
    const ok = fix === card.correctFixIndex;
    if (ok) {
      setRan('fixed');
      setPhase('done');
    } else {
      setRan('wrong');
      setBadFixes((b) => [...b, fix]);
      setFix(null);
    }
    onAttempt(ok);
  };

  const lines = card.codeLines.map((l, i) =>
    phase === 'done' && i + 1 === card.bugLine ? fixToCode(card.fixOptions[card.correctFixIndex]) : l,
  );

  return (
    <div className="grid gap-4">
      <div className="flex items-center gap-3">
        <img src={DECO_ASSETS.rubberDuck} alt="" width={960} height={720} className="w-14 aspect-[4/3] object-contain shrink-0" />
        <p className="text-sm font-semibold text-muted">
          {phase === 'line' ? app.widget.debugStep1 : phase === 'fix' ? app.widget.debugStep2 : app.widget.debugDone}
        </p>
      </div>
      <CodeBlock
        lines={lines}
        onLineClick={phase === 'line' && !solved ? pickLine : undefined}
        lineState={(n) =>
          phase === 'done' && n === card.bugLine
            ? 'fixed'
            : n === pickedLine
              ? 'bug'
              : n === missLine
                ? 'selected'
                : 'none'
        }
      />

      <AnimatePresence>
        {missLine !== null && phase === 'line' && (
          <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-sm text-muted">
            {app.widget.debugMiss(missLine)}
          </motion.p>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {phase !== 'line' && (
          <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}>
            <motion.div variants={staggerContainer} initial="initial" animate="animate" className="grid gap-2" role="radiogroup" aria-label={app.widget.pickFix}>
              {card.fixOptions.map((f, i) => {
                const bad = badFixes.includes(i);
                const right = phase === 'done' && i === card.correctFixIndex;
                return (
                  <motion.button
                    key={i}
                    variants={staggerItem}
                    role="radio"
                    aria-checked={fix === i}
                    data-key-choice={i + 1}
                    whileTap={{ scale: 0.985 }}
                    transition={tapSpring}
                    disabled={phase === 'done' || bad}
                    onClick={() => {
                      playSound('tap');
                      setFix(i);
                    }}
                    className={`tactile-card min-h-[52px] px-4 py-2.5 text-left code-font text-[14px] ${
                      right ? '!border-emerald bg-emerald-50' : bad ? 'opacity-45 line-through decoration-coral' : fix === i ? '!border-cobalt bg-blue-50/60' : ''
                    }`}
                  >
                    {f}
                  </motion.button>
                );
              })}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="rounded-xl bg-code px-4 py-3 code-font text-sm" aria-live="polite">
        <span className="text-slate-400">{ran === 'fixed' ? app.widget.outputFixed : app.widget.outputNow}</span>
        <motion.div key={ran + badFixes.length} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-1 flex items-center gap-2">
          <span className={ran === 'fixed' ? 'text-emerald-300' : 'text-red-300'}>&gt; {ran === 'fixed' ? card.fixedOutput : card.buggyOutput}</span>
          {ran === 'wrong' && <span className="text-slate-400 text-xs">· {app.widget.fixNoChange}</span>}
        </motion.div>
      </div>

      {phase === 'fix' && (
        <PrimaryButton disabled={fix === null} onClick={run} data-key="enter">
          ▶ {ui.buttons.run}
        </PrimaryButton>
      )}
    </div>
  );
}
