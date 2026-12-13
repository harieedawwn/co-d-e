import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import type { DebugCard } from '../../types/lesson';
import { COPY } from '../../content/copy';
import { staggerContainer, staggerItem, tapSpring } from '../../engine/motionTokens';
import { playSound } from '../../engine/soundEngine';
import CodeBlock from '../CodeBlock';
import { PrimaryButton } from '../ui';
import type { WidgetProps } from './types';

/** Fix options may carry a hint in trailing parentheses; the code line itself drops it. */
const fixToCode = (fix: string) => fix.replace(/\s*\([^()]*\)\s*$/, '');

type Phase = 'line' | 'fix' | 'done';

export default function DebugWidget({ card, onAttempt, solved, assist }: WidgetProps<DebugCard>) {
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
      <p className="text-sm font-semibold text-muted">
        {phase === 'line' ? 'Step 1 · Tap the line that causes the bug.' : phase === 'fix' ? 'Step 2 · Pick the fix, then Run.' : 'Fixed and verified.'}
      </p>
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
            Line {missLine} does what it says. Look for the line whose result does not match the goal.
          </motion.p>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {phase !== 'line' && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="overflow-hidden">
            <motion.div variants={staggerContainer} initial="initial" animate="animate" className="grid gap-2" role="radiogroup" aria-label="Pick a fix">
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
        <span className="text-slate-400">{ran === 'fixed' ? 'Output after fix' : 'Current output'}</span>
        <motion.div key={ran + badFixes.length} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-1 flex items-center gap-2">
          <span className={ran === 'fixed' ? 'text-emerald-300' : 'text-red-300'}>&gt; {ran === 'fixed' ? card.fixedOutput : card.buggyOutput}</span>
          {ran === 'wrong' && <span className="text-slate-400 text-xs">· that fix did not change the result</span>}
        </motion.div>
      </div>

      {phase === 'fix' && (
        <PrimaryButton disabled={fix === null} onClick={run} data-key="enter">
          ▶ {COPY.buttons.run}
        </PrimaryButton>
      )}
    </div>
  );
}
