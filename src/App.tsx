import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { useLearnerStore } from './store/useLearnerStore';
import { ALL_TRACKS } from './content/tracks';
import type { Lesson } from './types/lesson';
import { cardVariants } from './engine/motionTokens';
import Header from './components/Header';
import Onboarding from './components/screens/Onboarding';
import TrackMap from './components/screens/TrackMap';
import LessonShell, { type LessonStats } from './components/screens/LessonShell';
import LessonComplete from './components/screens/LessonComplete';

type View =
  | { kind: 'map' }
  | { kind: 'lesson'; lessonId: string }
  | { kind: 'complete'; lessonId: string; stats: LessonStats };

const ALL_LESSONS: Lesson[] = ALL_TRACKS.flatMap((t) => t.lessons);
const findLesson = (id: string) => ALL_LESSONS.find((l) => l.id === id);

export default function App() {
  const calibrated = useLearnerStore((s) => s.profile.calibrated);
  const [view, setView] = useState<View>({ kind: 'map' });

  const lesson = view.kind !== 'map' ? findLesson(view.lessonId) : undefined;
  const nextLesson = lesson ? ALL_LESSONS[ALL_LESSONS.indexOf(lesson) + 1] : undefined;
  const goMap = () => setView({ kind: 'map' });

  const screenKey = !calibrated ? 'onboarding' : view.kind === 'map' ? 'map' : `${view.kind}-${view.lessonId}`;

  return (
    <div className="paper-grain min-h-dvh flex flex-col">
      <Header onHome={calibrated ? goMap : undefined} lessonTitle={view.kind === 'lesson' ? lesson?.title : undefined} />
      <main className="flex-1 w-full">
        <AnimatePresence mode="wait">
          <motion.div key={screenKey} variants={cardVariants} initial="initial" animate="animate" exit="exit">
            {!calibrated ? (
              <Onboarding />
            ) : view.kind === 'map' || !lesson ? (
              <TrackMap onOpenLesson={(id) => setView({ kind: 'lesson', lessonId: id })} />
            ) : view.kind === 'lesson' ? (
              <LessonShell
                lesson={lesson}
                onExit={goMap}
                onComplete={(stats) => setView({ kind: 'complete', lessonId: lesson.id, stats })}
              />
            ) : (
              <LessonComplete
                lesson={lesson}
                stats={view.stats}
                nextLesson={nextLesson}
                onNext={(id) => setView({ kind: 'lesson', lessonId: id })}
                onMap={goMap}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
