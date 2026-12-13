import { motion } from 'motion/react';
import { useState } from 'react';
import type { MicroCheck } from '../types/lesson';
import { tapSpring } from '../engine/motionTokens';
import { playSound } from '../engine/soundEngine';
import { PrimaryButton } from './ui';
import { useT } from '../i18n/useT';

/** Inline code spans in data use backticks. */
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/(`[^`]+`)/g).map((part, i) =>
        part.startsWith('`') ? (
          <code key={i} className="code-font text-[0.92em] bg-subtle/70 rounded px-1 py-0.5">
            {part.slice(1, -1)}
          </code>
        ) : (
          part
        ),
      )}
    </>
  );
}
export { Rich };

export default function MicroCheckPanel({ check, onDone }: { check: MicroCheck; onDone: () => void }) {
  const { ui, app } = useT();
  const [wrong, setWrong] = useState<number[]>([]);
  const [right, setRight] = useState(false);

  return (
    <div className="rounded-2xl border-[1.5px] border-amber/60 border-b-[3px] bg-amber-50/70 p-4">
      <div className="text-xs font-extrabold uppercase tracking-[0.14em] text-amber-700">{app.lesson.smallerStep}{check.highlightLine ? ` · ${app.lesson.line(check.highlightLine)}` : ''}</div>
      <p className="mt-1.5 font-semibold leading-snug">
        <Rich text={check.prompt} />
      </p>
      <div className="mt-3 grid gap-2">
        {check.options.map((o, i) => {
          const isWrong = wrong.includes(i);
          const isRight = right && i === check.correctIndex;
          return (
            <motion.button
              key={i}
              data-key-choice={i + 1}
              whileTap={{ scale: 0.985 }}
              animate={isWrong ? { x: [0, -5, 5, -3, 0] } : { x: 0 }}
              transition={tapSpring}
              disabled={right || isWrong}
              onClick={() => {
                if (i === check.correctIndex) {
                  setRight(true);
                  playSound('correct');
                } else {
                  setWrong((w) => [...w, i]);
                  playSound('incorrect');
                }
              }}
              className={`min-h-[48px] rounded-xl border-[1.5px] border-b-[3px] px-3 py-2 text-left text-[15px] font-semibold bg-white ${
                isRight ? 'border-emerald text-emerald-700 bg-emerald-50' : isWrong ? 'border-subtle opacity-50 line-through' : 'border-subtle border-b-tactile'
              }`}
            >
              <Rich text={o} />
            </motion.button>
          );
        })}
      </div>
      {right && (
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-3">
          <p className="text-[15px]">
            <Rich text={check.explanation} />
          </p>
          <PrimaryButton className="mt-3 w-full" onClick={onDone} data-key="continue">
            {ui.buttons.backToQuestion}
          </PrimaryButton>
        </motion.div>
      )}
    </div>
  );
}
