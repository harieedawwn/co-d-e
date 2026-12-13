import { motion, type HTMLMotionProps } from 'motion/react';
import { tapSpring } from '../engine/motionTokens';

type BtnProps = HTMLMotionProps<'button'>;

export function PrimaryButton({ className = '', ...p }: BtnProps) {
  return (
    <motion.button
      whileTap={p.disabled ? undefined : { y: 2 }}
      transition={tapSpring}
      className={`btn-primary min-h-[52px] px-6 font-bold text-[16px] ${className}`}
      {...p}
    />
  );
}

export function GhostButton({ className = '', ...p }: BtnProps) {
  return (
    <motion.button
      whileTap={p.disabled ? undefined : { y: 2 }}
      transition={tapSpring}
      className={`btn-ghost min-h-[52px] px-5 font-semibold text-[15px] ${className}`}
      {...p}
    />
  );
}

const TONES = {
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  amber: 'bg-amber-50 text-amber-700 border-amber-200',
  coral: 'bg-red-50 text-red-700 border-red-200',
  cobalt: 'bg-blue-50 text-blue-700 border-blue-200',
  ink: 'bg-gray-100 text-gray-800 border-gray-200',
} as const;
export type Tone = keyof typeof TONES;

export function Chip({ tone = 'ink', children, className = '' }: { tone?: Tone; children: React.ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold tracking-wide ${TONES[tone]} ${className}`}>
      {children}
    </span>
  );
}

export const TONE_BG: Record<Tone, string> = {
  emerald: 'bg-emerald',
  amber: 'bg-amber',
  coral: 'bg-coral',
  cobalt: 'bg-cobalt',
  ink: 'bg-ink',
};
