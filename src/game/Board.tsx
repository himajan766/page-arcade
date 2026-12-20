// An 8×8 board. Optionally interactive: find every square a piece can reach, tap one, or pick the right square.
import { useState } from 'react';
import { FILES, GLYPH, moves, type Position } from './chess';

export type Task = { type: 'find'; from: string } | { type: 'tapOne'; from: string } | { type: 'pick'; prompt: string; answer: string[] };

interface Props {
  position: Position;
  highlight?: string[];
  task?: Task;
  onComplete?: () => void;
}

export function Board({ position, highlight = [], task, onComplete }: Props) {
  const targets = task ? (task.type === 'pick' ? task.answer : moves(position, task.from)) : [];
  const [hits, setHits] = useState<string[]>([]);
  const [miss, setMiss] = useState<string | null>(null);
  const [done, setDone] = useState(!task);

  const finish = () => { setDone(true); onComplete?.(); };
  const tap = (s: string) => {
    if (done || !task) return;
    if (targets.includes(s)) {
      const next = [...new Set([...hits, s])];
      setHits(next);
      if (task.type !== 'find' || next.length === targets.length) finish();
    } else {
      setMiss(s);
      window.setTimeout(() => setMiss((m) => (m === s ? null : m)), 450);
    }
  };

  const lit = new Set([...highlight, ...hits, ...(done && task?.type === 'find' ? targets : [])]);
  const from = task && task.type !== 'pick' ? task.from : null;
  const instruction = task && !done && (
    task.type === 'find' ? `Tap every square the ${name(position[task.from])} can reach · ${hits.length}/${targets.length}`
      : task.type === 'tapOne' ? `Tap any square the ${name(position[task.from])} can reach`
        : task.prompt
  );

  return (
    <div className="board-wrap">
      {instruction && <p className="board-task">{instruction}</p>}
      <div className={`board ${task && !done ? 'is-live' : ''}`} role="grid" aria-label="Chess board">
        {Array.from({ length: 64 }, (_, i) => {
          const r = 7 - Math.floor(i / 8);
          const f = i % 8;
          const s = FILES[f] + (r + 1);
          const p = position[s];
          return (
            <button
              key={s}
              role="gridcell"
              aria-label={`${s}${p ? ` ${name(p)}` : ''}`}
              className={`cell ${(f + r) % 2 ? 'light' : 'dark'} ${lit.has(s) ? 'is-lit' : ''} ${s === from ? 'is-from' : ''} ${miss === s ? 'is-miss' : ''}`}
              onClick={() => tap(s)}
              tabIndex={task && !done ? 0 : -1}
            >
              {p && <span className={`piece ${p === p.toUpperCase() ? 'w' : 'b'}`}>{GLYPH[p]}</span>}
              {f === 0 && <span className="rank">{r + 1}</span>}
              {r === 0 && <span className="file">{FILES[f]}</span>}
            </button>
          );
        })}
      </div>
      {task && !done && task.type === 'find' && <button className="link show-me" onClick={finish}>Show me</button>}
    </div>
  );
}

const NAMES: Record<string, string> = { K: 'king', Q: 'queen', R: 'rook', B: 'bishop', N: 'knight', P: 'pawn' };
const name = (p?: string) => (p ? NAMES[p.toUpperCase()] : 'piece');
