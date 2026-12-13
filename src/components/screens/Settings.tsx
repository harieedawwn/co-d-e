import { AnimatePresence, motion } from 'motion/react';
import { useRef, useState, type ReactNode } from 'react';
import { ARCH_EDGES, ARCH_NODES, ARCH_NOTES } from '../../content/architecture';
import { DECO_ASSETS } from '../../i18n/copy';
import { useT } from '../../i18n/useT';
import type { Locale } from '../../i18n/types';
import { copyText, downloadText } from '../../engine/clipboard';
import { progressSchema } from '../../engine/lessonSchema';
import { playSound } from '../../engine/soundEngine';
import { DEFAULT_GEMINI_MODEL, useLearnerStore } from '../../store/useLearnerStore';
import FlowDiagram from '../cards/FlowDiagram';
import { GhostButton, PrimaryButton } from '../ui';

function Section({ title, desc, children }: { title: string; desc?: string; children: ReactNode }) {
  return (
    <section className="tactile-card p-4 sm:p-5">
      <h2 className="text-lg font-extrabold">{title}</h2>
      {desc && <p className="text-sm text-muted mt-0.5 text-pretty">{desc}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default function Settings({ onOpenLab }: { onOpenLab: () => void }) {
  const [advOpen, setAdvOpen] = useState(false);
  const soundOn = useLearnerStore((s) => s.profile.soundEnabled);
  const toggleSound = useLearnerStore((s) => s.toggleSound);
  const settings = useLearnerStore((s) => s.settings);
  const setSettings = useLearnerStore((s) => s.setSettings);
  const exportProgress = useLearnerStore((s) => s.exportProgress);
  const importProgress = useLearnerStore((s) => s.importProgress);
  const resetCalibration = useLearnerStore((s) => s.resetCalibration);
  const resetProgress = useLearnerStore((s) => s.resetProgress);

  const { locale, ui, app } = useT();
  const S = app.settings;
  const setLocale = useLearnerStore((s) => s.setLocale);
  const [key, setKey] = useState(settings.geminiKey);
  const [model, setModel] = useState(settings.geminiModel);
  const [reveal, setReveal] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [paste, setPaste] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const [inspect, setInspect] = useState(false);
  const [run, setRun] = useState(0);
  const [node, setNode] = useState<string | null>('shell');

  const say = (ok: boolean, text: string) => {
    playSound(ok ? 'correct' : 'incorrect');
    setMsg({ ok, text });
  };

  const loadProgress = (text: string) => {
    try {
      const r = progressSchema.safeParse(JSON.parse(text));
      if (!r.success) return say(false, S.notProgress(`${r.error.issues[0]?.path.join('.') || 'root'}: ${r.error.issues[0]?.message}`));
      importProgress(r.data);
      say(true, S.restored(r.data.completedLessons.length, Object.keys(r.data.mastery).length, r.data.customLessons.length));
      setPasteOpen(false);
      setPaste('');
    } catch {
      say(false, S.notJson);
    }
  };

  const exportJson = () => JSON.stringify(exportProgress(), null, 2);

  return (
    <div className="mx-auto max-w-2xl px-4 pt-6 pb-12 grid gap-4">
      <div className="flex items-center gap-4">
        <h1 className="flex-1 text-[28px] sm:text-[34px] font-extrabold tracking-tight leading-tight">{S.title}</h1>
        <img src={DECO_ASSETS.gearNetwork} alt="" width={960} height={720} className="w-24 sm:w-32 aspect-[4/3] object-contain shrink-0" />
      </div>

      <Section title={S.language} desc={S.languageDesc}>
        <div role="radiogroup" aria-label={S.language} className="grid grid-cols-2 gap-2">
          {([['en', 'English'], ['vi', 'Tiếng Việt']] as [Locale, string][]).map(([l, label]) => (
            <button
              key={l}
              role="radio"
              aria-checked={locale === l}
              onClick={() => {
                playSound('tap');
                setLocale(l);
              }}
              className={`tactile-card min-h-[52px] font-semibold ${locale === l ? '!border-cobalt bg-blue-50/60 text-cobalt' : ''}`}
            >
              {label}
            </button>
          ))}
        </div>
      </Section>

      <Section title={S.sound} desc={S.soundDesc}>
        <button
          role="switch"
          aria-checked={soundOn}
          onClick={() => {
            toggleSound();
            if (!soundOn) setTimeout(() => playSound('tap'), 0);
          }}
          className="flex items-center gap-3 min-h-[44px]"
        >
          <span className={`relative h-7 w-12 rounded-full transition-colors ${soundOn ? 'bg-cobalt' : 'bg-tactile'}`}>
            <motion.span className="absolute top-1 left-1 size-5 rounded-full bg-white shadow" animate={{ x: soundOn ? 20 : 0 }} transition={{ type: 'spring', stiffness: 500, damping: 30 }} />
          </span>
          <span className="font-semibold">{soundOn ? S.on : S.off}</span>
        </button>
      </Section>

      <Section title={S.progress} desc={S.progressDesc}>
        <div className="grid sm:grid-cols-3 gap-2">
          <PrimaryButton
            onClick={() => {
              const ok = downloadText(`code-progress-${new Date().toISOString().slice(0, 10)}.json`, exportJson());
              if (ok) say(true, S.exported);
              else void copyText(exportJson()).then((c) => say(c, c ? S.exportBlocked : S.exportFail));
            }}
          >
            {S.exportJson}
          </PrimaryButton>
          <GhostButton onClick={() => fileRef.current?.click()}>{S.importJson}</GhostButton>
          <GhostButton onClick={async () => say(await copyText(exportJson()), S.copied)}>{S.copyText}</GhostButton>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (f) loadProgress(await f.text());
          }}
        />
        <button onClick={() => setPasteOpen((o) => !o)} className="mt-3 text-sm font-semibold text-muted underline underline-offset-4 decoration-tactile min-h-[44px]">
          {pasteOpen ? S.pasteClose : S.pasteToggle}
        </button>
        <AnimatePresence initial={false}>
          {pasteOpen && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <textarea value={paste} onChange={(e) => setPaste(e.target.value)} className="mt-2 w-full h-32 rounded-xl border-[1.5px] border-subtle bg-white p-3 code-font text-[12px]" spellCheck={false} />
              <PrimaryButton className="mt-2 w-full" disabled={!paste.trim()} onClick={() => loadProgress(paste)}>
                {S.restore}
              </PrimaryButton>
            </motion.div>
          )}
        </AnimatePresence>
      </Section>

      <AnimatePresence>
        {msg && (
          <motion.p
            key={msg.text}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            role="status"
            className={`rounded-xl px-4 py-3 text-[15px] font-semibold ${msg.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-800'}`}
          >
            {msg.text}
          </motion.p>
        )}
      </AnimatePresence>

      <Section title={ui.nav.inspectCode} desc={S.inspectDesc}>
        {!inspect ? (
          <GhostButton
            className="w-full"
            onClick={() => {
              setInspect(true);
              setTimeout(() => setRun(1), 300);
            }}
          >
            {ui.nav.inspectCode}
          </GhostButton>
        ) : (
          <div className="grid gap-3">
            <FlowDiagram
              nodes={ARCH_NODES}
              edges={ARCH_EDGES}
              height={380}
              runToken={run}
              onNodeClick={(id) => {
                playSound('tap');
                setNode(id);
              }}
              selectedNodeId={node}
              ariaLabel={ui.nav.inspectCode}
            />
            {node && (
              <motion.div key={node} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl bg-paper border border-subtle p-3">
                <p className="code-font text-sm font-semibold">{ARCH_NODES.find((n) => n.id === node)?.label}</p>
                <p className="text-[15px] text-ink/80 mt-0.5">{ARCH_NOTES[locale][node]}</p>
              </motion.div>
            )}
            <GhostButton onClick={() => setRun((r) => r + 1)}>▶ {S.runAgain}</GhostButton>
          </div>
        )}
      </Section>

      <Section title={S.shortcuts} desc={S.shortcutsDesc}>
        <dl className="grid gap-2">
          {S.shortcutRows.map(([k, v]) => (
            <div key={k} className="flex items-center gap-3">
              <dt className="code-font text-[13px] font-semibold rounded-lg border border-tactile border-b-[3px] bg-white px-2 py-0.5 min-w-[64px] text-center">{k}</dt>
              <dd className="text-[15px]">{v}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <section className="tactile-card">
        <button
          onClick={() => setAdvOpen((o) => !o)}
          aria-expanded={advOpen}
          className="w-full min-h-[56px] px-4 sm:px-5 flex items-center gap-2 text-left"
        >
          <span className="flex-1">
            <span className="block text-lg font-extrabold">{S.advanced}</span>
            <span className="block text-sm text-muted">{S.advancedDesc}</span>
          </span>
          <motion.span animate={{ rotate: advOpen ? 180 : 0 }} className="text-muted" aria-hidden>
            ▾
          </motion.span>
        </button>
        <AnimatePresence initial={false}>
          {advOpen && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <div className="px-4 sm:px-5 pb-5 grid gap-5">
                <div>
                  <p className="text-[15px] text-ink/80 text-pretty">
                    {S.labIntro}
                  </p>
                  <PrimaryButton className="mt-3 w-full" onClick={onOpenLab}>
                    {S.openLab}
                  </PrimaryButton>
                </div>
                <div>
                  <p className="font-bold">{S.keyTitle}</p>
                  <p className="text-sm text-muted mt-0.5 mb-3">{S.keyDesc}</p>
        <div className="grid gap-3">
          <div className="flex gap-2">
            <input
              type={reveal ? 'text' : 'password'}
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder={S.keyPlaceholder}
              autoComplete="off"
              spellCheck={false}
              className="min-w-0 flex-1 min-h-[48px] rounded-xl border-[1.5px] border-subtle bg-white px-3 code-font text-[14px] focus:border-cobalt outline-none"
              aria-label="Gemini API key"
            />
            <GhostButton onClick={() => setReveal((r) => !r)} aria-label={reveal ? S.hide : S.show}>
              {reveal ? S.hide : S.show}
            </GhostButton>
          </div>
          <label className="grid gap-1.5">
            <span className="text-sm font-bold">{S.model}</span>
            <input
              value={model}
              onChange={(e) => setModel(e.target.value)}
              spellCheck={false}
              className="min-h-[48px] rounded-xl border-[1.5px] border-subtle bg-white px-3 code-font text-[14px] focus:border-cobalt outline-none"
            />
            <span className="text-xs text-muted">
              {S.modelHint(DEFAULT_GEMINI_MODEL)}
            </span>
          </label>
          <div className="flex gap-2">
            <PrimaryButton
              className="flex-1"
              onClick={() => {
                setSettings({ geminiKey: key.trim(), geminiModel: model.trim() || DEFAULT_GEMINI_MODEL });
                say(true, key.trim() ? S.keySaved : S.saved);
              }}
            >
              {S.save}
            </PrimaryButton>
            {settings.geminiKey && (
              <GhostButton
                onClick={() => {
                  setKey('');
                  setSettings({ geminiKey: '' });
                  say(true, S.keyRemoved);
                }}
              >
                {S.removeKey}
              </GhostButton>
            )}
          </div>
        </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      <Section title={S.startOver}>
        <div className="grid sm:grid-cols-2 gap-2">
          <GhostButton onClick={resetCalibration}>{S.retake}</GhostButton>
          <GhostButton
            className="!text-red-700"
            onClick={() => {
              if (confirm(S.resetConfirm)) {
                resetProgress();
              }
            }}
          >
            {S.reset}
          </GhostButton>
        </div>
      </Section>
    </div>
  );
}
