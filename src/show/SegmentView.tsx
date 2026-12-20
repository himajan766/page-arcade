// Learning mode: the host walks through one idea at a time on the big screen (boards, quick checks),
// with the rivals chiming in, then a no-stakes warm-up question.
import { useState } from 'react';
import type { Segment, SourceChunk } from '../game/types';
import { Sourced } from '../quest/Source';
import { Beats } from '../game/Beats';

interface Props {
  seg: Segment;
  host: string;
  sources: Map<string, SourceChunk>;
  onCheck: (concept: string, correct: boolean) => void;
  onDone: (concept: string, correct: boolean) => void;
  onBack: () => void;
}

export function SegmentView({ seg, host, sources, onCheck, onDone, onBack }: Props) {
  const [talked, setTalked] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const w = seg.warmup;

  return (
    <section className="segment">
      <button className="link" onClick={onBack}>← Lobby</button>
      <p className="on-air">● On air</p>
      <h2>{seg.title}</h2>

      <Beats beats={seg.beats} sources={sources} host={host} finished={false}
        onCheck={(c) => onCheck(seg.concept, c)} onFinished={() => setTalked(true)} />

      {talked && (
        <div className="warmup">
          <p className="tag">Warm-up · no points</p>
          <p className="prompt">{w.prompt}</p>
          <div className="choices">
            {w.choices.map((c, k) => (
              <button key={k} disabled={picked !== null} onClick={() => setPicked(k)}
                className={`choice ${picked !== null && k === w.answer ? 'is-right' : ''} ${picked === k && k !== w.answer ? 'is-wrong' : ''}`}>{c}</button>
            ))}
          </div>
          {picked !== null && (
            <>
              <Sourced text={picked === w.answer ? 'Nailed it.' : 'Not quite. Here\u2019s the rule:'} cites={w.cites} sources={sources} startOpen={picked !== w.answer} />
              <button className="btn" onClick={() => onDone(w.concept, picked === w.answer)}>Back to the lobby</button>
            </>
          )}
        </div>
      )}
    </section>
  );
}
