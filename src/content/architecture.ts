import type { FlowEdge, FlowNode } from '../types/lesson';

/** "Inspect Cođe": the app's own file architecture, drawn with the flow widget. */
export const ARCH_NODES: FlowNode[] = [
  { id: 'main', label: 'main.tsx', sublabel: 'boot', kind: 'ui', x: 50, y: 9 },
  { id: 'app', label: 'App.tsx', sublabel: 'screens', kind: 'ui', x: 30, y: 31 },
  { id: 'header', label: 'Header.tsx', sublabel: 'logo · mute', kind: 'ui', x: 72, y: 31 },
  { id: 'map', label: 'TrackMap', kind: 'ui', x: 12, y: 56 },
  { id: 'shell', label: 'LessonShell', sublabel: 'cards', kind: 'logic', x: 37, y: 56 },
  { id: 'lab', label: 'AiLab', sublabel: 'Zod check', kind: 'logic', x: 63, y: 56 },
  { id: 'sound', label: 'soundEngine', kind: 'motor', x: 88, y: 56 },
  { id: 'tracks', label: 'tracks/*.ts', sublabel: 'lessons', kind: 'storage', x: 12, y: 84 },
  { id: 'engine', label: 'adaptive Engine', kind: 'logic', x: 37, y: 84 },
  { id: 'store', label: 'useLearner Store', kind: 'store', x: 63, y: 84 },
  { id: 'disk', label: 'localStorage', kind: 'storage', x: 88, y: 84 },
];

export const ARCH_EDGES: FlowEdge[] = [
  { id: 'a1', from: 'main', to: 'app' },
  { id: 'a2', from: 'main', to: 'header' },
  { id: 'a3', from: 'app', to: 'map' },
  { id: 'a4', from: 'app', to: 'shell' },
  { id: 'a5', from: 'app', to: 'lab' },
  { id: 'a6', from: 'header', to: 'sound' },
  { id: 'a7', from: 'tracks', to: 'map' },
  { id: 'a8', from: 'shell', to: 'engine' },
  { id: 'a9', from: 'engine', to: 'store' },
  { id: 'a10', from: 'lab', to: 'store' },
  { id: 'a11', from: 'store', to: 'disk' },
];

export const ARCH_NOTES: Record<string, string> = {
  main: 'Entry point. Loads fonts and styles, then mounts App inside MotionConfig (respects reduced motion).',
  app: 'Decides which screen is showing: calibration, a tab (Learn, Mastery, AI Lab, Settings), a lesson or the completion screen.',
  header: 'Cođe wordmark, tab navigation and the mute button.',
  map: 'Track Map: four tracks with cover art, lessons and progress.',
  shell: 'Runs one lesson: picks the next card, shows feedback, adaptive banners and keyboard shortcuts. Each card type is its own widget file.',
  lab: 'AI Lab: builds the generator prompt, validates pasted or Gemini JSON with Zod, saves lessons locally.',
  sound: 'Four tiny UI sounds synthesised with the Web Audio API. No audio files, no music.',
  tracks: 'Pre-written lesson data for Tracks 1-4. Read-only.',
  engine: 'Pure functions: mastery m = (k+1)/(n+2), mistake and fast-answer counters, which card comes next.',
  store: 'Zustand store: profile, mastery, completed and custom lessons, settings.',
  disk: 'Browser storage on this device. Export/Import in Settings moves it between devices.',
};
