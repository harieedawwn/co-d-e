# Cođe — interactive coding & systems-thinking lessons (bilingual EN / VI)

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
- `src/i18n/` — **bilingual layer, always used for UI text**: `copy.ts` (UI_COPY en/vi from the pack, DECO_ASSETS), `app.ts` (APP_COPY: every other app string, en + vi), `lessons.vi.ts` (LESSONS_VI overlay), `localize.ts` (overlay on lessons/tracks), `useT()` (locale + ui + app), `useTracks()` (localized tracks/lessons), `skillName()`.
- `src/content/architecture.ts` — nodes/edges/notes for Inspect Cođe; update when files move.
- `src/components/CodeBlock.tsx` — code view with sliding `layoutId` line highlight + tiny highlighter.

## Rules
- **Bilingual by default**: no hard-coded UI text in components. Add EN + VI to `src/i18n/app.ts` (or UI_COPY) and read via `useT()`. New built-in lessons need a `LESSONS_VI` entry. Code, identifiers and JSON keys stay English.
- Locale lives in the store (`locale`, persisted); switching re-renders instantly, no reload.
- Every view change scrolls to top instantly (App `viewKey` effect; LessonShell on card change).
- Illustrations blend into paper via the global `img[src*="assets/"]` rule in `index.css` (multiply); don't add white boxes behind them.
- Images: only `public/assets/*.webp` via `ASSETS`; never redraw them as SVG.
- Sounds: UI sounds only, no music; respect `profile.soundEnabled`.
- No Pyodide/runtime: execution is simulated from `traceSteps` / data.
- New card behaviour: add keyboard hooks (`data-key-choice` on options, `data-key="enter|space|r|continue"` on actions).
- AI-generated lessons only use images from `ASSETS`; anything else is replaced during validation.
- Mobile first: 360px wide, tap targets ≥ 44px, animate transform/opacity only.
- `verbatimModuleSyntax` is off on purpose: the data files use `import { Track }` for types.
