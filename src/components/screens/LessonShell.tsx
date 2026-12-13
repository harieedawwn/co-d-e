import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Lesson, LessonCard } from '../../types/lesson';
import { COPY } from '../../content/copy';
import { cardVariants, layoutSpring } from '../../engine/motionTokens';
import { isGradable, nextCardIndex, shouldAutoOpenMentalModel } from '../../engine/adaptiveEngine';
import { playSound } from '../../engine/soundEngine';
import { useLearnerStore } from '../../store/useLearnerStore';
import MicroCheckPanel, { Rich } from '../MicroCheckPanel';
import { Chip, GhostButton, PrimaryButton, type Tone } from '../ui';
import ExploreWidget from '../widgets/ExploreWidget';
import PredictWidget from '../widgets/PredictWidget';
import DebugWidget from '../widgets/DebugWidget';
import OrderWidget from '../widgets/OrderWidget';
import FlowCard from '../cards/FlowCard';
import MemoryCard from '../cards/MemoryCard';
import type { WidgetProps } from '../widgets/types';

export interface LessonStats {
  cardsSeen: number;
  graded: number;
  firstTryCorrect: number;
  skills: string[];
}

type Banner = null | 'scaffold' | 'levelUp';
type Feedback = null | { ok: boolean; text: string };

const DIFF_TONE: Record<LessonCard['difficulty'], Tone> = { warmup: 'emerald', core: 'cobalt', challenge: 'amber' };
const DIFF_LABEL: Record<LessonCard['difficulty'], string> = { warmup: 'Warmup', core: 'Core', challenge: 'Challenge' };

function Widget(props: WidgetProps<LessonCard>) {
  const { card } = props;
  switch (card.type) {
    case 'explore':
      return <ExploreWidget {...props} card={card} />;
    case 'predict':
      return <PredictWidget {...props} card={card} />;
    case 'debug':
      return <DebugWidget {...props} card={card} />;
    case 'order':
      return <OrderWidget {...props} card={card} />;
    case 'flow':
      return <FlowCard {...props} card={card} />;
    case 'memory':
      return <MemoryCard {...props} card={card} />;
  }
}

