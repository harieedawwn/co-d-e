import { LayoutGroup, motion } from 'motion/react';
import { useId, type ReactNode } from 'react';
import { layoutSpring } from '../engine/motionTokens';

const KEYWORDS = new Set([
  'if', 'elif', 'else', 'for', 'in', 'while', 'def', 'return', 'print', 'and', 'or', 'not', 'True', 'False', 'None',
  'const', 'let', 'function', 'import', 'from', 'export', 'null', 'true', 'false', 'new', 'class',
]);
const TOKEN = /(\/\/.*$|#.*$|"[^"]*"|'[^']*'|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;

/** Tiny highlighter: strings, numbers, keywords, comments. Enough for lesson snippets. */
export function highlight(line: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of line.matchAll(TOKEN)) {
    const t = m[0];
    const i = m.index ?? 0;
    if (i > last) out.push(line.slice(last, i));
    let cls = '';
    if (t.startsWith('#') || t.startsWith('//')) cls = 'text-slate-500 italic';
    else if (t.startsWith('"') || t.startsWith("'")) cls = 'text-amber-300';
    else if (/^\d/.test(t)) cls = 'text-sky-300';
    else if (KEYWORDS.has(t)) cls = 'text-violet-300 font-semibold';
    out.push(cls ? <span key={i} className={cls}>{t}</span> : t);
    last = i + t.length;
  }
  if (last < line.length) out.push(line.slice(last));
  return out;
}

export type LineState = 'none' | 'selected' | 'bug' | 'fixed' | 'dim';

interface Props {
  code?: string;
  lines?: string[];
  /** 1-indexed line under the sliding highlight bar */
  activeLine?: number | null;
  lineState?: (line: number) => LineState;
  onLineClick?: (line: number) => void;
  className?: string;
  label?: string;
}

const STATE_CLS: Record<LineState, string> = {
  none: '',
  selected: 'bg-blue-500/20 ring-1 ring-inset ring-blue-400/70',
  bug: 'bg-red-500/20 ring-1 ring-inset ring-red-400/70',
  fixed: 'bg-emerald-500/20 ring-1 ring-inset ring-emerald-400/70',
  dim: 'opacity-45',
};

export default function CodeBlock({ code, lines, activeLine, lineState, onLineClick, className = '', label }: Props) {
  const id = useId();
  const rows = lines ?? (code ?? '').split('\n');
  const clickable = !!onLineClick;

  return (
    <div className={`rounded-2xl bg-code text-slate-100 border border-slate-800 shadow-[0_3px_0_#020617] overflow-hidden ${className}`}>
      {label && <div className="px-4 pt-3 text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">{label}</div>}
      <div className="code-scroll py-3">
        <LayoutGroup id={id}>
          <ol className="code-font text-[14px] sm:text-[15px] leading-[1.7] min-w-max">
            {rows.map((text, idx) => {
              const n = idx + 1;
              const state = lineState?.(n) ?? 'none';
              const Inner = (
                <>
                  {activeLine === n && (
                    <motion.span
                      layoutId="active-line"
                      transition={layoutSpring}
                      className="absolute inset-0 bg-blue-500/25 border-l-[3px] border-blue-400"
                      aria-hidden
                    />
                  )}
                  <span className="relative w-7 shrink-0 text-right pr-3 text-slate-500 select-none tabular-nums">{n}</span>
                  <span className="relative whitespace-pre pr-4">{highlight(text) }</span>
                </>
              );
              return (
                <li key={idx} className={`relative flex px-2 ${STATE_CLS[state]} transition-colors`}>
                  {clickable ? (
                    <button
                      type="button"
                      onClick={() => onLineClick!(n)}
                      data-key-choice={n}
                      className="flex w-full text-left min-h-[40px] items-center hover:bg-white/5 rounded-none"
                      aria-label={`Line ${n}: ${text}`}
                    >
                      {Inner}
                    </button>
                  ) : (
                    Inner
                  )}
                </li>
              );
            })}
          </ol>
        </LayoutGroup>
      </div>
    </div>
  );
}
