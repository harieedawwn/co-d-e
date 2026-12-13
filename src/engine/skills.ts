import type { Lesson, SkillMastery, Track } from '../types/lesson';

export const prettySkill = (id: string) =>
  id
    .replace(/^(py|sys|ctrl|mem|hw)-/, '')
    .split('-')
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(' ');

export type SkillStatus = 'new' | 'review' | 'growing' | 'solid';

export const STATUS_LABEL: Record<SkillStatus, string> = {
  new: 'Not started',
  review: 'Needs review',
  growing: 'Getting there',
  solid: 'Solid',
};

/** m = (k+1)/(n+2): two clean first tries reach 0.75 ("Solid"). */
export function skillStatus(m?: SkillMastery): SkillStatus {
  if (!m || m.totalAttempts === 0) return 'new';
  if (m.masteryScore >= 0.75) return 'solid';
  if (m.masteryScore >= 0.5) return 'growing';
  return 'review';
}

export interface SkillGroup {
  id: string;
  title: string;
  skills: { skillId: string; lessonId: string }[];
}

/** Skills grouped by track, each pointing at the first lesson that practises it. */
export function skillCatalog(tracks: Track[], custom: Lesson[]): SkillGroup[] {
  const groups: SkillGroup[] = tracks.map((t) => ({ id: t.id, title: `Track ${t.number} · ${t.title}`, skills: [] }));
  const seen = new Set<string>();
  const add = (g: SkillGroup, lessons: Lesson[]) => {
    for (const l of lessons)
      for (const c of l.cards)
        if (!seen.has(c.skillId)) {
          seen.add(c.skillId);
          g.skills.push({ skillId: c.skillId, lessonId: l.id });
        }
  };
  tracks.forEach((t, i) => add(groups[i], t.lessons));
  if (custom.length) {
    const g: SkillGroup = { id: 'ai-lab', title: 'AI Lab lessons', skills: [] };
    add(g, custom);
    if (g.skills.length) groups.push(g);
  }
  return groups;
}
