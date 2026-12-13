import { Fragment, useEffect } from 'react';
import type { FlowCard, MemoryCard } from '../../types/lesson';
import CodeBlock from '../CodeBlock';
import type { WidgetProps } from './types';

/** Placeholder for flow / memory cards until their interactive widgets ship (round 2). */
export default function PendingWidget({ card, onReady }: WidgetProps<FlowCard | MemoryCard>) {
  useEffect(() => {
    onReady();
  }, [onReady]);

  return (
    <div className="grid gap-4">
      {card.type === 'flow' ? (
        <div className="tactile-card p-4 code-scroll">
          <div className="flex items-center gap-2 min-w-max">
            {[...card.nodes]
              .sort((a, b) => a.x - b.x)
              .map((n, i) => (
                <Fragment key={n.id}>
                  {i > 0 && <span className="text-tactile font-bold" aria-hidden>→</span>}
                  <span className="rounded-xl border border-subtle bg-paper px-3 py-2">
                    <span className="block code-font text-[13px] font-semibold">{n.label}</span>
                    {n.sublabel && <span className="block text-[11px] text-muted">{n.sublabel}</span>}
                  </span>
                </Fragment>
              ))}
          </div>
        </div>
      ) : (
        <CodeBlock code={card.code} />
      )}

      <div className="rounded-2xl border-2 border-dashed border-tactile bg-white/60 p-4 flex items-start gap-3">
        <span className="mt-0.5 size-8 shrink-0 rounded-full bg-amber/15 text-amber-700 grid place-items-center font-bold" aria-hidden>
          ⋯
        </span>
        <div>
          <p className="font-bold">
            Interactive {card.type === 'flow' ? 'system diagram' : 'memory view'} is on its way.
          </p>
          <p className="text-sm text-muted mt-0.5">
            You can read the idea here and continue. The hands-on version arrives in the next update.
          </p>
        </div>
      </div>
    </div>
  );
}
