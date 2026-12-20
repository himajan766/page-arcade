// Learning mode: a short segment of host-and-contestant banter on one concept, ending in a no-stakes warm-up question.
import { useState } from 'react';
import type { Segment, SourceChunk } from '../game/types';
import { Sourced } from '../quest/Source';

interface Props {
  seg: Segment;
  host: string;
  sources: Map<string, SourceChunk>;
  onDone: (concept: string, correct: boolean) => void;
  onBack: () => void;
}

export function SegmentView({ seg, host, sources, onDone, onBack }: Props) {
  const [shown, setShown] = useState(1);
  const [picked, setPicked] = useState<number | null>(null);
  const w = seg.warmup;
  const talking = shown < seg.lines.length;

  return (
    <section className="segment">
      <button className="link" onClick={onBack}>← Lobby</button>
      <p className="on-air">● On air</p>
      <h2>{seg.title}</h2>

      <div className="banter">
        {seg.lines.slice(0, shown).map((l, i) => (
          <div key={i} className={`bubble ${l.speaker === host ? 'is-host' : ''} ${l.guess ? 'is-guess' : ''}`}>
            <span className="nameplate">{l.speaker}</span>
            <Sourced text={l.text} cites={l.cites} sources={sources} />
          </div>
        ))}
      </div>

      {talking ? (
        <button className="btn" onClick={() => setShown(shown + 1)}>Next ▸</button>
      ) : (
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
