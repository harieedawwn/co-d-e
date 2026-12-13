# Cođe Bilingual (EN / VI) & Decorative Assets Pack

Drop these files directly into the existing `co-d-e` repo:

- `public/assets/deco-*.webp` — 8 new decorative editorial illustrations (folder tree, terminal, CPU chip, robot arm, Kurzgesagt rubber duck, books & succulent, interlocking gears, compass roadmap).
- `src/i18n/types.ts` — `Locale = 'en' | 'vi'`, `LocalizedText`, and `t(val, locale)` helper (backwards-compatible with plain English strings for custom AI Lab lessons).
- `src/i18n/copy.ts` — Complete `UI_COPY` for both `en` and `vi` (including fixed `SSOT` capitalization) + `DECO_ASSETS` manifest.
- `src/i18n/lessons.vi.ts` — Vietnamese localization overlay (`LESSONS_VI`) keyed by lessonId/cardId for all 8 existing lessons.
