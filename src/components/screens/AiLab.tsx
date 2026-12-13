import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useRef, useState } from 'react';
import { ASSETS } from '../../content/copy';
import { DECO_ASSETS } from '../../i18n/copy';
import { useT } from '../../i18n/useT';
import { copyText } from '../../engine/clipboard';
import { generateWithGemini } from '../../engine/geminiClient';
import { extractJson, validateLesson } from '../../engine/lessonSchema';
import { buildGeneratorPrompt, type LabDifficulty } from '../../engine/promptBuilder';
import { tapSpring } from '../../engine/motionTokens';
import { playSound } from '../../engine/soundEngine';
import { useLearnerStore } from '../../store/useLearnerStore';
import type { Lesson } from '../../types/lesson';
import { Chip, GhostButton, PrimaryButton } from '../ui';

type Mode = 'bridge' | 'gemini';
type Status = { kind: 'idle' } | { kind: 'busy' } | { kind: 'ok'; lesson: Lesson } | { kind: 'error'; errors: string[] };


function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: { id: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="grid rounded-xl bg-subtle/70 p-1" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
      {options.map((o) => (
        <button
          key={o.id}
          role="radio"
          aria-checked={value === o.id}
          onClick={() => {
            playSound('tap');
            onChange(o.id);
          }}
          className="relative min-h-[44px] rounded-lg px-2 text-[14px] font-semibold"
        >
          {value === o.id && <motion.span layoutId={`seg-${label}`} transition={tapSpring} className="absolute inset-0 rounded-lg bg-white shadow-[0_1px_0_#D1D5DB]" />}
          <span className="relative">{o.label}</span>
        </button>
      ))}
    </div>
  );
}

