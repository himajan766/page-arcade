// Game show: a lobby with learning segments (banter + warm-ups) and the live show (buzzer rounds + final wager).
import { useState } from 'react';
import { chessShow } from '../game/demo/chessShow';
import { scoreAnswer, type Progress } from '../game/progress';
import type { SourceChunk } from '../game/types';
import { SegmentView } from './SegmentView';
import { Buzzer } from './Buzzer';
import './show.css';

interface Props {
  sources: Map<string, SourceChunk>;
  progress: Progress;
  setProgress: (fn: (p: Progress) => Progress) => void;
  onHome: () => void;
}

type Screen = { kind: 'lobby' } | { kind: 'segment'; id: string } | { kind: 'show' };

export function ShowApp({ sources, progress, setProgress, onHome }: Props) {
  const pack = chessShow;
  const [screen, setScreen] = useState<Screen>({ kind: 'lobby' });
  const [lastWin, setLastWin] = useState<boolean | null>(null);
  const answer = (concept: string, correct: boolean) => setProgress((p) => scoreAnswer(p, concept, correct));
  const watched = pack.segments.filter((s) => progress.scenesDone.includes(s.id)).length;

  if (screen.kind === 'segment') {
    const seg = pack.segments.find((s) => s.id === screen.id)!;
    return (
      <SegmentView seg={seg} host={pack.host} sources={sources} onCheck={answer} onBack={() => setScreen({ kind: 'lobby' })}
        onDone={(concept, correct) => {
          setProgress((p) => ({ ...scoreAnswer(p, concept, correct), scenesDone: [...new Set([...p.scenesDone, seg.id])] }));
          setScreen({ kind: 'lobby' });
        }} />
    );
  }

  if (screen.kind === 'show') {
    return <Buzzer pack={pack} progress={progress} sources={sources} onAnswer={answer}
      onExit={(won) => { setLastWin(won); setScreen({ kind: 'lobby' }); }} />;
  }

  return (
    <section className="lobby">
      <button className="link" onClick={onHome}>← Pick a style</button>
      <div className="marquee">
        <p className="eyebrow">Tonight’s topic · {pack.docTitle}</p>
        <h1>{pack.title}</h1>
        <p className="host-line">with your host, {pack.host}</p>
      </div>

      <h2 className="lobby-h">Rehearsal <span>learn · {watched}/{pack.segments.length} watched</span></h2>
      <ol className="segments">
        {pack.segments.map((s, i) => (
          <li key={s.id}>
            <button className={progress.scenesDone.includes(s.id) ? 'is-done' : ''} onClick={() => setScreen({ kind: 'segment', id: s.id })}>
              <span className="seg-num">{String(i + 1).padStart(2, '0')}</span>
              <span className="seg-title">{s.title}</span>
            </button>
          </li>
        ))}
      </ol>

      <h2 className="lobby-h">The live show <span>quiz</span></h2>
      <p className="lobby-note">
        {pack.rounds.length} buzzer rounds vs {pack.rivals.map((r) => r.name).join(' & ')}, then a final wager.
        Topics you’ve missed come up first and score double.
      </p>
      {lastWin !== null && <p className="last">{lastWin ? 'Last show: you won! 🏆' : 'Last show: so close. Rehearse and try again.'}</p>}
      <button className="btn go-live" onClick={() => setScreen({ kind: 'show' })}>Go live ●</button>
    </section>
  );
}
