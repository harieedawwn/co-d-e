import type { LessonCard } from '../../types/lesson';

export interface WidgetProps<C extends LessonCard> {
  card: C;
  /** Graded submission (predict/debug/order). The shell handles sound, mastery and banners. */
  onAttempt: (correct: boolean) => void;
  /** Ungraded cards call this once the learner has interacted enough to move on. */
  onReady: () => void;
  solved: boolean;
  /** Increments when the scaffold banner asks the widget for a nudge (cards without a microCheck). */
  assist: number;
}
