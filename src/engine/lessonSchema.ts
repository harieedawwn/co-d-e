import { z } from 'zod';
import { ASSETS } from '../content/copy';
import type { Lesson } from '../types/lesson';

/* One Zod schema for the whole app: AI Lab import, Gemini output and progress import all go through it. */

const s = (max: number) => z.string().trim().min(1).max(max);
const ASSET_VALUES = Object.values(ASSETS) as string[];

const microCheck = z.object({
  prompt: s(400),
  highlightLine: z.number().int().positive().optional(),
  options: z.array(s(200)).min(2).max(4),
  correctIndex: z.number().int().min(0),
  explanation: s(400),
});

const base = {
  id: s(80),
  tag: z.enum(['Explore', 'Predict', 'Debug', 'Build', 'System', 'Memory', 'Challenge']),
  difficulty: z.enum(['warmup', 'core', 'challenge']),
  skillId: s(60),
  headline: s(140),
  body: s(700),
  illustration: z.string().optional(),
  mentalModelNote: z.string().max(500).optional(),
  microCheck: microCheck.optional(),
  takeaway: s(300),
};

const tone = z.enum(['emerald', 'amber', 'coral', 'cobalt']);
const scalar = z.union([z.string().max(80), z.number(), z.boolean()]);

const explore = z.object({
  ...base,
  type: z.literal('explore'),
  codeTemplate: s(600).refine((v) => v.includes('{{VALUE}}'), 'codeTemplate must contain {{VALUE}}'),
  variableName: s(40),
  controlKind: z.enum(['chips', 'slider']),
  options: z
    .array(
      z.object({
        label: s(40),
        value: z.union([z.string().max(60), z.number()]),
        statusLabel: s(80),
        statusTone: tone,
        visualPercent: z.number().min(0).max(100).optional(),
        activeBranch: z.number().int().positive().optional(),
        note: z.string().max(200).optional(),
      }),
    )
    .min(2)
    .max(5),
});

const predict = z.object({
  ...base,
  type: z.literal('predict'),
  code: s(800),
  choices: z.array(s(80)).min(2).max(4),
  correctIndex: z.number().int().min(0),
  traceSteps: z
    .array(
      z.object({
        line: z.number().int().positive(),
        vars: z.record(z.string(), scalar),
        output: z.string().max(120).optional(),
        note: z.string().max(200).optional(),
      }),
    )
    .min(1)
    .max(20),
  correctFeedback: s(300),
});

const debug = z.object({
  ...base,
  type: z.literal('debug'),
  codeLines: z.array(z.string().max(120)).min(2).max(14),
  bugLine: z.number().int().positive(),
  fixOptions: z.array(s(140)).min(2).max(4),
  correctFixIndex: z.number().int().min(0),
  fixedOutput: z.string().max(120),
  buggyOutput: z.string().max(120),
  correctFeedback: s(300),
});

const order = z.object({
  ...base,
  type: z.literal('order'),
  contextLines: z.array(z.string().max(120)).max(8).optional(),
  scrambledLines: z.array(s(120)).min(2).max(7),
  correctOrder: z.array(s(120)).min(2).max(7),
  correctFeedback: s(300),
});

const flow = z.object({
  ...base,
  type: z.literal('flow'),
  mode: z.enum(['observe', 'predict_break', 'fix_wire']),
  nodes: z
    .array(
      z.object({
        id: s(30),
        label: s(40),
        sublabel: z.string().max(40).optional(),
        kind: z.enum(['ui', 'store', 'logic', 'storage', 'sensor', 'motor']),
        x: z.number().min(0).max(100),
        y: z.number().min(0).max(100),
      }),
    )
    .min(2)
    .max(8),
  edges: z
    .array(
      z.object({
        id: s(30),
        from: s(30),
        to: s(30),
        broken: z.boolean().optional(),
        reversed: z.boolean().optional(),
        label: z.string().max(30).optional(),
      }),
    )
    .min(1)
    .max(12),
  question: z.string().max(300).optional(),
  choices: z.array(s(200)).min(2).max(4).optional(),
  correctIndex: z.number().int().min(0).optional(),
  targetEdgeId: z.string().optional(),
  correctFeedback: s(300),
});

const ADDR = z.enum(['0x01', '0x02', '0x03', '0x04', '0x05', '0x06']);
const slot = z.object({
  address: ADDR,
  value: z.string().max(24),
  label: z.string().max(14).optional(),
  pointsTo: ADDR.optional(),
  highlight: z.enum(['cobalt', 'amber', 'emerald', 'none']).optional(),
});

const memory = z.object({
  ...base,
  type: z.literal('memory'),
  mode: z.enum(['compare_copy_ref', 'trace_pointer']),
  code: s(600),
  initialSlots: z.array(slot).min(1).max(6),
  mutatedSlots: z.array(slot).min(1).max(6),
  question: z.string().max(300).optional(),
  choices: z.array(s(80)).min(2).max(4).optional(),
  correctIndex: z.number().int().min(0).optional(),
  correctFeedback: s(300),
});

