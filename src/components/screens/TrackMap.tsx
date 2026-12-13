import { motion } from 'motion/react';
import { DECO_ASSETS } from '../../i18n/copy';
import { useT } from '../../i18n/useT';
import { useTracks } from '../../i18n/useTracks';
import { staggerContainer, staggerItem, tapSpring } from '../../engine/motionTokens';
import { playSound } from '../../engine/soundEngine';
import { useLearnerStore } from '../../store/useLearnerStore';
import type { Track } from '../../types/lesson';

const ACCENT: Record<Track['accent'], { bar: string; text: string; ring: string }> = {
  cobalt: { bar: 'bg-cobalt', text: 'text-cobalt', ring: 'group-hover:border-cobalt/50' },
  emerald: { bar: 'bg-emerald', text: 'text-emerald-600', ring: 'group-hover:border-emerald/50' },
  amber: { bar: 'bg-amber', text: 'text-amber-600', ring: 'group-hover:border-amber/50' },
  ink: { bar: 'bg-ink', text: 'text-ink', ring: 'group-hover:border-ink/40' },
};

export default function TrackMap({ onOpenLesson }: { onOpenLesson: (id: string) => void }) {
  const completed = useLearnerStore((s) => s.completedLessons);
  const resetCalibration = useLearnerStore((s) => s.resetCalibration);
  const { tracks } = useTracks();
  const { app } = useT();

  return (
    <div className="mx-auto max-w-5xl px-4 pt-6 pb-12">
      <div className="mb-6 flex items-center gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-[28px] sm:text-[34px] font-extrabold tracking-tight leading-tight text-balance">{app.tagline}</h1>
          <p className="mt-1 text-muted text-pretty">{app.map.intro}</p>
        </div>
        <img src={DECO_ASSETS.booksCoffee} alt="" width={960} height={720} className="w-24 sm:w-36 aspect-[4/3] object-contain shrink-0" />
      </div>

      <motion.div variants={staggerContainer} initial="initial" animate="animate" className="grid gap-5 md:grid-cols-[repeat(2,minmax(0,1fr))]">
        {tracks.map((track) => {
          const a = ACCENT[track.accent];
          const done = track.lessons.filter((l) => completed.includes(l.id)).length;
          return (
            <motion.article key={track.id} variants={staggerItem} className="tactile-card overflow-hidden flex flex-col min-w-0">
              <div className="relative bg-[#F3F1EC]">
                <img src={track.illustration} alt="" width={960} height={720} loading="lazy" className="w-full aspect-[16/9] object-cover object-center" />
                <span className={`absolute left-0 top-0 h-full w-1.5 ${a.bar}`} aria-hidden />
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-baseline justify-between gap-3">
                  <span className={`text-xs font-extrabold uppercase tracking-[0.14em] ${a.text}`}>{app.map.track} {track.number}</span>
                  <span className="text-xs font-semibold text-muted tabular-nums">
                    {app.map.done(done, track.lessons.length)}
                  </span>
                </div>
                <h2 className="mt-1 text-xl font-extrabold tracking-tight">{track.title}</h2>
                <p className="mt-1 text-[15px] text-muted leading-relaxed">{track.description}</p>
                <ul className="mt-4 grid gap-2">
                  {track.lessons.map((l, i) => {
                    const isDone = completed.includes(l.id);
                    return (
                      <li key={l.id}>
                        <motion.button
                          whileTap={{ scale: 0.985 }}
                          transition={tapSpring}
                          onClick={() => {
                            playSound('tap');
                            onOpenLesson(l.id);
                          }}
                          className={`group w-full min-h-[56px] rounded-xl border border-subtle bg-paper/60 px-3 py-2.5 flex items-center gap-3 text-left transition-colors hover:bg-white ${a.ring}`}
                        >
                          <span
                            className={`size-8 shrink-0 rounded-full grid place-items-center text-sm font-bold ${isDone ? 'bg-emerald text-white' : 'bg-white border border-tactile text-muted'}`}
                            aria-hidden
                          >
                            {isDone ? '✓' : i + 1}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block font-bold leading-snug">{l.title}</span>
                            <span className="block text-[13px] text-muted truncate">{l.subtitle}</span>
                          </span>
                          <span className="shrink-0 whitespace-nowrap text-xs font-semibold text-muted tabular-nums">{app.map.min(l.durationMin)}</span>
                        </motion.button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </motion.article>
          );
        })}
      </motion.div>

      <div className="mt-10 flex items-end justify-center gap-2 sm:gap-6" aria-hidden>
        {[DECO_ASSETS.folderTree, DECO_ASSETS.terminalWindow, DECO_ASSETS.microchipCpu, DECO_ASSETS.robotArm].map((src) => (
          <img key={src} src={src} alt="" width={960} height={720} loading="lazy" className="w-[22%] max-w-[140px] aspect-[4/3] object-contain opacity-90" />
        ))}
      </div>
      <p className="mt-2 text-center text-sm text-muted">{app.map.footer}</p>
      <div className="mt-4 text-center">
        <button onClick={resetCalibration} className="text-sm font-semibold text-muted underline underline-offset-4 decoration-tactile hover:text-ink min-h-[44px] px-3">
          {app.map.retake}
        </button>
      </div>
    </div>
  );
}
