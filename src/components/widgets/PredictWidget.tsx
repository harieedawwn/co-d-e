import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import type { PredictCard } from '../../types/lesson';
import { useT } from '../../i18n/useT';
import { tapSpring } from '../../engine/motionTokens';
import { playSound } from '../../engine/soundEngine';
import CodeBlock from '../CodeBlock';
import { GhostButton, PrimaryButton } from '../ui';
import type { WidgetProps } from './types';

export default function PredictWidget({ card, onAttempt, solved, assist }: WidgetProps<PredictCard>) {
  const { ui, app } = useT();
  const [choice, setChoice] = useState<number | null>(null);
  const [wrong, setWrong] = useState<number[]>([]);
  const [step, setStep] = useState<number | null>(null);
  const [tried, setTried] = useState(false);

  useEffect(() => {
    if (assist > 0) setStep(0);
  }, [assist]);

  const trace = card.traceSteps;
  const cur = step !== null ? trace[step] : null;
  const prev = step !== null && step > 0 ? trace[step - 1] : null;

  const check = () => {
    if (choice === null) return;
    setTried(true);
    const ok = choice === card.correctIndex;
    if (!ok) {
      setWrong((w) => [...w, choice]);
      setChoice(null);
    }
    onAttempt(ok);
  };

  const stepNext = () => {
    playSound('tap');
    setStep((s) => (s === null ? 0 : Math.min(s + 1, trace.length - 1)));
  };

  const canStep = tried || solved || assist > 0;
  const atEnd = step === trace.length - 1;

  return (
    <div className="grid gap-4">
      <CodeBlock code={card.code} activeLine={cur?.line ?? null} />

      <AnimatePresence initial={false}>
        {cur && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="tactile-card p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-[0.12em] text-muted">{app.widget.watch}</span>
                <span className="text-xs font-semibold text-muted tabular-nums">
                  {app.widget.step(step! + 1, trace.length, cur.line)}
                </span>
              </div>
              <dl className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(110px,1fr))] gap-2">
                {Object.entries(cur.vars).map(([k, v]) => {
                  const changed = !prev || prev.vars[k] !== v;
                  return (
                    <div key={k} className={`rounded-xl border px-3 py-2 transition-colors ${changed ? 'border-cobalt bg-blue-50' : 'border-subtle bg-paper'}`}>
                      <dt className="code-font text-xs text-muted">{k}</dt>
                      <motion.dd
                        key={`${k}-${String(v)}`}
                        initial={changed ? { y: -6, opacity: 0 } : false}
                        animate={{ y: 0, opacity: 1 }}
                        transition={tapSpring}
                        className="code-font text-lg font-semibold text-ink"
                      >
                        {typeof v === 'string' ? `"${v}"` : String(v)}
                      </motion.dd>
                    </div>
                  );
                })}
              </dl>
              {cur.note && <p className="mt-3 text-[15px] text-ink">{cur.note}</p>}
              {cur.output && (
                <p className="mt-2 code-font text-sm rounded-lg bg-code text-emerald-300 px-3 py-2">&gt; {cur.output}</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={app.widget.prediction}>
        {card.choices.map((c, i) => {
          const isWrong = wrong.includes(i);
          const isRight = solved && i === card.correctIndex;
          const picked = choice === i;
          return (
            <motion.button
              key={i}
              role="radio"
              aria-checked={picked}
              data-key-choice={i + 1}
              whileTap={{ scale: 0.96 }}
              animate={isWrong ? { x: [0, -5, 5, -3, 0] } : { x: 0 }}
              transition={{ duration: 0.3 }}
              disabled={solved || isWrong}
              onClick={() => {
                playSound('tap');
                setChoice(i);
              }}
              className={`tactile-card min-h-[56px] code-font text-lg font-semibold transition-colors ${
                isRight
                  ? '!border-emerald bg-emerald-50 text-emerald-700'
                  : isWrong
                    ? 'opacity-50 line-through decoration-coral'
                    : picked
                      ? '!border-cobalt text-cobalt bg-blue-50/50'
                      : ''
              }`}
            >
              {c}
            </motion.button>
          );
        })}
      </div>

      <div className="flex gap-2">
        {canStep && (
          <GhostButton className="flex-1" onClick={atEnd ? () => setStep(null) : stepNext} data-key="space">
            {step === null ? ui.buttons.stepThrough : atEnd ? ui.buttons.reset : app.widget.nextStep}
          </GhostButton>
        )}
        {!solved && (
          <PrimaryButton className="flex-1" disabled={choice === null} onClick={check} data-key="enter">
            {ui.buttons.check}
          </PrimaryButton>
        )}
      </div>
    </div>
  );
}
