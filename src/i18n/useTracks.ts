import { useMemo } from 'react';
import { ALL_TRACKS } from '../content/tracks';
import { useLearnerStore } from '../store/useLearnerStore';
import { localizeLesson, localizeTrack } from './localize';

/** Tracks + every playable lesson (built-in and AI Lab) in the current locale. */
export function useTracks() {
  const locale = useLearnerStore((s) => s.locale);
  const custom = useLearnerStore((s) => s.customLessons);
  return useMemo(() => {
    const tracks = ALL_TRACKS.map((t) => localizeTrack(t, locale));
    const builtIn = tracks.flatMap((t) => t.lessons);
    const customL = custom.map((l) => localizeLesson(l, locale));
    return { tracks, builtIn, custom: customL, all: [...builtIn, ...customL] };
  }, [locale, custom]);
}
