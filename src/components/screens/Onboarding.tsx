import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { ASSETS, COPY } from '../../content/copy';
import { cardVariants, staggerContainer, staggerItem, tapSpring } from '../../engine/motionTokens';
import { playSound } from '../../engine/soundEngine';
import { useLearnerStore } from '../../store/useLearnerStore';
import { useT } from '../../i18n/useT';
import type { LearnerLevel, LearningStyle } from '../../types/lesson';
import CodeBlock from '../CodeBlock';
import { PrimaryButton, GhostButton } from '../ui';

const DATA = COPY.onboarding; // snippet / choices / answer are language-neutral
const LEVELS: LearnerLevel[] = ['brand_new', 'dabbled', 'getting_there', 'builder'];

export default function Onboarding() {
  const complete = useLearnerStore((s) => s.completeCalibration);
  const { ui } = useT();
  const O = ui.onboarding;
  const [step, setStep] = useState(0);
  const [level, setLevel] = useState<LearnerLevel | null>(null);
  const [guess, setGuess] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [style, setStyle] = useState<LearningStyle | null>(null);

  const go = (n: number) => {
    playSound('tap');
    setStep(n);
  };

  /** Step 2 nudges the self-reported level: skip → square one, wrong → at most "dabbled". */
  const finishStep2 = (skipped: boolean) => {
    if (skipped) setLevel('brand_new');
    else if (guess !== DATA.step2.correctIndex && level && LEVELS.indexOf(level) > 1) setLevel('dabbled');
    go(3);
  };

  return (
    <div className="mx-auto max-w-xl px-4 pt-6 pb-10">
      {step > 0 && (
        <div className="mb-6 flex items-center gap-3" aria-label={`${step}/3`}>
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-1.5 flex-1 rounded-full bg-subtle overflow-hidden">
              <motion.div
                className="h-full bg-cobalt rounded-full"
                initial={false}
                animate={{ scaleX: i <= step ? 1 : 0 }}
                style={{ originX: 0 }}
                transition={{ duration: 0.3 }}
              />
            </div>
          ))}
          <span className="text-xs font-semibold text-muted tabular-nums">{step}/3</span>
        </div>
      )}

      <AnimatePresence mode="wait">
        <motion.section key={step} variants={cardVariants} initial="initial" animate="animate" exit="exit">
          {step === 0 && (
            <div className="text-center">
              <img src={ASSETS.heroWelcome} alt="" width={960} height={720} className="mx-auto w-full max-w-md aspect-[4/3] object-contain" />
              <h1 className="mt-4 text-[28px] sm:text-[34px] font-extrabold tracking-tight leading-tight text-balance">{O.welcome.headline}</h1>
              <p className="mt-3 text-muted text-[17px] leading-relaxed text-pretty">{O.welcome.subtext}</p>
              <PrimaryButton className="mt-7 w-full sm:w-auto sm:px-10" onClick={() => go(1)}>
                {O.welcome.cta}
              </PrimaryButton>
            </div>
          )}

          {step === 1 && (
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-balance">{O.step1.question}</h2>
              <motion.ul variants={staggerContainer} initial="initial" animate="animate" className="mt-5 grid gap-3">
                {O.step1.stops.map((s, i) => {
                  const active = level === s.id;
                  return (
                    <motion.li key={s.id} variants={staggerItem}>
                      <motion.button
                        whileTap={{ scale: 0.985 }}
                        transition={tapSpring}
                        onClick={() => {
                          playSound('tap');
                          setLevel(s.id);
                        }}
                        aria-pressed={active}
                        className={`tactile-card w-full text-left p-4 flex items-center gap-4 transition-colors ${active ? '!border-cobalt bg-blue-50/60' : ''}`}
                      >
                        <span className="flex gap-1 shrink-0" aria-hidden>
                          {[0, 1, 2, 3].map((b) => (
                            <span key={b} className={`w-1.5 rounded-full ${b <= i ? (active ? 'bg-cobalt' : 'bg-ink/70') : 'bg-subtle'}`} style={{ height: 10 + b * 5 }} />
                          ))}
                        </span>
                        <span className="min-w-0">
                          <span className="block font-bold">{s.label}</span>
                          <span className="block text-sm text-muted mt-0.5">{s.desc}</span>
                        </span>
                      </motion.button>
                    </motion.li>
                  );
                })}
              </motion.ul>
              <PrimaryButton className="mt-6 w-full" disabled={!level} onClick={() => go(2)}>
                {ui.buttons.continue}
              </PrimaryButton>
            </div>
          )}

          {step === 2 && (
            <div>
              <p className="text-lg font-semibold leading-snug text-pretty">{O.step2.prompt}</p>
              <CodeBlock code={DATA.step2.snippet} className="mt-4" />
              <div className="mt-4 grid grid-cols-4 gap-2">
                {DATA.step2.choices.map((c, i) => {
                  const picked = guess === i;
                  const tone = checked && picked ? (i === DATA.step2.correctIndex ? 'right' : 'wrong') : checked && i === DATA.step2.correctIndex ? 'right' : '';
                  return (
                    <motion.button
                      key={c}
                      whileTap={{ scale: 0.95 }}
                      transition={tapSpring}
                      disabled={checked}
                      onClick={() => {
                        playSound('tap');
                        setGuess(i);
                      }}
                      className={`tactile-card h-14 font-mono text-lg font-semibold ${picked && !checked ? '!border-cobalt text-cobalt' : ''} ${tone === 'right' ? '!border-emerald bg-emerald-50 text-emerald-700' : ''} ${tone === 'wrong' ? '!border-coral bg-red-50 text-red-700' : ''}`}
                    >
                      {c}
                    </motion.button>
                  );
                })}
              </div>
              <AnimatePresence>
                {checked && (
                  <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-4 text-[15px] font-semibold">
                    {guess === DATA.step2.correctIndex ? ui.feedback.correct[1] : ui.feedback.incorrect[0]}
                  </motion.p>
                )}
              </AnimatePresence>
              <p className="mt-4 text-sm text-muted">{O.step2.helper}</p>
              <div className="mt-5 flex gap-3">
                {!checked && (
                  <GhostButton className="flex-1" onClick={() => finishStep2(true)}>
                    {ui.buttons.skipThis}
                  </GhostButton>
                )}
                {checked ? (
                  <PrimaryButton className="flex-1" onClick={() => finishStep2(false)}>
                    {ui.buttons.continue}
                  </PrimaryButton>
                ) : (
                  <PrimaryButton
                    className="flex-1"
                    disabled={guess === null}
                    onClick={() => {
                      setChecked(true);
                      playSound(guess === DATA.step2.correctIndex ? 'correct' : 'incorrect');
                    }}
                  >
                    {ui.buttons.check}
                  </PrimaryButton>
                )}
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <img src={ASSETS.calibrationStyle} alt="" width={960} height={720} className="mx-auto w-full max-w-xs aspect-[4/3] object-contain" />
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-balance">{O.step3.question}</h2>
              <motion.ul variants={staggerContainer} initial="initial" animate="animate" className="mt-5 grid gap-3">
                {O.step3.options.map((o) => {
                  const active = style === o.id;
                  return (
                    <motion.li key={o.id} variants={staggerItem}>
                      <motion.button
                        whileTap={{ scale: 0.985 }}
                        transition={tapSpring}
                        aria-pressed={active}
                        onClick={() => {
                          playSound('tap');
                          setStyle(o.id);
                        }}
                        className={`tactile-card w-full text-left p-4 ${active ? '!border-cobalt bg-blue-50/60' : ''}`}
                      >
                        <span className="block font-bold">{o.title}</span>
                        <span className="block text-sm text-muted mt-0.5">{o.desc}</span>
                      </motion.button>
                    </motion.li>
                  );
                })}
              </motion.ul>
              <PrimaryButton
                className="mt-6 w-full"
                disabled={!style}
                onClick={() => {
                  playSound('complete');
                  complete(level ?? 'brand_new', style!);
                }}
              >
                {ui.buttons.continue}
              </PrimaryButton>
            </div>
          )}
        </motion.section>
      </AnimatePresence>
    </div>
  );
}
