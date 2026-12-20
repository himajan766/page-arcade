// Plays a lesson one beat at a time. "Next" only appears once the current beat is done
// (interactive beats need an action first). Shared by both styles; each skin styles the classes.
import { useEffect, useState } from 'react';
import type { Beat, SourceChunk } from './types';
import { Sourced } from '../quest/Source';
import { Board } from './Board';

interface Props {
  beats: Beat[];
  sources: Map<string, SourceChunk>;
  host?: string;                 // game show: the host's bubbles look different
  onCheck?: (correct: boolean) => void;
  onFinished: () => void;        // all beats done
  finished: boolean;
}

export function Beats({ beats, sources, host, onCheck, onFinished, finished }: Props) {
  const [shown, setShown] = useState(1);
  const [doneUpTo, setDoneUpTo] = useState(-1); // highest beat index the player has completed
  const complete = (i: number) => {
    setDoneUpTo((d) => Math.max(d, i));
    if (i === beats.length - 1) onFinished();
  };
  const cur = shown - 1;
  const curDone = doneUpTo >= cur || finished;

  return (
    <div className="beats">
      {beats.slice(0, shown).map((b, i) => (
        <div key={i} className={`beat beat-${b.kind} ${b.speaker && b.speaker === host ? 'is-host' : ''} ${b.speaker && host && b.speaker !== host ? 'is-guest' : ''} ${b.kind === 'say' && b.guess ? 'is-guess' : ''}`}>
          {b.speaker && <span className="nameplate">{b.speaker}</span>}
          <BeatView beat={b} sources={sources} onDone={() => complete(i)} onCheck={onCheck} />
        </div>
      ))}
      {!curDone ? null : shown < beats.length && (
        <button className="btn" onClick={() => setShown(shown + 1)}>Next ▸</button>
      )}
    </div>
  );
}

function BeatView({ beat, sources, onDone, onCheck }: { beat: Beat; sources: Map<string, SourceChunk>; onDone: () => void; onCheck?: (c: boolean) => void }) {
  const [picked, setPicked] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [frame, setFrame] = useState(0);
  // Passive beats count as done the moment they appear.
  useEffect(() => {
    if (beat.kind === 'say' || (beat.kind === 'board' && !beat.task) || (beat.kind === 'steps' && beat.frames.length === 1)) onDone();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  switch (beat.kind) {
    case 'say':
      return <Sourced text={beat.text} cites={beat.cites} sources={sources} />;

    case 'reveal':
      return (
        <div className="reveal">
          <p className="beat-prompt">{beat.prompt}</p>
          {revealed ? (
            <Sourced text={beat.answer} cites={beat.cites} sources={sources} />
          ) : (
            <button className="btn ghost" onClick={() => { setRevealed(true); onDone(); }}>Think… then tap to reveal</button>
          )}
        </div>
      );

    case 'check':
      return (
        <div className="check">
          <p className="beat-prompt">{beat.prompt}</p>
          <div className="mini-choices">
            {beat.choices.map((c, k) => (
              <button key={k} disabled={picked !== null}
                className={`mini ${picked !== null && k === beat.answer ? 'is-right' : ''} ${picked === k && k !== beat.answer ? 'is-wrong' : ''}`}
                onClick={() => { setPicked(k); onCheck?.(k === beat.answer); onDone(); }}>{c}</button>
            ))}
          </div>
          {picked !== null && (
            <Sourced text={picked === beat.answer ? 'Yes!' : 'Not quite:'} cites={beat.cites} sources={sources} startOpen={picked !== beat.answer} />
          )}
        </div>
      );

    case 'board':
      return (
        <div className="board-beat">
          <Sourced text={beat.text} cites={beat.cites} sources={sources} />
          <Board position={beat.position} highlight={beat.highlight} task={beat.task} onComplete={onDone} />
        </div>
      );

    case 'steps': {
      const f = beat.frames[frame];
      const last = frame === beat.frames.length - 1;
      return (
        <div className="steps">
          <Sourced key={frame} text={f.text} cites={beat.cites} sources={sources} />
          <Board key={`b${frame}`} position={f.position} highlight={f.highlight} />
          <div className="step-dots" aria-label={`Step ${frame + 1} of ${beat.frames.length}`}>
            {beat.frames.map((_, k) => <span key={k} className={k <= frame ? 'on' : ''} />)}
          </div>
          {!last && <button className="btn ghost" onClick={() => { const n = frame + 1; setFrame(n); if (n === beat.frames.length - 1) onDone(); }}>Play next step ▸</button>}
        </div>
      );
    }
  }
}
