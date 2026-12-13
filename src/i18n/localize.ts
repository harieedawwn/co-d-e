import type { Lesson, LessonCard, Track } from '../types/lesson';
import { UI_COPY } from './copy';
import { LESSONS_VI, type CardViOverride } from './lessons.vi';
import type { Locale } from './types';

/** Overlay the Vietnamese texts on a card; ids, answers and code stay untouched. */
function localizeCard(card: LessonCard, o: CardViOverride | undefined): LessonCard {
  if (!o) return card;
  const c = { ...card } as LessonCard & Record<string, unknown>;
  if (o.headline) c.headline = o.headline;
  if (o.body) c.body = o.body;
  if (o.mentalModelNote) c.mentalModelNote = o.mentalModelNote;
  if (o.takeaway) c.takeaway = o.takeaway;
  if (o.correctFeedback && 'correctFeedback' in c) c.correctFeedback = o.correctFeedback;
  if (o.choices && 'choices' in c && Array.isArray(c.choices) && o.choices.length === c.choices.length) c.choices = o.choices;
  if (o.optionStatusLabels && c.type === 'explore') {
    c.options = c.options.map((opt, i) => ({ ...opt, statusLabel: o.optionStatusLabels![i] ?? opt.statusLabel }));
  }
  if (o.microCheck && c.microCheck && o.microCheck.options.length === c.microCheck.options.length) {
    c.microCheck = { ...c.microCheck, ...o.microCheck };
  }
  return c as LessonCard;
}

export function localizeLesson(lesson: Lesson, locale: Locale): Lesson {
  if (locale === 'en') return lesson;
  const o = LESSONS_VI[lesson.id];
  if (!o) return lesson; // AI Lab lessons are already in the language they were generated in
  return { ...lesson, title: o.title, subtitle: o.subtitle, cards: lesson.cards.map((c) => localizeCard(c, o.cards[c.id])) };
}

export function localizeTrack(track: Track, locale: Locale): Track {
  const tr = (UI_COPY[locale].tracks as Record<string, { title: string; description: string }>)[track.id];
  return {
    ...track,
    title: tr?.title ?? track.title,
    description: tr?.description ?? track.description,
    lessons: track.lessons.map((l) => localizeLesson(l, locale)),
  };
}
