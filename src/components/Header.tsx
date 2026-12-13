import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { useLearnerStore } from '../store/useLearnerStore';
import { playSound } from '../engine/soundEngine';
import { tapSpring } from '../engine/motionTokens';
import { COPY } from '../content/copy';
import { useT } from '../i18n/useT';

/** "Cođe" wordmark: the crossbar of đ is drawn in cobalt over a plain d. */
export function Logo({ size = 'text-[26px]' }: { size?: string }) {
  return (
    <span className={`${size} font-extrabold tracking-[-0.03em] text-ink leading-none select-none whitespace-nowrap`} aria-label={COPY.brand.name} role="img">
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

export type Tab = 'learn' | 'mastery' | 'lab' | 'settings';

const TABS: { id: Tab; icon: ReactNode }[] = [
  { id: 'learn', icon: <path d="M4 5.5 12 3l8 2.5v13L12 21l-8-2.5zM12 3v18" /> },
  { id: 'mastery', icon: <path d="M4 20V10M10 20V4M16 20v-7M21 20H3" /> },
  { id: 'lab', icon: <path d="M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3M7.5 14h9" /> },
  {
    id: 'settings',
    icon: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
      </>
    ),
  },
];

export default function Header({
  onHome,
  lessonTitle,
  tab,
  onTab,
}: {
  onHome?: () => void;
  lessonTitle?: string;
  tab?: Tab;
  onTab?: (t: Tab) => void;
}) {
  const soundOn = useLearnerStore((s) => s.profile.soundEnabled);
  const toggleSound = useLearnerStore((s) => s.toggleSound);
  const setLocale = useLearnerStore((s) => s.setLocale);
  const { locale, ui, app } = useT();
  const tabLabel = (id: Tab) => (id === 'learn' ? ui.nav.tracks : id === 'mastery' ? ui.nav.mastery : id === 'lab' ? ui.nav.aiLab : ui.nav.settings);

  return (
    <header className="sticky top-0 z-30 bg-paper/90 backdrop-blur-sm border-b border-subtle" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      <div className="mx-auto max-w-5xl h-14 px-3 sm:px-4 flex items-center gap-1 sm:gap-3">
        {onHome ? (
          <button onClick={onHome} className="shrink-0 py-2 -my-2 rounded-lg" aria-label={app.a11y.home}>
            <Logo />
          </button>
        ) : (
          <Logo />
        )}
        {lessonTitle && (
          <span className="min-w-0 flex-1 truncate text-sm font-semibold text-muted border-l border-subtle pl-3 ml-1">{lessonTitle}</span>
        )}
        {tab && onTab && !lessonTitle && (
          <nav className="ml-auto flex items-center gap-0.5 sm:gap-1" aria-label={app.a11y.main}>
            {TABS.filter((t) => t.id !== 'lab').map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  playSound('tap');
                  onTab(t.id);
                }}
                aria-current={tab === t.id ? 'page' : undefined}
                aria-label={tabLabel(t.id)}
                className={`relative h-11 min-w-11 px-2 sm:px-3 rounded-xl flex items-center justify-center gap-1.5 text-[14px] font-semibold ${tab === t.id ? 'text-ink' : 'text-muted hover:text-ink'}`}
              >
                {tab === t.id && <motion.span layoutId="tab-pill" transition={tapSpring} className="absolute inset-0 rounded-xl bg-white border border-subtle border-b-[3px] border-b-tactile" />}
                <svg className="relative" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  {t.icon}
                </svg>
                <span className="relative hidden md:inline">{tabLabel(t.id)}</span>
              </button>
            ))}
          </nav>
        )}
        <button
          onClick={() => {
            playSound('tap');
            setLocale(locale === 'en' ? 'vi' : 'en');
          }}
          className={`${tab && onTab && !lessonTitle ? '' : lessonTitle ? '' : 'ml-auto'} h-11 shrink-0 rounded-xl border border-subtle bg-card px-1 flex items-center code-font text-[12px] font-semibold`}
          aria-label={locale === 'en' ? 'Chuyển sang tiếng Việt' : 'Switch to English'}
          title={locale === 'en' ? 'Tiếng Việt' : 'English'}
        >
          {(['en', 'vi'] as const).map((l) => (
            <span key={l} className={`relative px-1.5 py-1 rounded-lg ${locale === l ? 'text-white' : 'text-muted'}`}>
              {locale === l && <motion.span layoutId="lang-pill" transition={tapSpring} className="absolute inset-0 rounded-lg bg-ink" />}
              <span className="relative">{l.toUpperCase()}</span>
            </span>
          ))}
        </button>
        <motion.button
          whileTap={{ scale: 0.9 }}
          transition={tapSpring}
          onClick={() => {
            toggleSound();
            if (!soundOn) setTimeout(() => playSound('tap'), 0);
          }}
          className={`size-11 shrink-0 grid place-items-center rounded-xl border ${soundOn ? 'text-ink border-subtle bg-card' : 'text-muted border-dashed border-tactile'}`}
          aria-label={soundOn ? app.a11y.mute : app.a11y.unmute}
          aria-pressed={!soundOn}
          title={soundOn ? app.a11y.mute : app.a11y.unmute}
        >
          <SpeakerIcon on={soundOn} />
        </motion.button>
      </div>
    </header>
  );
}