export default function LessonShell({
  lesson,
  onExit,
  onComplete,
}: {
  lesson: Lesson;
  onExit: () => void;
  onComplete: (s: LessonStats) => void;
}) {
  const cards = lesson.cards;
  const style = useLearnerStore((s) => s.profile.style);
  const skipWarmups = useLearnerStore((s) => s.skipWarmups);
  const setSkipWarmups = useLearnerStore((s) => s.setSkipWarmups);
  const submitAttempt = useLearnerStore((s) => s.submitAttempt);
  const markLessonComplete = useLearnerStore((s) => s.markLessonComplete);

  const firstIdx = (() => {
    const i = nextCardIndex(cards, -1, { skipWarmups });
    return i >= cards.length ? 0 : i;
  })();

  const [idx, setIdx] = useState(firstIdx);
  const [attempts, setAttempts] = useState(0);
  const [solved, setSolved] = useState(false);
  const [ready, setReady] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [banner, setBanner] = useState<Banner>(null);
  const [microOpen, setMicroOpen] = useState(false);
  const [assist, setAssist] = useState(0);
  const [mentalOpen, setMentalOpen] = useState(shouldAutoOpenMentalModel(style));
  const [visited, setVisited] = useState<number[]>([firstIdx]);

  const startRef = useRef(performance.now());
  const stats = useRef<LessonStats>({ cardsSeen: 0, graded: 0, firstTryCorrect: 0, skills: [] });
  const feedbackRef = useRef<HTMLDivElement>(null);

  const card = cards[idx];
  const gradable = isGradable(card);
  const canContinue = gradable ? solved : ready;

  useEffect(() => {
    startRef.current = performance.now();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [idx]);

  useEffect(() => {
    if (feedback?.ok) feedbackRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [feedback]);

  const goTo = (next: number) => {
    stats.current.cardsSeen += 1;
    if (!stats.current.skills.includes(card.skillId)) stats.current.skills.push(card.skillId);
    if (next >= cards.length) {
      markLessonComplete(lesson.id);
      playSound('complete');
      onComplete({ ...stats.current });
      return;
    }
    playSound('tap');
    setIdx(next);
    setVisited((v) => [...v, next]);
    setAttempts(0);
    setSolved(false);
    setReady(false);
    setFeedback(null);
    setBanner(null);
    setMicroOpen(false);
    setAssist(0);
    setMentalOpen(shouldAutoOpenMentalModel(style));
  };

  const onAttempt = (correct: boolean) => {
    const firstTry = attempts === 0;
    const outcome = submitAttempt(card.skillId, {
      correct,
      firstTry,
      responseMs: performance.now() - startRef.current,
    });
    setAttempts((a) => a + 1);
    if (firstTry) {
      stats.current.graded += 1;
      if (correct) stats.current.firstTryCorrect += 1;
    }
    if (correct) {
      playSound('correct');
      setSolved(true);
      setMicroOpen(false);
      setFeedback({ ok: true, text: card.type !== 'explore' && 'correctFeedback' in card ? card.correctFeedback : COPY.feedback.correct[0] });
      setBanner(outcome.showLevelUp && !skipWarmups ? 'levelUp' : null);
    } else {
      playSound('incorrect');
      setFeedback({ ok: false, text: COPY.feedback.incorrect[attempts % COPY.feedback.incorrect.length] });
      if (outcome.showScaffold) setBanner('scaffold');
    }
  };

  const onReady = useCallback(() => setReady(true), []);

  const scaffoldGo = () => {
    playSound('tap');
    setBanner(null);
    if (card.microCheck) setMicroOpen(true);
    else setAssist((a) => a + 1);
  };

  const levelUpAccept = () => {
    setSkipWarmups(true);
    setBanner(null);
    goTo(nextCardIndex(cards, idx, { skipWarmups: true, jumpToChallenge: true }));
  };

  /* keyboard: 1–4 choose · Enter check/continue · Space step/run · R reset */
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      const root = rootRef.current;
      if (!root) return;
      const hit = (sel: string) => {
        const el = [...root.querySelectorAll<HTMLButtonElement>(sel)].find((b) => !b.disabled && b.offsetParent !== null);
        if (el) {
          e.preventDefault();
          el.click();
          return true;
        }
        return false;
      };
      const k = e.key.toLowerCase();
      if (/^[1-9]$/.test(k)) hit(`[data-key-choice="${k}"]`);
      else if (k === 'enter') {
        // a focused plain button (e.g. "How it works") handles Enter itself
        if (t?.tagName === 'BUTTON' && !t.hasAttribute('data-key-choice') && !t.hasAttribute('data-key')) return;
        hit('[data-key="banner"]') || hit('[data-key="continue"]') || hit('[data-key="enter"]');
      } else if (k === ' ') {
        if (t?.tagName === 'BUTTON' && !t.hasAttribute('data-key-choice') && !t.hasAttribute('data-key')) return;
        hit('[data-key="space"]') || e.preventDefault();
      } else if (k === 'r') hit('[data-key="r"]');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const isLast = nextCardIndex(cards, idx, { skipWarmups }) >= cards.length;

  return (
    <div ref={rootRef} className={`mx-auto max-w-2xl px-4 pt-4 ${banner ? 'pb-64' : 'pb-12'}`}>
      {/* progress */}
      <div className="flex items-center gap-3 mb-5">
        <button onClick={onExit} className="size-11 -ml-2 grid place-items-center rounded-xl text-muted hover:text-ink hover:bg-white" aria-label="Leave lesson">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
        <div className="flex-1 flex gap-1.5" aria-label={`Card ${idx + 1} of ${cards.length}`}>
          {cards.map((c, i) => (
            <div key={c.id} className="h-2 flex-1 rounded-full bg-subtle overflow-hidden">
              <motion.div
                className={`h-full rounded-full ${i === idx ? 'bg-cobalt' : visited.includes(i) ? 'bg-emerald' : 'bg-transparent'}`}
                initial={false}
                animate={{ scaleX: visited.includes(i) || i === idx ? 1 : 0 }}
                style={{ originX: 0 }}
                transition={layoutSpring}
              />
            </div>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.article key={card.id} variants={cardVariants} initial="initial" animate="animate" exit="exit">
          <div className="flex gap-4 items-start">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap gap-2">
                <Chip tone="ink">{card.tag}</Chip>
                <Chip tone={DIFF_TONE[card.difficulty]}>{DIFF_LABEL[card.difficulty]}</Chip>
              </div>
              <h1 className="mt-3 text-[24px] sm:text-[28px] font-extrabold tracking-tight leading-[1.2] text-balance">{card.headline}</h1>
            </div>
            {card.illustration && (
              <img src={card.illustration} alt="" width={960} height={720} className="w-24 sm:w-36 aspect-[4/3] object-contain shrink-0 -mt-1" />
            )}
          </div>
          <p className="mt-3 text-[16.5px] leading-relaxed text-ink/85 text-pretty">
            <Rich text={card.body} />
          </p>

          {card.mentalModelNote && (
            <div className="mt-4 rounded-2xl border border-subtle bg-white/70">
              <button
                onClick={() => setMentalOpen((o) => !o)}
                aria-expanded={mentalOpen}
                className="w-full min-h-[48px] px-4 flex items-center gap-2 text-left font-bold text-[15px]"
              >
                <span className="size-6 rounded-full bg-blue-50 text-cobalt grid place-items-center text-sm" aria-hidden>
                  i
                </span>
                How it works under the hood
                <motion.span animate={{ rotate: mentalOpen ? 180 : 0 }} className="ml-auto text-muted" aria-hidden>
                  ▾
                </motion.span>
              </button>
              <AnimatePresence initial={false}>
                {mentalOpen && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                    <p className="px-4 pb-4 text-[15px] text-muted leading-relaxed">
                      <Rich text={card.mentalModelNote} />
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          <AnimatePresence>
            {microOpen && card.microCheck && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                <div className="pt-4">
                  <MicroCheckPanel check={card.microCheck} onDone={() => setMicroOpen(false)} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-5">
            <Widget card={card} onAttempt={onAttempt} onReady={onReady} solved={solved} assist={assist} />
          </div>

          <div ref={feedbackRef} aria-live="polite">
            <AnimatePresence mode="wait">
              {feedback && (
                <motion.div
                  key={feedback.ok ? 'ok' : `bad-${attempts}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={`mt-4 rounded-2xl border-[1.5px] border-b-[3px] p-4 ${feedback.ok ? 'border-emerald/60 bg-emerald-50' : 'border-coral/40 bg-red-50/70'}`}
                >
                  <p className={`font-bold ${feedback.ok ? 'text-emerald-800' : 'text-red-800'}`}>
                    <Rich text={feedback.text} />
                  </p>
                  {feedback.ok && (
                    <p className="mt-2 text-[15px] text-ink/80">
                      <span className="font-bold">Takeaway · </span>
                      <Rich text={card.takeaway} />
                    </p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
            {!gradable && ready && (
              <p className="mt-4 text-[15px] text-ink/80 rounded-2xl bg-white/70 border border-subtle p-4">
                <span className="font-bold">Takeaway · </span>
                <Rich text={card.takeaway} />
              </p>
            )}
          </div>

          <AnimatePresence>
            {canContinue && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-5">
                <PrimaryButton className="w-full" onClick={() => goTo(nextCardIndex(cards, idx, { skipWarmups }))} data-key="continue">
                  {isLast ? COPY.buttons.finishLesson : COPY.buttons.continue}
                </PrimaryButton>
              </motion.div>
            )}
          </AnimatePresence>
          <p className="mt-6 hidden md:block text-center text-xs text-muted">
            <kbd className="code-font">1–4</kbd> pick · <kbd className="code-font">Enter</kbd> check / continue · <kbd className="code-font">Space</kbd> step / run · <kbd className="code-font">R</kbd> reset
          </p>
        </motion.article>
      </AnimatePresence>

      {/* adaptive banners slide up from the bottom so they are visible wherever the learner has scrolled */}
      <AnimatePresence>
        {banner && (
          <motion.aside
            key={banner}
            role="status"
            initial={{ y: '120%' }}
            animate={{ y: 0 }}
            exit={{ y: '120%' }}
            transition={layoutSpring}
            className="fixed inset-x-0 bottom-0 z-40 px-3"
            style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}
          >
            <div className={`mx-auto max-w-2xl rounded-2xl border-[1.5px] border-b-4 p-4 shadow-[0_12px_32px_-12px_rgba(17,24,39,0.35)] ${banner === 'scaffold' ? 'bg-amber-50 border-amber/70' : 'bg-blue-50 border-cobalt/60'}`}>
              {banner === 'scaffold' ? (
                <>
                  <p className="font-extrabold">{COPY.adaptive.scaffold.title}</p>
                  <p className="mt-1 text-[15px] text-ink/80">{COPY.adaptive.scaffold.body}</p>
                  <div className="mt-3 flex gap-2">
                    <GhostButton className="min-h-[48px]" onClick={() => setBanner(null)} aria-label="Dismiss">
                      ✕
                    </GhostButton>
                    <PrimaryButton className="flex-1 min-h-[48px]" onClick={scaffoldGo} data-key="banner">
                      {COPY.adaptive.scaffold.cta}
                    </PrimaryButton>
                  </div>
                </>
              ) : (
                <>
                  <p className="font-extrabold">{COPY.adaptive.levelUp.title}</p>
                  <p className="mt-1 text-[15px] text-ink/80">{COPY.adaptive.levelUp.body}</p>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <GhostButton className="min-h-[48px]" onClick={() => setBanner(null)}>
                      {COPY.adaptive.levelUp.secondaryCta}
                    </GhostButton>
                    <PrimaryButton className="min-h-[48px]" onClick={levelUpAccept} data-key="banner">
                      {COPY.adaptive.levelUp.primaryCta}
                    </PrimaryButton>
                  </div>
                </>
              )}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}
