export type CardType = 'explore' | 'predict' | 'debug' | 'order' | 'flow' | 'memory';
export type DifficultyTier = 'warmup' | 'core' | 'challenge';
export type LearnerLevel = 'brand_new' | 'dabbled' | 'getting_there' | 'builder';
export type LearningStyle = 'puzzle_first' | 'big_picture' | 'break_it';

export interface LearnerProfile {
  calibrated: boolean;
  level: LearnerLevel;
  style: LearningStyle;
  soundEnabled: boolean;
}

export interface SkillMastery {
  skillId: string;
  correctFirstTry: number;
  totalAttempts: number;
  masteryScore: number; // (k + 1) / (n + 2)
  avgResponseMs: number;
}

export interface MicroCheck {
  prompt: string;
  highlightLine?: number;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface TraceStep {
  line: number; // 1-indexed
  vars: Record<string, string | number | boolean>;
  output?: string;
  note?: string;
}

export interface BaseCard {
  id: string;
  type: CardType;
  tag: 'Explore' | 'Predict' | 'Debug' | 'Build' | 'System' | 'Memory' | 'Challenge';
  difficulty: DifficultyTier;
  skillId: string;
  headline: string;
  body: string;
  illustration?: string;
  mentalModelNote?: string;
  microCheck?: MicroCheck;
  takeaway: string;
}

export interface ExploreOption {
  label: string;
  value: string | number;
  statusLabel: string;
  statusTone: 'emerald' | 'amber' | 'coral' | 'cobalt';
  visualPercent?: number;
  activeBranch?: number;
  note?: string;
}

export interface ExploreCard extends BaseCard {
  type: 'explore';
  codeTemplate: string; // Use {{VALUE}} placeholder
  variableName: string;
  controlKind: 'chips' | 'slider';
  options: ExploreOption[];
}

export interface PredictCard extends BaseCard {
  type: 'predict';
  code: string;
  choices: string[];
  correctIndex: number;
  traceSteps: TraceStep[];
  correctFeedback: string;
}

export interface DebugCard extends BaseCard {
  type: 'debug';
  codeLines: string[];
  bugLine: number; // 1-indexed
  fixOptions: string[];
  correctFixIndex: number;
  fixedOutput: string;
  buggyOutput: string;
  correctFeedback: string;
}

export interface OrderCard extends BaseCard {
  type: 'order';
  contextLines?: string[];
  scrambledLines: string[];
  correctOrder: string[];
  correctFeedback: string;
}

export interface FlowNode {
  id: string;
  label: string;
  sublabel?: string;
  kind: 'ui' | 'store' | 'logic' | 'storage' | 'sensor' | 'motor';
  x: number; // 0-100 percentage
  y: number; // 0-100 percentage
}

export interface FlowEdge {
  id: string;
  from: string;
  to: string;
  broken?: boolean;
  reversed?: boolean;
  label?: string;
}

export interface FlowCard extends BaseCard {
  type: 'flow';
  mode: 'observe' | 'predict_break' | 'fix_wire';
  nodes: FlowNode[];
  edges: FlowEdge[];
  question?: string;
  choices?: string[];
  correctIndex?: number;
  targetEdgeId?: string;
  correctFeedback: string;
}

export interface MemorySlot {
  address: string;
  value: string;
  label?: string;
  pointsTo?: string; // address
  highlight?: 'cobalt' | 'amber' | 'emerald' | 'none';
}

export interface MemoryCard extends BaseCard {
  type: 'memory';
  mode: 'compare_copy_ref' | 'trace_pointer';
  code: string;
  initialSlots: MemorySlot[];
  mutatedSlots: MemorySlot[];
  question?: string;
  choices?: string[];
  correctIndex?: number;
  correctFeedback: string;
}

export type LessonCard =
  | ExploreCard
  | PredictCard
  | DebugCard
  | OrderCard
  | FlowCard
  | MemoryCard;

export interface Lesson {
  id: string;
  trackId: string;
  title: string;
  subtitle: string;
  durationMin: number;
  illustration: string;
  cards: LessonCard[];
}

export interface Track {
  id: string;
  number: number;
  title: string;
  description: string;
  accent: 'cobalt' | 'emerald' | 'amber' | 'ink';
  illustration: string;
  lessons: Lesson[];
}
