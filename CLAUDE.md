# Cođe — interactive coding & systems-thinking lessons (English UI)

Stack: Vite + React 19 + TypeScript + Tailwind v4 (`@tailwindcss/vite`) + `motion/react` + Zustand (persist → localStorage `code-learner-v1`) + Zod 4. Fonts via @fontsource (Plus Jakarta Sans, JetBrains Mono).

Commands: `npm run dev` · `npm run build` (tsc -b + vite build, must stay clean) · `npm run preview`.

## Code map
- `src/content/` — **pre-written data, do not rewrite**: `copy.ts` (COPY, ASSETS), `tracks/*.ts` (ALL_TRACKS).
- `src/types/lesson.ts` — schema (pre-written). `src/styles/texture.css`, `src/engine/motionTokens.ts` — pre-written tokens.
- `src/engine/adaptiveEngine.ts` — pure: mastery `(k+1)/(n+2)`, `recordAttempt` (consecutiveMistakes → scaffold, fastStreak → levelUp), `nextCardIndex`, `isGradable`.
- `src/engine/soundEngine.ts` — 4 Web Audio UI sounds (tap/correct/incorrect/complete), `setMuted`.
- `src/engine/lessonSchema.ts` — single Zod schema (lesson, 6 card types + cross-field checks, progress file). Used by AI Lab import, Gemini output and progress import.
- `src/engine/promptBuilder.ts` — AI Lab generator prompt (embeds `types/lesson.ts?raw` + example cards). `geminiClient.ts` — direct REST call with the learner's key. `skills.ts` — mastery status + skill catalog. `clipboard.ts` — copy/download with in-app-browser fallback.
- `src/store/useLearnerStore.ts` — profile, mastery, completedLessons, customLessons, settings (geminiKey/model, never exported) persisted; session counters, skipWarmups not persisted.
- `src/components/screens/` — Onboarding, TrackMap, LessonShell (adaptive banners, microCheck, keyboard shortcuts via `data-key` / `data-key-choice` attributes), LessonComplete, MasteryMap, AiLab, Settings (export/import, Inspect Cođe). AiLab + Settings are lazy-loaded.
- `src/components/widgets/` — explore/predict/debug/order; `src/components/cards/` — FlowCard, MemoryCard, reusable `FlowDiagram` (SVG wires + offset-path packets), ChoiceList. All take `WidgetProps`. Registry = `Widget` switch in LessonShell.
- `src/content/architecture.ts` — nodes/edges/notes for Inspect Cođe; update when files move.
- `src/components/CodeBlock.tsx` — code view with sliding `layoutId` line highlight + tiny highlighter.

## Rules
- Images: only `public/assets/*.webp` via `ASSETS`; never redraw them as SVG.
- Sounds: UI sounds only, no music; respect `profile.soundEnabled`.
- No Pyodide/runtime: execution is simulated from `traceSteps` / data.
- New card behaviour: add keyboard hooks (`data-key-choice` on options, `data-key="enter|space|r|continue"` on actions).
- AI-generated lessons only use images from `ASSETS`; anything else is replaced during validation.
- Mobile first: 360px wide, tap targets ≥ 44px, animate transform/opacity only.
- `verbatimModuleSyntax` is off on purpose: the data files use `import { Track }` for types.
