// Learning mode: each NPC teaches one idea at a time (boards to tap, quick checks), then hands over a clue card.
import { useState } from 'react';
import type { Town as TownT, SourceChunk } from '../game/types';
import { Beats } from '../game/Beats';

interface Props {
  town: TownT;
  sources: Map<string, SourceChunk>;
  done: string[];
  onSceneDone: (id: string) => void;
  onCheck: (concept: string, correct: boolean) => void;
  onBoss: () => void;
  onBack: () => void;
}

export function Town({ town, sources, done, onSceneDone, onCheck, onBoss, onBack }: Props) {
  const firstOpen = town.scenes.findIndex((s) => !done.includes(s.id));
  const [sceneIdx, setSceneIdx] = useState(firstOpen === -1 ? 0 : firstOpen);
  const [finished, setFinished] = useState(false);
  const scene = town.scenes[sceneIdx];
  const allDone = town.scenes.every((s) => done.includes(s.id));
  const sceneDone = done.includes(scene.id);

  const goScene = (i: number) => { setSceneIdx(i); setFinished(false); };

  return (
    <section className="town">
      <button className="link" onClick={onBack}>← Map</button>
      <header className="town-head">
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
        <Beats beats={scene.beats} sources={sources} finished={false}
          onCheck={(c) => onCheck(scene.concept, c)} onFinished={() => setFinished(true)} />
        {(finished || sceneDone) && (
          sceneDone ? <p className="clue got">Clue card: {scene.clue} ✓</p>
            : <button className="btn" onClick={() => { onSceneDone(scene.id); if (sceneIdx < town.scenes.length - 1) goScene(sceneIdx + 1); }}>Take clue card: {scene.clue}</button>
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
