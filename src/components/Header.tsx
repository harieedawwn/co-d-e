import { motion } from 'motion/react';
import { useLearnerStore } from '../store/useLearnerStore';
import { playSound } from '../engine/soundEngine';
import { tapSpring } from '../engine/motionTokens';
import { COPY } from '../content/copy';

/** "Cođe" wordmark: the crossbar of đ is drawn in cobalt over a plain d. */
export function Logo({ size = 'text-[26px]' }: { size?: string }) {
  return (
    <span className={`${size} font-extrabold tracking-[-0.03em] text-ink leading-none select-none`} aria-label={COPY.brand.name} role="img">
      <span aria-hidden>Co</span>
      <span aria-hidden className="relative inline-block">
        d
        <span
          className="absolute rounded-full bg-[#2563EB]"
          style={{ height: '0.1em', width: '0.31em', top: '0.25em', right: '-0.056em' }}
        />
      </span>
      <span aria-hidden>e</span>
    </span>
  );
}

function SpeakerIcon({ on }: { on: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" fillOpacity="0.12" />
      {on ? (
        <>
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          <path d="M18.5 5.5a9 9 0 0 1 0 13" />
        </>
      ) : (
        <>
          <path d="m16 9 5 6" />
          <path d="m21 9-5 6" />
        </>
      )}
    </svg>
  );
}

export default function Header({ onHome, lessonTitle }: { onHome?: () => void; lessonTitle?: string }) {
  const soundOn = useLearnerStore((s) => s.profile.soundEnabled);
  const toggleSound = useLearnerStore((s) => s.toggleSound);

  return (
    <header className="sticky top-0 z-30 bg-paper/90 backdrop-blur-sm border-b border-subtle" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      <div className="mx-auto max-w-5xl h-14 px-4 flex items-center gap-3">
        {onHome ? (
          <button onClick={onHome} className="py-2 -my-2 rounded-lg" aria-label="Cođe home — track map">
            <Logo />
          </button>
        ) : (
          <Logo />
        )}
        {lessonTitle && (
          <span className="min-w-0 truncate text-sm font-semibold text-muted border-l border-subtle pl-3">{lessonTitle}</span>
        )}
        <motion.button
          whileTap={{ scale: 0.9 }}
          transition={tapSpring}
          onClick={() => {
            toggleSound();
            if (!soundOn) setTimeout(() => playSound('tap'), 0);
          }}
          className={`ml-auto size-11 grid place-items-center rounded-xl border ${soundOn ? 'text-ink border-subtle bg-card' : 'text-muted border-dashed border-tactile'}`}
          aria-label={soundOn ? 'Mute sounds' : 'Turn sounds on'}
          aria-pressed={!soundOn}
          title={soundOn ? 'Mute sounds' : 'Turn sounds on'}
        >
          <SpeakerIcon on={soundOn} />
        </motion.button>
      </div>
    </header>
  );
}
