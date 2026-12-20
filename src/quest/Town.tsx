// Learning mode: walk through each NPC's lines one tap at a time, ask them questions, collect a clue card.
import { useState } from 'react';
import type { Town as TownT, SourceChunk } from '../game/types';
import { Sourced } from './Source';

interface Props {
  town: TownT;
  sources: Map<string, SourceChunk>;
  done: string[];
  onSceneDone: (id: string) => void;
  onBoss: () => void;
  onBack: () => void;
}

export function Town({ town, sources, done, onSceneDone, onBoss, onBack }: Props) {
  const firstOpen = town.scenes.findIndex((s) => !done.includes(s.id));
  const [sceneIdx, setSceneIdx] = useState(firstOpen === -1 ? 0 : firstOpen);
  const [shown, setShown] = useState(1);
  const [asked, setAsked] = useState<number[]>([]);
  const scene = town.scenes[sceneIdx];
  const allDone = town.scenes.every((s) => done.includes(s.id));
  const finished = shown >= scene.lines.length;

  const goScene = (i: number) => { setSceneIdx(i); setShown(1); setAsked([]); };
  const finish = () => {
    onSceneDone(scene.id);
    if (sceneIdx < town.scenes.length - 1) goScene(sceneIdx + 1);
  };

  return (
    <section className="town">
      <header className="town-head">
        <button className="link" onClick={onBack}>← Map</button>
        <h2>{town.name}</h2>
        <p className="blurb">{town.blurb}</p>
        <ol className="scene-tabs">
          {town.scenes.map((s, i) => (
            <li key={s.id}>
              <button className={`${i === sceneIdx ? 'is-here' : ''} ${done.includes(s.id) ? 'is-done' : ''}`} onClick={() => goScene(i)}>
                {s.npc.split(',')[0]}
              </button>
            </li>
          ))}
        </ol>
      </header>

      <article className="dialogue" key={scene.id}>
        <h3 className="npc">{scene.npc}</h3>
        {scene.lines.slice(0, shown).map((l, i) => (
          <div className="line" key={i}><Sourced {...l} sources={sources} /></div>
        ))}

        {!finished && <button className="btn" onClick={() => setShown(shown + 1)}>Go on ▸</button>}

        {finished && (
          <>
            <div className="asks">
              {scene.asks.map((a, i) => asked.includes(i) ? (
                <div className="ask-answer" key={i}>
                  <p className="you">You: {a.question}</p>
                  {a.answer.map((l, j) => <Sourced key={j} {...l} sources={sources} />)}
                </div>
              ) : (
                <button className="btn ghost" key={i} onClick={() => setAsked([...asked, i])}>Ask: “{a.question}”</button>
              ))}
            </div>
            {done.includes(scene.id) ? (
              <p className="clue got">Clue card: {scene.clue} ✓</p>
            ) : (
              <button className="btn" onClick={finish}>Take clue card: {scene.clue}</button>
            )}
          </>
        )}
      </article>

      <footer className="town-foot">
        <button className="btn boss" disabled={!allDone} onClick={onBoss}>
          {allDone ? `Face ${town.boss.name} ⚔` : `Collect all ${town.scenes.length} clue cards to face the boss`}
        </button>
      </footer>
    </section>
  );
}
