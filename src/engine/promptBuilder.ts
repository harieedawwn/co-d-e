import schemaSource from '../types/lesson.ts?raw';
import { ASSETS } from '../content/copy';
import { ALL_TRACKS } from '../content/tracks';
import type { Locale } from '../i18n/types';

export type LabDifficulty = 'beginner' | 'intermediate' | 'advanced';

const DIFF_HINT: Record<LabDifficulty, string> = {
  beginner: 'The learner is brand new. Use tiny snippets (2-4 lines), everyday analogies, mostly warmup and core cards.',
  intermediate: 'The learner knows variables, loops and functions. Mix core and challenge cards; snippets up to 6 lines.',
  advanced: 'The learner builds small projects. Prefer core and challenge cards, real edge cases, snippets up to 8 lines.',
};

/** Only the type definitions the model needs (drops LearnerProfile / SkillMastery). */
function lessonTypes(): string {
  return schemaSource
    .replace(/export interface LearnerProfile[\s\S]*?\n}\n/, '')
    .replace(/export interface SkillMastery[\s\S]*?\n}\n/, '')
    .replace(/^export type (LearnerLevel|LearningStyle).*\n/gm, '')
    .trim();
}

function examples(): string {
  const all = ALL_TRACKS.flatMap((t) => t.lessons.flatMap((l) => l.cards));
  const pick = ['t1-l1-c2', 't2-l1-c2', 't4-l1-c2'];
  return pick
    .map((id) => all.find((c) => c.id === id))
    .filter(Boolean)
    .map((c) => JSON.stringify(c, null, 1))
    .join(',\n');
}

export function buildGeneratorPrompt(topic: string, difficulty: LabDifficulty, cardCount = 5, locale: Locale = 'en'): string {
  const assets = Object.values(ASSETS).join(', ');
  const language =
    locale === 'vi'
      ? `LANGUAGE: Write every learner-facing text (title, subtitle, headline, body, mentalModelNote, takeaway, correctFeedback, question, choices, statusLabel, note, microCheck prompt/options/explanation, flow node sublabels) in natural, friendly Vietnamese with full diacritics. Keep standard programming terms that Vietnamese developers use in English (variable, loop, state, debug...). Keep code, identifiers, JSON keys, enum values (type, tag, difficulty, mode, kind, statusTone, highlight) and skillId in English exactly as specified.`
      : 'LANGUAGE: Write all learner-facing text in clear, plain English.';
  return `You are writing one interactive lesson for "Cođe", a learn-to-code app in English with hands-on cards.

TOPIC: ${topic.trim() || 'Python variables'}
LEVEL: ${difficulty}. ${DIFF_HINT[difficulty]}
${language}

Return ONLY one JSON object (no markdown fences, no commentary) shaped like the TypeScript type \`Lesson\` below, with ${cardCount} cards.
Omit "id" and "trackId" at lesson level; the app fills them. Every card still needs a short unique "id".

RULES
- Use several of the six card types: explore, predict, debug, order, flow, memory. Pick what fits the topic; flow is for systems/data-flow/control loops, memory for references, pointers and RAM.
- Order cards from warmup to challenge. Every card needs headline, body, takeaway, and (except explore) correctFeedback.
- Code is short Python unless the topic needs another language. No code that needs a real runtime: predict.traceSteps must simulate execution step by step with the variable values after each line (lines are 1-indexed).
- explore.codeTemplate must contain {{VALUE}}; activeBranch counts if/elif/else lines from 1.
- debug.bugLine is 1-indexed into codeLines; correctFixIndex/correctIndex are 0-indexed.
- order.correctOrder must contain exactly the same strings as scrambledLines.
- flow nodes use x/y percentages (0-100); edges reference node ids. predict_break needs choices + correctIndex; fix_wire needs targetEdgeId.
- memory uses exactly the addresses 0x01..0x06; pointsTo is an address; values are short strings.
- Add a microCheck (smaller sub-question) to the harder graded cards.
- Write wrong choices that reflect real beginner mistakes. Keep text friendly, clear, no hype.
- "illustration" is optional; if used it must be one of: ${assets}

TYPES
\`\`\`ts
${lessonTypes()}
\`\`\`

EXAMPLE CARDS (style and level of detail to match)
[
${examples()}
]`;
}
