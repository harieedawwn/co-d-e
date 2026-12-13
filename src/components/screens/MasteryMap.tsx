import { motion } from 'motion/react';
import { layoutSpring, staggerContainer, staggerItem, tapSpring } from '../../engine/motionTokens';
import { skillCatalog, skillStatus, type SkillStatus } from '../../engine/skills';
import { DECO_ASSETS } from '../../i18n/copy';
import { skillName, useT } from '../../i18n/useT';
import { useTracks } from '../../i18n/useTracks';
import { playSound } from '../../engine/soundEngine';
import { useLearnerStore } from '../../store/useLearnerStore';

const STATUS_STYLE: Record<SkillStatus, { dot: string; bar: string; text: string }> = {
  solid: { dot: 'bg-emerald', bar: 'bg-emerald', text: 'text-emerald-700' },
  growing: { dot: 'bg-cobalt', bar: 'bg-cobalt', text: 'text-blue-700' },
  review: { dot: 'bg-amber', bar: 'bg-amber', text: 'text-amber-700' },
  new: { dot: 'bg-tactile', bar: 'bg-tactile', text: 'text-muted' },
};

export default function MasteryMap({ onOpenLesson }: { onOpenLesson: (id: string) => void }) {
  const mastery = useLearnerStore((s) => s.mastery);
  const { tracks, custom } = useTracks();
  const { locale, ui, app } = useT();
  const STATUS_LABEL: Record<SkillStatus, string> = { solid: ui.status.solid, growing: ui.status.gettingThere, review: ui.status.needsReview, new: ui.status.notStarted };
  const name = (id: string) => skillName(id, locale);
  const groups = skillCatalog(tracks, custom, (t) => app.masteryPage.trackGroup(t.number, t.title), app.masteryPage.aiGroup);
  const all = groups.flatMap((g) => g.skills);
  const counts = all.reduce<Record<SkillStatus, number>>(
    (acc, s) => {
      acc[skillStatus(mastery[s.skillId])] += 1;
      return acc;
    },
    { solid: 0, growing: 0, review: 0, new: 0 },
  );
  const toReview = all.filter((s) => skillStatus(mastery[s.skillId]) === 'review');

  return (
    <div className="mx-auto max-w-3xl px-4 pt-6 pb-12">
      <div className="flex items-center gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-[28px] sm:text-[34px] font-extrabold tracking-tight leading-tight">{app.masteryPage.title}</h1>
          <p className="mt-1 text-muted text-pretty">{app.masteryPage.intro}</p>
        </div>
        <img src={DECO_ASSETS.compassMap} alt="" width={960} height={720} className="w-24 sm:w-36 aspect-[4/3] object-contain shrink-0" />
      </div>

      <motion.dl variants={staggerContainer} initial="initial" animate="animate" className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2">
        {(['solid', 'growing', 'review', 'new'] as SkillStatus[]).map((k) => (
          <motion.div key={k} variants={staggerItem} className="tactile-card px-3 py-3">
            <dd className="text-2xl font-extrabold tabular-nums">{counts[k]}</dd>
            <dt className={`text-xs font-bold flex items-center gap-1.5 ${STATUS_STYLE[k].text}`}>
              <span className={`size-2 rounded-full ${STATUS_STYLE[k].dot}`} aria-hidden />
              {STATUS_LABEL[k]}
            </dt>
          </motion.div>
        ))}
      </motion.dl>

      {toReview.length > 0 && (
        <div className="mt-5 rounded-2xl border-[1.5px] border-amber/60 border-b-[3px] bg-amber-50/70 p-4">
          <p className="font-bold">{app.masteryPage.review}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {toReview.map((s) => (
              <motion.button
                key={s.skillId}
                whileTap={{ scale: 0.95 }}
                transition={tapSpring}
                onClick={() => {
                  playSound('tap');
                  onOpenLesson(s.lessonId);
                }}
                className="min-h-[44px] rounded-xl bg-white border border-amber/50 px-3 text-sm font-semibold"
              >
                {app.masteryPage.practise(name(s.skillId))}
              </motion.button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 grid gap-5">
        {groups.map((g) => (
          <section key={g.id}>
            <h2 className="text-xs font-extrabold uppercase tracking-[0.14em] text-muted">{g.title}</h2>
            <ul className="mt-2 grid gap-2">
              {g.skills.map((s) => {
                const m = mastery[s.skillId];
                const st = skillStatus(m);
                const score = m?.masteryScore ?? 0;
                return (
                  <li key={s.skillId}>
                    <button
                      onClick={() => {
                        playSound('tap');
                        onOpenLesson(s.lessonId);
                      }}
                      className="w-full tactile-card px-4 py-3 text-left grid gap-2 hover:border-cobalt/40 transition-colors"
                      aria-label={`${name(s.skillId)}: ${STATUS_LABEL[st]}. ${app.masteryPage.open}`}
                    >
                      <span className="flex items-center gap-2">
                        <span className="font-bold flex-1 min-w-0 truncate">{name(s.skillId)}</span>
                        <span className={`text-xs font-bold ${STATUS_STYLE[st].text}`}>{STATUS_LABEL[st]}</span>
                        <span className="text-xs font-semibold text-muted tabular-nums w-10 text-right">{m ? `${Math.round(score * 100)}%` : '—'}</span>
                      </span>
                      <span className="h-2 rounded-full bg-subtle overflow-hidden" aria-hidden>
                        <motion.span
                          className={`block h-full rounded-full ${STATUS_STYLE[st].bar}`}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: m ? score : 0 }}
                          transition={layoutSpring}
                          style={{ originX: 0 }}
                        />
                      </span>
                      {m && (
                        <span className="text-[12px] text-muted">
                          {app.masteryPage.stats(m.correctFirstTry, m.totalAttempts, (m.avgResponseMs / 1000).toFixed(1))}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
