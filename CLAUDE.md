# Cođe — interactive coding & systems-thinking lessons (English UI)

Stack: Vite + React 19 + TypeScript + Tailwind v4 (`@tailwindcss/vite`) + `motion/react` + Zustand (persist → localStorage `code-learner-v1`). Fonts via @fontsource (Plus Jakarta Sans, JetBrains Mono).

Commands: `npm run dev` · `npm run build` (tsc -b + vite build, must stay clean) · `npm run preview`.

## Code map
- `src/content/` — **pre-written data, do not rewrite**: `copy.ts` (COPY, ASSETS), `tracks/*.ts` (ALL_TRACKS).
- `src/types/lesson.ts` — schema (pre-written). `src/styles/texture.css`, `src/engine/motionTokens.ts` — pre-written tokens.
- `src/engine/adaptiveEngine.ts` — pure: mastery `(k+1)/(n+2)`, `recordAttempt` (consecutiveMistakes → scaffold, fastStreak → levelUp), `nextCardIndex`, `isGradable`.
- `src/engine/soundEngine.ts` — 4 Web Audio UI sounds (tap/correct/incorrect/complete), `setMuted`.
- `src/store/useLearnerStore.ts` — profile, mastery, completedLessons (persisted); session counters, skipWarmups (not persisted).
- `src/components/screens/` — Onboarding, TrackMap, LessonShell (adaptive banners, microCheck, mental-model note), LessonComplete.
- `src/components/widgets/` — one file per card type, all take `WidgetProps` (`types.ts`). Registry = `Widget` switch in LessonShell.
- `src/components/CodeBlock.tsx` — code view with sliding `layoutId` line highlight + tiny highlighter.

## Rules
- Images: only `public/assets/*.webp` via `ASSETS`; never redraw them as SVG.
- Sounds: UI sounds only, no music; respect `profile.soundEnabled`.
- No Pyodide/runtime: execution is simulated from `traceSteps` / data.
- `flow` and `memory` cards currently render `PendingWidget` (round 2: replace with real widgets, add a case to the switch).
- Mobile first: 360px wide, tap targets ≥ 44px, animate transform/opacity only.
- `verbatimModuleSyntax` is off on purpose: the data files use `import { Track }` for types.