export const cardSchema = z
  .discriminatedUnion('type', [explore, predict, debug, order, flow, memory])
  .superRefine((c, ctx) => {
    const bad = (path: (string | number)[], message: string) => ctx.addIssue({ code: 'custom', path, message });
    if ('choices' in c && c.choices && 'correctIndex' in c) {
      if (c.correctIndex === undefined || c.correctIndex >= c.choices.length) bad(['correctIndex'], 'must point at one of the choices');
    }
    if (c.microCheck && c.microCheck.correctIndex >= c.microCheck.options.length) bad(['microCheck', 'correctIndex'], 'must point at one of the options');
    switch (c.type) {
      case 'predict': {
        const n = c.code.split('\n').length;
        c.traceSteps.forEach((t, i) => t.line > n && bad(['traceSteps', i, 'line'], `line ${t.line} is past the end of the code (${n} lines)`));
        break;
      }
      case 'debug':
        if (c.bugLine > c.codeLines.length) bad(['bugLine'], 'is past the last code line');
        if (c.correctFixIndex >= c.fixOptions.length) bad(['correctFixIndex'], 'must point at one of the fixOptions');
        break;
      case 'order': {
        const a = [...c.scrambledLines].sort().join('\n');
        const b = [...c.correctOrder].sort().join('\n');
        if (a !== b) bad(['correctOrder'], 'must contain exactly the same lines as scrambledLines');
        break;
      }
      case 'flow': {
        const ids = new Set(c.nodes.map((n) => n.id));
        c.edges.forEach((e, i) => {
          if (!ids.has(e.from)) bad(['edges', i, 'from'], `unknown node "${e.from}"`);
          if (!ids.has(e.to)) bad(['edges', i, 'to'], `unknown node "${e.to}"`);
        });
        if (c.mode === 'predict_break' && (!c.choices || c.correctIndex === undefined)) bad(['choices'], 'predict_break needs choices and correctIndex');
        if (c.mode === 'fix_wire' && !c.edges.some((e) => e.id === c.targetEdgeId)) bad(['targetEdgeId'], 'fix_wire needs targetEdgeId matching an edge id');
        break;
      }
      case 'explore':
        c.options.forEach((o, i) => {
          if (o.activeBranch && o.activeBranch > (c.codeTemplate.match(/^\s*(if|elif|else)\b/gm)?.length ?? 0))
            bad(['options', i, 'activeBranch'], 'there are not that many if/elif/else lines');
        });
        break;
    }
  });

export const lessonSchema = z.object({
  id: z.string().max(80).optional(),
  trackId: z.string().optional(),
  title: s(80),
  subtitle: s(160),
  durationMin: z.number().int().min(1).max(30).default(4),
  illustration: z.string().optional(),
  cards: z.array(cardSchema).min(1).max(12),
});

export const AI_TRACK_ID = 'ai-lab';

export type ValidationResult = { ok: true; lesson: Lesson } | { ok: false; errors: string[] };

/** Pull JSON out of a chat reply: strips ``` fences and text around the outer braces. */
export function extractJson(raw: string): unknown {
  let t = raw.trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '');
  const a = t.indexOf('{');
  const b = t.lastIndexOf('}');
  if (a !== -1 && b > a) t = t.slice(a, b + 1);
  return JSON.parse(t);
}

const pickAsset = (v: string | undefined, fallback: string) => (v && ASSET_VALUES.includes(v) ? v : fallback);

/** Validate an unknown value as a lesson and normalise it for the AI Lab track. */
export function validateLesson(input: unknown): ValidationResult {
  const obj = (input && typeof input === 'object' && 'lesson' in (input as object) ? (input as { lesson: unknown }).lesson : input) as unknown;
  const r = lessonSchema.safeParse(obj);
  if (!r.success) {
    return {
      ok: false,
      errors: r.error.issues.slice(0, 20).map((i) => `${i.path.length ? i.path.join('.') : '(root)'}: ${i.message}`),
    };
  }
  const l = r.data;
  const stamp = Date.now().toString(36);
  const lessonId = `ai-${stamp}`;
  const cards = l.cards.map((c, i) => ({
    ...c,
    id: `${lessonId}-c${i + 1}`,
    skillId: c.skillId.toLowerCase().replace(/[^a-z0-9-]+/g, '-').slice(0, 40),
    illustration: c.illustration ? pickAsset(c.illustration, ASSETS.uiAiLab) : undefined,
  }));
  const lesson: Lesson = {
    id: lessonId,
    trackId: AI_TRACK_ID,
    title: l.title,
    subtitle: l.subtitle,
    durationMin: l.durationMin,
    illustration: pickAsset(l.illustration, ASSETS.uiAiLab),
    cards: cards as Lesson['cards'],
  };
  return { ok: true, lesson };
}

/** Lessons stored earlier (already normalised) – revalidate shape without re-stamping ids. */
export const storedLessonSchema = lessonSchema.extend({ id: s(80), trackId: z.string(), illustration: z.string() });

export const progressSchema = z.object({
  app: z.literal('code'),
  version: z.literal(1),
  exportedAt: z.string().optional(),
  profile: z.object({
    calibrated: z.boolean(),
    level: z.enum(['brand_new', 'dabbled', 'getting_there', 'builder']),
    style: z.enum(['puzzle_first', 'big_picture', 'break_it']),
    soundEnabled: z.boolean(),
  }),
  mastery: z.record(
    z.string(),
    z.object({
      skillId: z.string(),
      correctFirstTry: z.number().int().min(0),
      totalAttempts: z.number().int().min(0),
      masteryScore: z.number().min(0).max(1),
      avgResponseMs: z.number().min(0),
    }),
  ),
  completedLessons: z.array(z.string()),
  customLessons: z.array(storedLessonSchema).default([]),
});
export type ProgressFile = z.infer<typeof progressSchema>;
