import type { LearningStyle, LessonCard, SkillMastery } from '../types/lesson';

/** A correct first answer faster than this counts toward the level-up streak. */
export const FAST_ANSWER_MS = 15_000;
/** Consecutive mistakes that trigger the scaffold banner. */
export const SCAFFOLD_AFTER_MISTAKES = 2;
/** Fast correct cards in a row that trigger the level-up banner. */
export const LEVEL_UP_AFTER_FAST = 3;

/** Laplace-smoothed mastery: m = (k + 1) / (n + 2). */
export function masteryScore(correctFirstTry: number, totalAttempts: number): number {
  return (correctFirstTry + 1) / (totalAttempts + 2);
}

export function emptyMastery(skillId: string): SkillMastery {
  return { skillId, correctFirstTry: 0, totalAttempts: 0, masteryScore: masteryScore(0, 0), avgResponseMs: 0 };
}

/** Fold one first-try result for a card into the skill's mastery record. */
export function updateMastery(
  prev: SkillMastery | undefined,
  skillId: string,
  correctFirstTry: boolean,
  responseMs: number,
): SkillMastery {
  const base = prev ?? emptyMastery(skillId);
  const n = base.totalAttempts + 1;
  const k = base.correctFirstTry + (correctFirstTry ? 1 : 0);
  return {
    skillId,
    correctFirstTry: k,
    totalAttempts: n,
    masteryScore: masteryScore(k, n),
    avgResponseMs: Math.round((base.avgResponseMs * base.totalAttempts + responseMs) / n),
  };
}

export interface AdaptiveSession {
  consecutiveMistakes: number;
  fastStreak: number;
}

export const initialSession: AdaptiveSession = { consecutiveMistakes: 0, fastStreak: 0 };

export interface AttemptInput {
  correct: boolean;
  /** true when this is the learner's first submission on the card */
  firstTry: boolean;
  responseMs: number;
}

export interface AttemptOutcome {
  session: AdaptiveSession;
  showScaffold: boolean;
  showLevelUp: boolean;
}

/** Pure reducer: one graded attempt in, new counters + banner signals out. */
export function recordAttempt(session: AdaptiveSession, a: AttemptInput): AttemptOutcome {
  if (!a.correct) {
    const mistakes = session.consecutiveMistakes + 1;
    const showScaffold = mistakes >= SCAFFOLD_AFTER_MISTAKES;
    return {
      session: { consecutiveMistakes: showScaffold ? 0 : mistakes, fastStreak: 0 },
      showScaffold,
      showLevelUp: false,
    };
  }
  const fast = a.firstTry && a.responseMs <= FAST_ANSWER_MS;
  const streak = fast ? session.fastStreak + 1 : 0;
  const showLevelUp = streak >= LEVEL_UP_AFTER_FAST;
  return {
    session: { consecutiveMistakes: 0, fastStreak: showLevelUp ? 0 : streak },
    showScaffold: false,
    showLevelUp,
  };
}

/** Big-picture learners see the "how it works" note open by default. */
export function shouldAutoOpenMentalModel(style: LearningStyle | undefined): boolean {
  return style === 'big_picture';
}

/**
 * Where to go after the current card.
 * With boost on, warmups are skipped; right after accepting a level-up we jump
 * straight to the next challenge card if the lesson has one.
 */
export function nextCardIndex(
  cards: LessonCard[],
  current: number,
  opts: { skipWarmups: boolean; jumpToChallenge?: boolean },
): number {
  if (opts.jumpToChallenge) {
    const ch = cards.findIndex((c, i) => i > current && c.difficulty === 'challenge');
    if (ch !== -1) return ch;
  }
  for (let i = current + 1; i < cards.length; i++) {
    if (!(opts.skipWarmups && cards[i].difficulty === 'warmup')) return i;
  }
  return cards.length; // lesson done
}

/** Cards with a right answer. Explore and observe-mode flow are free play. */
export function isGradable(card: LessonCard): boolean {
  switch (card.type) {
    case 'predict':
    case 'debug':
    case 'order':
      return true;
    case 'flow':
      return card.mode !== 'observe';
    case 'memory':
      return !!card.choices?.length;
    default:
      return false;
  }
}
