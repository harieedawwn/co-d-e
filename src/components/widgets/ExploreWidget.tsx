import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import type { ExploreCard } from '../../types/lesson';
import { layoutSpring, tapSpring } from '../../engine/motionTokens';
import { playSound } from '../../engine/soundEngine';
import CodeBlock from '../CodeBlock';
import { useT } from '../../i18n/useT';
import { Chip, TONE_BG } from '../ui';
import type { WidgetProps } from './types';

export default function ExploreWidget({ card, onReady }: WidgetProps<ExploreCard>) {
  const { app } = useT();
  const [sel, setSel] = useState(0);
  const opt = card.options[sel];
  const code = card.codeTemplate.replace('{{VALUE}}', String(opt.value));
  const lines = code.split('\n');

  // which line to spotlight: the active branch if any, else the line that changes
  const branchLines = useMemo(
    () => lines.map((l, i) => (/^\s*(if|elif|else)\b/.test(l) ? i + 1 : 0)).filter(Boolean),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [card.id],
  );
  const valueLine = card.codeTemplate.split('\n').findIndex((l) => l.includes('{{VALUE}}')) + 1;
  const activeLine = opt.activeBranch ? branchLines[opt.activeBranch - 1] : valueLine;

  const pick = (i: number) => {
    playSound('tap');
    setSel(i);
    onReady();
  };

  return (
    <div className="grid gap-4">
      <CodeBlock
        lines={lines}
        activeLine={activeLine}
        lineState={(n) => (opt.activeBranch && branchLines.includes(n) && n !== activeLine ? 'dim' : 'none')}
      />

      <div>
        <div className="text-xs font-bold uppercase tracking-[0.12em] text-muted mb-2">
          {app.widget.set} <span className="code-font normal-case tracking-normal text-ink">{card.variableName}</span>
        </div>
        {card.controlKind === 'slider' ? (
          <input
            type="range"
            min={0}
            max={card.options.length - 1}
            step={1}
            value={sel}
            onChange={(e) => pick(Number(e.target.value))}
            className="w-full accent-[#2563EB] h-11"
            aria-label={card.variableName}
          />
        ) : (
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={card.variableName}>
            {card.options.map((o, i) => (
              <motion.button
                key={o.label}
                role="radio"
                aria-checked={i === sel}
                data-key-choice={i + 1}
                whileTap={{ scale: 0.94 }}
                transition={tapSpring}
                onClick={() => pick(i)}
                className={`tactile-btn min-h-[48px] px-4 rounded-xl border-[1.5px] font-semibold code-font text-[15px] ${
                  i === sel ? 'bg-ink text-white border-ink border-b-black' : 'bg-card border-subtle border-b-tactile'
                }`}
              >
                {o.label}
              </motion.button>
            ))}
          </div>
        )}
      </div>

      <div className="tactile-card p-4 grid gap-3" aria-live="polite">
        <motion.div key={sel} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18 }}>
          <Chip tone={opt.statusTone} className="text-[13px] py-1">{opt.statusLabel}</Chip>
        </motion.div>
        {opt.visualPercent !== undefined && (
          <div className="h-3.5 rounded-full bg-subtle overflow-hidden" aria-hidden>
            <motion.div
              className={`h-full rounded-full ${TONE_BG[opt.statusTone]}`}
              initial={false}
              animate={{ scaleX: opt.visualPercent / 100 }}
              transition={layoutSpring}
              style={{ originX: 0 }}
            />
          </div>
        )}
        {opt.note && <p className="text-sm text-muted">{opt.note}</p>}
      </div>
    </div>
  );
}
