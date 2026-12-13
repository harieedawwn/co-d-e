import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { LearnerLevel, LearnerProfile, LearningStyle, SkillMastery } from '../types/lesson';
import {
  initialSession,
  recordAttempt,
  updateMastery,
  type AdaptiveSession,
  type AttemptInput,
  type AttemptOutcome,
} from '../engine/adaptiveEngine';
import { setMuted } from '../engine/soundEngine';

interface LearnerState {
  profile: LearnerProfile;
  mastery: Record<string, SkillMastery>;
  completedLessons: string[];
  /** Not persisted: per-visit adaptive counters. */
  session: AdaptiveSession;
  /** Not persisted: learner accepted "Bump up the difficulty". */
  skipWarmups: boolean;

  completeCalibration: (level: LearnerLevel, style: LearningStyle) => void;
  resetCalibration: () => void;
  toggleSound: () => void;
  /** Graded attempt → updates counters (and mastery on first try), returns banner signals. */
  submitAttempt: (skillId: string, input: AttemptInput) => AttemptOutcome;
  setSkipWarmups: (v: boolean) => void;
  markLessonComplete: (lessonId: string) => void;
}

const defaultProfile: LearnerProfile = {
  calibrated: false,
  level: 'brand_new',
  style: 'puzzle_first',
  soundEnabled: true,
};

export const useLearnerStore = create<LearnerState>()(
  persist(
    (set, get) => ({
      profile: defaultProfile,
      mastery: {},
      completedLessons: [],
      session: initialSession,
      skipWarmups: false,

      completeCalibration: (level, style) =>
        set((s) => ({ profile: { ...s.profile, calibrated: true, level, style } })),
      resetCalibration: () => set((s) => ({ profile: { ...s.profile, calibrated: false } })),
      toggleSound: () =>
        set((s) => {
          const soundEnabled = !s.profile.soundEnabled;
          setMuted(!soundEnabled);
          return { profile: { ...s.profile, soundEnabled } };
        }),
      submitAttempt: (skillId, input) => {
        const outcome = recordAttempt(get().session, input);
        set((s) => ({
          session: outcome.session,
          mastery: input.firstTry
            ? { ...s.mastery, [skillId]: updateMastery(s.mastery[skillId], skillId, input.correct, input.responseMs) }
            : s.mastery,
        }));
        return outcome;
      },
      setSkipWarmups: (v) => set({ skipWarmups: v }),
      markLessonComplete: (lessonId) =>
        set((s) =>
          s.completedLessons.includes(lessonId) ? s : { completedLessons: [...s.completedLessons, lessonId] },
        ),
    }),
    {
      name: 'code-learner-v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ profile: s.profile, mastery: s.mastery, completedLessons: s.completedLessons }),
      onRehydrateStorage: () => (state) => {
        if (state) setMuted(!state.profile.soundEnabled);
      },
    },
  ),
);
