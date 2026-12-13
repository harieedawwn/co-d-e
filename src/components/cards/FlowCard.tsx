import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import type { FlowCard as FlowCardData } from '../../types/lesson';
import { COPY } from '../../content/copy';
import { playSound } from '../../engine/soundEngine';
import { GhostButton, PrimaryButton } from '../ui';
import type { WidgetProps } from '../widgets/types';
import ChoiceList from './ChoiceList';
import FlowDiagram from './FlowDiagram';

export default function FlowCard({ card, onAttempt, onReady, solved, assist }: WidgetProps<FlowCardData>) {
  const [run, setRun] = useState(0);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<null | { stoppedAt?: string }>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [wrong, setWrong] = useState<number[]>([]);
  const [edgeSel, setEdgeSel] = useState<string | null>(null);

  const graded = card.mode !== 'observe';
  const faulty = card.edges.find((e) => e.broken || e.reversed);

  const play = () => {
    if (running) return;
    playSound('tap');
    setResult(null);
    setRunning(true);
    setRun((r) => r + 1);
  };

  // scaffold nudge: replay the run and point at the faulty wire
  useEffect(() => {
    if (assist > 0) {
      if (faulty) setEdgeSel(faulty.id);
      setResult(null);
      setRunning(true);
      setRun((r) => r + 1);
    }
  }, [assist, faulty]);

  // after a correct answer, replay with the wire repaired
  useEffect(() => {
    if (solved && graded) {
      setEdgeSel(null);
      setRunning(true);
      setRun((r) => r + 1);
    }
  }, [solved, graded]);

  const check = () => {
    if (card.mode === 'fix_wire') {
      if (!edgeSel) return;
      const ok = edgeSel === card.targetEdgeId;
      if (!ok) setEdgeSel(null);
      onAttempt(ok);
      return;
    }
    if (picked === null) return;
    const ok = picked === card.correctIndex;
    if (!ok) {
      setWrong((w) => [...w, picked]);
      setPicked(null);
    }
    onAttempt(ok);
  };

  const stopped = result?.stoppedAt ? card.edges.find((e) => e.id === result.stoppedAt) : undefined;
  const nodeLabel = (id: string) => card.nodes.find((n) => n.id === id)?.label ?? id;

  return (
    <div className="grid gap-4">
      <FlowDiagram
        nodes={card.nodes}
        edges={card.edges}
        runToken={run}
        repaired={solved && graded}
        selectedEdgeId={edgeSel}
        onEdgeClick={
          card.mode === 'fix_wire' && !solved
            ? (id) => {
                playSound('tap');
                setEdgeSel(id);
              }
            : undefined
        }
        onRunEnd={(r) => {
          setRunning(false);
          setResult(r);
          if (!graded) onReady();
        }}
      />

      <div className="min-h-[24px]" aria-live="polite">
        <AnimatePresence mode="wait">
          {result && (
            <motion.p
              key={run}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`text-[15px] font-semibold ${stopped ? 'text-red-700' : 'text-emerald-700'}`}
            >
              {stopped
                ? `The packet never reached ${nodeLabel(stopped.to)}: the wire from ${nodeLabel(stopped.from)} is cut.`
                : card.edges.some((e) => e.reversed) && !solved
                  ? 'The signal arrives, but it pushes the wrong way along the red wire.'
                  : `Delivered: ${[card.edges[0] ? nodeLabel(card.edges[0].from) : '', ...card.edges.map((e) => nodeLabel(e.to))].join(' → ')}`}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {card.question && <p className="font-bold text-[16px]">{card.question}</p>}
      {card.mode === 'fix_wire' && !solved && <p className="text-sm font-semibold text-muted">Tap the wire that needs fixing, then Check.</p>}

      {card.mode === 'predict_break' && card.choices && (
        <ChoiceList choices={card.choices} picked={picked} wrong={wrong} correctIndex={card.correctIndex} solved={solved} onPick={setPicked} />
      )}

      <div className="flex gap-2">
        <GhostButton className="flex-1" onClick={play} disabled={running} data-key="space">
          ▶ {COPY.buttons.run}
        </GhostButton>
        {graded && !solved && (
          <PrimaryButton className="flex-1" disabled={card.mode === 'fix_wire' ? !edgeSel : picked === null} onClick={check} data-key="enter">
            {COPY.buttons.check}
          </PrimaryButton>
        )}
      </div>
    </div>
  );
}
