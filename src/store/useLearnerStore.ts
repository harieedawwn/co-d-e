import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { LearnerLevel, LearnerProfile, LearningStyle, Lesson, SkillMastery } from '../types/lesson';
import type { ProgressFile } from '../engine/lessonSchema';
import type { Locale } from '../i18n/types';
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
  locale: Locale;
  /** Lessons imported or generated in AI Lab. */
  customLessons: Lesson[];
  /** Device-only settings. Never included in progress exports. */
  settings: { geminiKey: string; geminiModel: string };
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
  setLocale: (l: Locale) => void;
  addCustomLesson: (lesson: Lesson) => void;
  removeCustomLesson: (id: string) => void;
  setSettings: (patch: Partial<LearnerState['settings']>) => void;
  exportProgress: () => ProgressFile;
  importProgress: (data: ProgressFile) => void;
  resetProgress: () => void;
}

export const DEFAULT_GEMINI_MODEL = 'gemini-flash-latest';

const initialLocale: Locale =
  typeof navigator !== 'undefined' && /^vi\b/i.test(navigator.language ?? '') ? 'vi' : 'en';

export function applyDocumentLang(l: Locale) {
  if (typeof document !== 'undefined') document.documentElement.lang = l;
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
      locale: initialLocale,
      customLessons: [],
      settings: { geminiKey: '', geminiModel: DEFAULT_GEMINI_MODEL },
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
      setLocale: (l) => {
        applyDocumentLang(l);
        set({ locale: l });
      },
      addCustomLesson: (lesson) => set((s) => ({ customLessons: [lesson, ...s.customLessons.filter((l) => l.id !== lesson.id)] })),
      removeCustomLesson: (id) =>
        set((s) => ({
          customLessons: s.customLessons.filter((l) => l.id !== id),
          completedLessons: s.completedLessons.filter((x) => x !== id),
        })),
      setSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
      exportProgress: () => {
        const s = get();
        return {
          app: 'code',
          version: 1,
          exportedAt: new Date().toISOString(),
          profile: s.profile,
          mastery: s.mastery,
          completedLessons: s.completedLessons,
          customLessons: s.customLessons as ProgressFile['customLessons'],
        };
      },
      importProgress: (data) => {
        setMuted(!data.profile.soundEnabled);
        set({
          profile: data.profile,
          mastery: data.mastery,
          completedLessons: data.completedLessons,
          customLessons: data.customLessons as Lesson[],
          session: initialSession,
        });
      },
      resetProgress: () =>
        set((s) => ({
          profile: { ...defaultProfile, soundEnabled: s.profile.soundEnabled },
          mastery: {},
          completedLessons: [],
          session: initialSession,
          skipWarmups: false,
        })),
    }),
    {
      name: 'code-learner-v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        profile: s.profile,
        mastery: s.mastery,
        completedLessons: s.completedLessons,
        customLessons: s.customLessons,
        settings: s.settings,
        locale: s.locale,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          setMuted(!state.profile.soundEnabled);
          applyDocumentLang(state.locale);
        }
      },
    },
  ),
);
