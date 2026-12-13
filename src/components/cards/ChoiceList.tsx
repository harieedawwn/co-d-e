import { motion } from 'motion/react';
import { tapSpring } from '../../engine/motionTokens';
import { playSound } from '../../engine/soundEngine';
import { Rich } from '../MicroCheckPanel';
import { useT } from '../../i18n/useT';

/** Text answer list shared by flow / memory cards. Keys 1–4 pick via data-key-choice. */
export default function ChoiceList({
  choices,
  picked,
  wrong,
  correctIndex,
  solved,
  onPick,
  mono = false,
}: {
  choices: string[];
  picked: number | null;
  wrong: number[];
  correctIndex?: number;
  solved: boolean;
  onPick: (i: number) => void;
  mono?: boolean;
}) {
  const { app } = useT();
  return (
    <div className={`grid gap-2 ${mono ? 'grid-cols-3' : ''}`} role="radiogroup" aria-label={app.widget.answer}>
      {choices.map((c, i) => {
        const isWrong = wrong.includes(i);
        const isRight = solved && i === correctIndex;
        return (
          <motion.button
            key={i}
            role="radio"
            aria-checked={picked === i}
            data-key-choice={i + 1}
            whileTap={{ scale: 0.985 }}
            animate={isWrong ? { x: [0, -5, 5, -3, 0] } : { x: 0 }}
            transition={tapSpring}
            disabled={solved || isWrong}
            onClick={() => {
              playSound('tap');
              onPick(i);
            }}
            className={`tactile-card min-h-[52px] px-4 py-2.5 ${mono ? 'text-center code-font text-lg font-semibold' : 'text-left text-[15px] font-semibold'} transition-colors ${
              isRight ? '!border-emerald bg-emerald-50 text-emerald-800' : isWrong ? 'opacity-45 line-through decoration-coral' : picked === i ? '!border-cobalt bg-blue-50/60' : ''
            }`}
          >
            <Rich text={c} />
          </motion.button>
        );
      })}
    </div>
  );
}
