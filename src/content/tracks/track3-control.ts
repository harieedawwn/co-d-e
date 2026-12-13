import { Track } from '../../types/lesson';
import { ASSETS } from '../copy';

export const track3Control: Track = {
  id: 'track-3-control',
  number: 3,
  title: 'Control & Automation',
  description:
    'Design smart logic using sensors, feedback loops, and state machines that react to the world.',
  accent: 'amber',
  illustration: ASSETS.track3Control,
  lessons: [
    {
      id: 't3-l1-feedback',
      trackId: 'track-3-control',
      title: 'Feedback Loops: Keep the Drone Level',
      subtitle: 'How machines measure error and correct themselves automatically.',
      durationMin: 5,
      illustration: ASSETS.track3Control,
      cards: [
        {
          id: 't3-l1-c1',
          type: 'explore',
          tag: 'Explore',
          difficulty: 'warmup',
          skillId: 'ctrl-feedback',
          headline: 'Correction depends on the size of the error.',
          body: 'A drone wants to hover at target = 10m. Tap different current altitudes to see how the controller computes error = target - current and adjusts motor thrust.',
          illustration: ASSETS.track3Control,
          codeTemplate: 'target = 10\ncurrent = {{VALUE}}\nerror = target - current',
          variableName: 'current',
          controlKind: 'chips',
          options: [
            { label: '6m (Too low)', value: 6, statusLabel: 'error = +4 -> Boost motors', statusTone: 'amber', visualPercent: 85 },
            { label: '10m (Level)', value: 10, statusLabel: 'error = 0 -> Steady hover', statusTone: 'emerald', visualPercent: 50 },
            { label: '13m (Too high)', value: 13, statusLabel: 'error = -3 -> Ease thrust', statusTone: 'cobalt', visualPercent: 25 },
          ],
          takeaway: 'Negative feedback always pushes the system opposite to the error.',
        },
        {
          id: 't3-l1-c2',
          type: 'flow',
          tag: 'Debug',
          difficulty: 'core',
          skillId: 'ctrl-feedback',
          headline: 'Stop the runaway drone.',
          body: 'Someone flipped the controller sign from negative to positive feedback. Now when the drone drifts too high, it boosts thrust even harder! Pick the fix.',
          mode: 'predict_break',
          nodes: [
            { id: 'sensor', label: 'Altitude Sensor', kind: 'sensor', x: 18, y: 50 },
            { id: 'ctrl', label: 'Controller (+gain)', kind: 'logic', x: 50, y: 50 },
            { id: 'motor', label: 'Rotors', kind: 'motor', x: 82, y: 50 },
          ],
          edges: [
            { id: 'e1', from: 'sensor', to: 'ctrl' },
            { id: 'e2', from: 'ctrl', to: 'motor', reversed: true },
          ],
          choices: [
            'Invert the sign so high altitude reduces thrust (negative feedback).',
            'Double the gain so it reacts even faster.',
            'Disconnect the altitude sensor.',
          ],
          correctIndex: 0,
          correctFeedback: 'Nailed it. Negative feedback pulls the system back to target; positive feedback amplifies runaway errors.',
          takeaway: 'Stability requires pushing against the error, never with it.',
        },
      ],
    },
    {
      id: 't3-l2-state-machines',
      trackId: 'track-3-control',
      title: 'State Machines',
      subtitle: 'Why clean states beat messy if-else spaghetti in robotics.',
      durationMin: 4,
      illustration: ASSETS.lessonStateMachine,
      cards: [
        {
          id: 't3-l2-c1',
          type: 'order',
          tag: 'Challenge',
          difficulty: 'challenge',
          skillId: 'ctrl-fsm',
          headline: 'Sequence a delivery bot reacting to an obstacle.',
          body: 'Order the three clean state transitions when a moving robot detects a wall ahead.',
          illustration: ASSETS.lessonStateMachine,
          scrambledLines: [
            'AVOIDING -> resume path -> NAVIGATING',
            'IDLE -> order received -> NAVIGATING',
            'NAVIGATING -> obstacle < 1m -> AVOIDING',
          ],
          correctOrder: [
            'IDLE -> order received -> NAVIGATING',
            'NAVIGATING -> obstacle < 1m -> AVOIDING',
            'AVOIDING -> resume path -> NAVIGATING',
          ],
          correctFeedback: 'Clean transitions. Because a robot can only be in one state at a time, impossible combinations vanish.',
          takeaway: 'State machines make complex robot behavior explicit and bug-resistant.',
        },
      ],
    },
  ],
};
