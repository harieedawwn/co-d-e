import { AnimatePresence, motion } from 'motion/react';
import { lazy, Suspense, useMemo, useState } from 'react';
import { useLearnerStore } from './store/useLearnerStore';
import { ALL_TRACKS } from './content/tracks';
import type { Lesson } from './types/lesson';
import { cardVariants } from './engine/motionTokens';
import Header, { type Tab } from './components/Header';
import Onboarding from './components/screens/Onboarding';
import TrackMap from './components/screens/TrackMap';
import LessonShell, { type LessonStats } from './components/screens/LessonShell';
import LessonComplete from './components/screens/LessonComplete';
import MasteryMap from './components/screens/MasteryMap';
// zod + prompt builder only load when these tabs open
const AiLab = lazy(() => import('./components/screens/AiLab'));
const Settings = lazy(() => import('./components/screens/Settings'));

const Loading = () => <div className="mx-auto max-w-2xl px-4 pt-10 text-center text-muted">Loading…</div>;

type View =
  | { kind: 'tab'; tab: Tab }
  | { kind: 'lesson'; lessonId: string; from: Tab }
  | { kind: 'complete'; lessonId: string; stats: LessonStats; from: Tab };

const BUILT_IN: Lesson[] = ALL_TRACKS.flatMap((t) => t.lessons);

export default function App() {
  const calibrated = useLearnerStore((s) => s.profile.calibrated);
  const custom = useLearnerStore((s) => s.customLessons);
  const [view, setView] = useState<View>({ kind: 'tab', tab: 'learn' });

  const lessons = useMemo(() => [...BUILT_IN, ...custom], [custom]);
  const lesson = view.kind !== 'tab' ? lessons.find((l) => l.id === view.lessonId) : undefined;
  const nextLesson = lesson
    ? lesson.trackId === 'ai-lab'
      ? undefined
      : lessons[BUILT_IN.indexOf(lesson) + 1]
    : undefined;

  const tab: Tab = view.kind === 'tab' ? view.tab : view.from;
  const goTab = (t: Tab) => setView({ kind: 'tab', tab: t });
  const open = (id: string) => setView({ kind: 'lesson', lessonId: id, from: tab });

  const screenKey = !calibrated ? 'onboarding' : view.kind === 'tab' || !lesson ? `tab-${tab}` : `${view.kind}-${view.lessonId}`;

  let screen;
  if (!calibrated) screen = <Onboarding />;
  else if (view.kind === 'tab' || !lesson) {
    screen =
      tab === 'mastery' ? (
        <MasteryMap onOpenLesson={open} />
      ) : tab === 'lab' ? (
        <AiLab onOpenLesson={open} onOpenSettings={() => goTab('settings')} />
      ) : tab === 'settings' ? (
        <Settings onOpenLab={() => goTab('lab')} />
      ) : (
        <TrackMap onOpenLesson={open} />
      );
  } else if (view.kind === 'lesson') {
    screen = (
      <LessonShell
        lesson={lesson}
        onExit={() => goTab(view.from)}
        onComplete={(stats) => setView({ kind: 'complete', lessonId: lesson.id, stats, from: view.from })}
      />
    );
  } else {
    screen = (
      <LessonComplete
        lesson={lesson}
        stats={view.stats}
        nextLesson={nextLesson}
        onNext={(id) => setView({ kind: 'lesson', lessonId: id, from: view.from })}
        onMap={() => goTab(view.from)}
      />
    );
  }

  return (
    <div className="paper-grain min-h-dvh flex flex-col">
      <Header
        onHome={calibrated ? () => goTab('learn') : undefined}
        lessonTitle={view.kind === 'lesson' ? lesson?.title : undefined}
        tab={calibrated ? tab : undefined}
        onTab={calibrated ? goTab : undefined}
      />
      <main className="flex-1 w-full">
        <AnimatePresence mode="wait">
          <motion.div key={screenKey} variants={cardVariants} initial="initial" animate="animate" exit="exit">
            <Suspense fallback={<Loading />}>{screen}</Suspense>
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
