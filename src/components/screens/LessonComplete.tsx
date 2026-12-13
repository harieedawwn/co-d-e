import { motion } from 'motion/react';
import { ASSETS } from '../../content/copy';
import { layoutSpring, staggerContainer, staggerItem } from '../../engine/motionTokens';
import { useLearnerStore } from '../../store/useLearnerStore';
import { skillName, useT } from '../../i18n/useT';
import type { Lesson } from '../../types/lesson';
import { GhostButton, PrimaryButton } from '../ui';
import type { LessonStats } from './LessonShell';


export default function LessonComplete({
  lesson,
  stats,
  nextLesson,
  onNext,
  onMap,
}: {
  lesson: Lesson;
  stats: LessonStats;
  nextLesson?: Lesson;
  onNext: (id: string) => void;
  onMap: () => void;
}) {
  const mastery = useLearnerStore((s) => s.mastery);
  const { locale, app } = useT();
  const accuracy = stats.graded ? Math.round((stats.firstTryCorrect / stats.graded) * 100) : 100;

  return (
    <div className="mx-auto max-w-xl px-4 pt-6 pb-12 text-center">
      <img src={ASSETS.uiLessonComplete} alt="" width={960} height={720} className="mx-auto w-full max-w-sm aspect-[4/3] object-contain" />
      <p className="mt-2 text-xs font-extrabold uppercase tracking-[0.14em] text-emerald-600">{app.complete.label}</p>
      <h1 className="mt-1 text-[28px] font-extrabold tracking-tight leading-tight text-balance">{lesson.title}</h1>

      <motion.dl variants={staggerContainer} initial="initial" animate="animate" className="mt-6 grid grid-cols-3 gap-2">
        {[
          [app.complete.cards, String(stats.cardsSeen)],
          [app.complete.firstTry, `${stats.firstTryCorrect}/${stats.graded}`],
          [app.complete.accuracy, `${accuracy}%`],
        ].map(([k, v]) => (
          <motion.div key={k} variants={staggerItem} className="tactile-card py-3">
            <dd className="text-2xl font-extrabold tabular-nums">{v}</dd>
            <dt className="text-xs font-semibold text-muted mt-0.5">{k}</dt>
          </motion.div>
        ))}
      </motion.dl>

      {stats.skills.length > 0 && (
        <div className="mt-5 tactile-card p-4 text-left">
          <div className="text-xs font-bold uppercase tracking-[0.12em] text-muted">{app.complete.mastery}</div>
          <ul className="mt-3 grid gap-3">
            {stats.skills.map((id) => {
              const m = mastery[id]?.masteryScore ?? 0.5;
              return (
                <li key={id}>
                  <div className="flex justify-between text-sm font-semibold">
                    <span>{skillName(id, locale)}</span>
                    <span className="tabular-nums text-muted">{Math.round(m * 100)}%</span>
                  </div>
                  <div className="mt-1.5 h-2.5 rounded-full bg-subtle overflow-hidden">
                    <motion.div
                      className={`h-full rounded-full ${m >= 0.7 ? 'bg-emerald' : m >= 0.5 ? 'bg-cobalt' : 'bg-amber'}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: m }}
                      transition={{ ...layoutSpring, delay: 0.25 }}
                      style={{ originX: 0 }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className="mt-6 grid gap-2">
        {nextLesson && (
          <PrimaryButton onClick={() => onNext(nextLesson.id)}>{app.complete.next(nextLesson.title)}</PrimaryButton>
        )}
        <GhostButton onClick={onMap}>{app.complete.back}</GhostButton>
      </div>
    </div>
  );
}