export default function AiLab({ onOpenLesson, onOpenSettings }: { onOpenLesson: (id: string) => void; onOpenSettings: () => void }) {
  const custom = useLearnerStore((s) => s.customLessons);
  const completed = useLearnerStore((s) => s.completedLessons);
  const add = useLearnerStore((s) => s.addCustomLesson);
  const remove = useLearnerStore((s) => s.removeCustomLesson);
  const settings = useLearnerStore((s) => s.settings);

  const { locale, ui, app } = useT();
  const aiTitle = ui.nav.aiLab;
  const L = app.lab;
  const DIFFS: { id: LabDifficulty; label: string }[] = (['beginner', 'intermediate', 'advanced'] as const).map((id) => ({ id, label: L.diffs[id] }));
  const [mode, setMode] = useState<Mode>('bridge');
  const [topic, setTopic] = useState('');
  const [diff, setDiff] = useState<LabDifficulty>('beginner');
  const [count, setCount] = useState(5);
  const [pasted, setPasted] = useState('');
  const [copied, setCopied] = useState<'' | 'prompt' | 'errors'>('');
  const [showPrompt, setShowPrompt] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const abortRef = useRef<AbortController | null>(null);

  const prompt = useMemo(() => buildGeneratorPrompt(topic, diff, count, locale), [topic, diff, count, locale]);

  const flash = (k: 'prompt' | 'errors') => {
    setCopied(k);
    setTimeout(() => setCopied(''), 1600);
  };

  const accept = (raw: string) => {
    let data: unknown;
    try {
      data = extractJson(raw);
    } catch (e) {
      playSound('incorrect');
      setStatus({ kind: 'error', errors: [L.notJson((e as Error).message)] });
      return;
    }
    const r = validateLesson(data);
    if (!r.ok) {
      playSound('incorrect');
      setStatus({ kind: 'error', errors: r.errors });
      return;
    }
    add(r.lesson);
    playSound('correct');
    setStatus({ kind: 'ok', lesson: r.lesson });
  };

  const runGemini = async () => {
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    setStatus({ kind: 'busy' });
    try {
      const text = await generateWithGemini(prompt, settings.geminiKey, settings.geminiModel, ac.signal);
      accept(text);
    } catch (e) {
      if ((e as Error).name === 'AbortError') return setStatus({ kind: 'idle' });
      playSound('incorrect');
      setStatus({ kind: 'error', errors: [(e as Error).message] });
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 pt-3 pb-12">
      <button onClick={onOpenSettings} className="-ml-2 mb-2 min-h-[44px] px-2 rounded-lg text-sm font-semibold text-muted hover:text-ink">
        {L.back}
      </button>
      <div className="flex items-center gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-[28px] sm:text-[34px] font-extrabold tracking-tight leading-tight">{aiTitle}</h1>
          <p className="mt-1 text-muted text-pretty">{L.intro}</p>
        </div>
        <img src={ASSETS.uiAiLab} alt="" width={960} height={720} className="w-28 sm:w-44 aspect-[4/3] object-contain shrink-0" />
      </div>

      <section className="mt-6 tactile-card p-4 sm:p-5 grid grid-cols-[minmax(0,1fr)] gap-4">
        <Segmented
          label="mode"
          value={mode}
          onChange={(m) => {
            setMode(m);
            setStatus({ kind: 'idle' });
          }}
          options={[
            { id: 'bridge', label: L.bridge },
            { id: 'gemini', label: L.gemini },
          ]}
        />

        <label className="grid gap-1.5">
          <span className="text-sm font-bold">{L.topic}</span>
          <input
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            maxLength={120}
            placeholder={L.topicPh}
            className="min-h-[48px] rounded-xl border-[1.5px] border-subtle bg-white px-3 text-[16px] focus:border-cobalt outline-none"
          />
        </label>
        <div className="grid sm:grid-cols-[1fr_auto] gap-3 items-end">
          <div className="grid gap-1.5">
            <span className="text-sm font-bold">{L.difficulty}</span>
            <Segmented label="diff" value={diff} onChange={setDiff} options={DIFFS} />
          </div>
          <label className="grid gap-1.5">
            <span className="text-sm font-bold">{L.cards(count)}</span>
            <input type="range" min={3} max={8} value={count} onChange={(e) => setCount(Number(e.target.value))} className="h-11 accent-[#2563EB] sm:w-40" />
          </label>
        </div>

        {mode === 'bridge' ? (
          <>
            <div className="grid gap-2">
              <div className="flex items-center gap-2">
                <Chip tone="cobalt">1</Chip>
                <span className="font-bold">{L.step1}</span>
              </div>
              <div className="flex gap-2">
                <PrimaryButton
                  className="flex-1"
                  onClick={async () => {
                    if (await copyText(prompt)) {
                      playSound('tap');
                      flash('prompt');
                    } else setShowPrompt(true);
                  }}
                >
                  {copied === 'prompt' ? L.copied : L.copyPrompt}
                </PrimaryButton>
                <GhostButton onClick={() => setShowPrompt((v) => !v)} aria-expanded={showPrompt}>
                  {showPrompt ? L.hide : L.preview}
                </GhostButton>
              </div>
              <AnimatePresence initial={false}>
                {showPrompt && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                    <textarea readOnly value={prompt} className="w-full h-56 rounded-xl bg-code text-slate-200 code-font text-[12px] p-3" onFocus={(e) => e.currentTarget.select()} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="grid gap-2">
              <div className="flex items-center gap-2">
                <Chip tone="cobalt">2</Chip>
                <span className="font-bold">{L.step2}</span>
              </div>
              <textarea
                value={pasted}
                onChange={(e) => setPasted(e.target.value)}
                placeholder='{ "title": "…", "subtitle": "…", "cards": [ … ] }'
                spellCheck={false}
                className="w-full h-40 rounded-xl border-[1.5px] border-subtle bg-white p-3 code-font text-[13px] focus:border-cobalt outline-none"
              />
              <PrimaryButton disabled={!pasted.trim()} onClick={() => accept(pasted)}>
                {L.checkSave}
              </PrimaryButton>
            </div>
          </>
        ) : settings.geminiKey ? (
          <div className="grid gap-2">
            <p className="text-sm text-muted">
              {L.usesKey} <span className="code-font text-ink">{settings.geminiModel}</span>. {L.direct}
            </p>
            {status.kind === 'busy' ? (
              <GhostButton onClick={() => abortRef.current?.abort()}>
                <span className="inline-flex items-center gap-2">
                  <motion.span className="size-4 rounded-full border-2 border-cobalt border-t-transparent" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }} />
                  {L.generating}
                </span>
              </GhostButton>
            ) : (
              <PrimaryButton disabled={!topic.trim()} onClick={runGemini}>
                {L.generate}
              </PrimaryButton>
            )}
          </div>
        ) : (
          <div className="rounded-xl border-2 border-dashed border-tactile p-4">
            <p className="font-bold">{L.needKey}</p>
            <p className="text-sm text-muted mt-0.5">{L.needKeyDesc}</p>
            <GhostButton className="mt-3" onClick={onOpenSettings}>
              {L.addKey}
            </GhostButton>
          </div>
        )}

        <div aria-live="polite">
          <AnimatePresence mode="wait">
            {status.kind === 'error' && (
              <motion.div key="err" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-xl border-[1.5px] border-coral/40 bg-red-50/70 p-4">
                <p className="font-bold text-red-800">{L.failed}</p>
                <ul className="mt-2 grid gap-1 code-font text-[12.5px] text-red-900/90 max-h-48 overflow-auto [overflow-wrap:anywhere]">
                  {status.errors.map((e, i) => (
                    <li key={i}>• {e}</li>
                  ))}
                </ul>
                <p className="mt-2 text-sm text-ink/80">{L.failedHelp}</p>
                <GhostButton
                  className="mt-3"
                  onClick={async () => {
                    if (await copyText(`${L.errorReport}\n${status.errors.join('\n')}`)) flash('errors');
                  }}
                >
                  {copied === 'errors' ? L.copied : L.copyErrors}
                </GhostButton>
              </motion.div>
            )}
            {status.kind === 'ok' && (
              <motion.div key="ok" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-xl border-[1.5px] border-emerald/60 bg-emerald-50 p-4">
                <p className="font-bold text-emerald-800">{L.saved(status.lesson.title)}</p>
                <p className="text-sm text-ink/80 mt-0.5">
                  {L.cardsCount(status.lesson.cards.length)} · {[...new Set(status.lesson.cards.map((c) => c.type))].join(', ')}
                </p>
                <PrimaryButton className="mt-3 w-full sm:w-auto" onClick={() => onOpenLesson(status.lesson.id)}>
                  {L.start}
                </PrimaryButton>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-extrabold">{L.mine}</h2>
        {custom.length === 0 ? (
          <div className="mt-3 flex items-center gap-3 rounded-2xl border-2 border-dashed border-tactile p-4">
            <img src={DECO_ASSETS.rubberDuck} alt="" width={960} height={720} loading="lazy" className="w-20 aspect-[4/3] object-contain shrink-0" />
            <p className="text-sm text-muted">{L.empty}</p>
          </div>
        ) : (
          <ul className="mt-3 grid gap-2">
            {custom.map((l) => (
              <li key={l.id} className="tactile-card flex items-center gap-3 p-3">
                <button onClick={() => onOpenLesson(l.id)} className="min-w-0 flex-1 text-left min-h-[44px]">
                  <span className="block font-bold truncate">
                    {completed.includes(l.id) && <span className="text-emerald-600">✓ </span>}
                    {l.title}
                  </span>
                  <span className="block text-[13px] text-muted truncate">
                    {L.cardsCount(l.cards.length)} · {l.subtitle}
                  </span>
                </button>
                <button
                  onClick={() => {
                    if (confirm(L.del(l.title))) remove(l.id);
                  }}
                  className="size-11 grid place-items-center rounded-xl text-muted hover:text-coral hover:bg-red-50"
                  aria-label={L.delLabel(l.title)}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
