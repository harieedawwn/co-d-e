import { AnimatePresence, motion } from 'motion/react';
import { useRef, useState, type ReactNode } from 'react';
import { ARCH_EDGES, ARCH_NODES, ARCH_NOTES } from '../../content/architecture';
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

const SHORTCUTS: [string, string][] = [
  ['1 – 4', 'Pick an answer, option or line'],
  ['Enter', 'Check · Run a fix · Continue'],
  ['Space', 'Step through · Run'],
  ['R', 'Reset'],
];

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
      if (!r.success) return say(false, `This file is not a Cođe progress file (${r.error.issues[0]?.path.join('.') || 'root'}: ${r.error.issues[0]?.message}).`);
      importProgress(r.data);
      say(true, `Progress restored: ${r.data.completedLessons.length} lessons, ${Object.keys(r.data.mastery).length} skills, ${r.data.customLessons.length} AI Lab lessons.`);
      setPasteOpen(false);
      setPaste('');
    } catch {
      say(false, 'That is not valid JSON.');
    }
  };

  const exportJson = () => JSON.stringify(exportProgress(), null, 2);

  return (
    <div className="mx-auto max-w-2xl px-4 pt-6 pb-12 grid gap-4">
      <h1 className="text-[28px] sm:text-[34px] font-extrabold tracking-tight leading-tight">Settings</h1>

      <Section title="Sound" desc="Four soft interface sounds. No music.">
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
          <span className="font-semibold">{soundOn ? 'On' : 'Off'}</span>
        </button>
      </Section>

      <Section title="Progress" desc="Move your mastery, finished lessons and AI Lab lessons to another device.">
        <div className="grid sm:grid-cols-3 gap-2">
          <PrimaryButton
            onClick={() => {
              const ok = downloadText(`code-progress-${new Date().toISOString().slice(0, 10)}.json`, exportJson());
              if (ok) say(true, 'Progress file downloaded.');
              else void copyText(exportJson()).then((c) => say(c, c ? 'Download blocked here, so the JSON was copied instead.' : 'Could not export in this browser.'));
            }}
          >
            Export .json
          </PrimaryButton>
          <GhostButton onClick={() => fileRef.current?.click()}>Import .json</GhostButton>
          <GhostButton onClick={async () => say(await copyText(exportJson()), 'Progress JSON copied.')}>Copy as text</GhostButton>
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
          {pasteOpen ? 'Close paste box' : 'Or paste progress JSON'}
        </button>
        <AnimatePresence initial={false}>
          {pasteOpen && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <textarea value={paste} onChange={(e) => setPaste(e.target.value)} className="mt-2 w-full h-32 rounded-xl border-[1.5px] border-subtle bg-white p-3 code-font text-[12px]" spellCheck={false} />
              <PrimaryButton className="mt-2 w-full" disabled={!paste.trim()} onClick={() => loadProgress(paste)}>
                Restore progress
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

      <Section title="Inspect Cođe" desc="The app's own files, drawn with the same flow widget the lessons use. Run it, then tap a file.">
        {!inspect ? (
          <GhostButton
            className="w-full"
            onClick={() => {
              setInspect(true);
              setTimeout(() => setRun(1), 300);
            }}
          >
            Inspect Cođe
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
              ariaLabel="Cođe architecture"
            />
            {node && (
              <motion.div key={node} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl bg-paper border border-subtle p-3">
                <p className="code-font text-sm font-semibold">{ARCH_NODES.find((n) => n.id === node)?.label}</p>
                <p className="text-[15px] text-ink/80 mt-0.5">{ARCH_NOTES[node]}</p>
              </motion.div>
            )}
            <GhostButton onClick={() => setRun((r) => r + 1)}>▶ Run again</GhostButton>
          </div>
        )}
      </Section>

      <Section title="Keyboard shortcuts" desc="Inside a lesson.">
        <dl className="grid gap-2">
          {SHORTCUTS.map(([k, v]) => (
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
            <span className="block text-lg font-extrabold">Advanced</span>
            <span className="block text-sm text-muted">AI Lab: make your own lessons with AI. Optional.</span>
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
                    Type a topic and AI Lab writes a full lesson in the same card format as the built-in ones. It works for free by copying a prompt into any AI chat; a Gemini key is only needed if you want it done in one tap.
                  </p>
                  <PrimaryButton className="mt-3 w-full" onClick={onOpenLab}>
                    Open AI Lab
                  </PrimaryButton>
                </div>
                <div>
                  <p className="font-bold">Gemini API key (optional)</p>
                  <p className="text-sm text-muted mt-0.5 mb-3">Free from Google AI Studio. Stored only in this browser and never included in exports.</p>
        <div className="grid gap-3">
          <div className="flex gap-2">
            <input
              type={reveal ? 'text' : 'password'}
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder="Paste your key"
              autoComplete="off"
              spellCheck={false}
              className="min-w-0 flex-1 min-h-[48px] rounded-xl border-[1.5px] border-subtle bg-white px-3 code-font text-[14px] focus:border-cobalt outline-none"
              aria-label="Gemini API key"
            />
            <GhostButton onClick={() => setReveal((r) => !r)} aria-label={reveal ? 'Hide key' : 'Show key'}>
              {reveal ? 'Hide' : 'Show'}
            </GhostButton>
          </div>
          <label className="grid gap-1.5">
            <span className="text-sm font-bold">Model</span>
            <input
              value={model}
              onChange={(e) => setModel(e.target.value)}
              spellCheck={false}
              className="min-h-[48px] rounded-xl border-[1.5px] border-subtle bg-white px-3 code-font text-[14px] focus:border-cobalt outline-none"
            />
            <span className="text-xs text-muted">
              Default <span className="code-font">{DEFAULT_GEMINI_MODEL}</span> follows Google's newest Flash model.
            </span>
          </label>
          <div className="flex gap-2">
            <PrimaryButton
              className="flex-1"
              onClick={() => {
                setSettings({ geminiKey: key.trim(), geminiModel: model.trim() || DEFAULT_GEMINI_MODEL });
                say(true, key.trim() ? 'Key saved on this device.' : 'Settings saved.');
              }}
            >
              Save
            </PrimaryButton>
            {settings.geminiKey && (
              <GhostButton
                onClick={() => {
                  setKey('');
                  setSettings({ geminiKey: '' });
                  say(true, 'Key removed from this device.');
                }}
              >
                Remove key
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

      <Section title="Start over">
        <div className="grid sm:grid-cols-2 gap-2">
          <GhostButton onClick={resetCalibration}>Retake calibration</GhostButton>
          <GhostButton
            className="!text-red-700"
            onClick={() => {
              if (confirm('Reset mastery and finished lessons? AI Lab lessons are kept.')) {
                resetProgress();
              }
            }}
          >
            Reset progress
          </GhostButton>
        </div>
      </Section>
    </div>
  );
}
