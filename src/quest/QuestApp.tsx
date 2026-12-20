// Quest/RPG: a map of towns. Learn in each town (clue cards), then beat its boss (quiz) to unlock the next.
import { useMemo, useState } from 'react';
import chessMd from '../../docs/rules-of-chess.md?raw';
import { chunkMarkdown } from '../rag/chunk';
import { chessQuest } from '../game/demo/chessQuest';
import { load, save, scoreAnswer, type Progress } from '../game/progress';
import type { SourceChunk } from '../game/types';
import { Town } from './Town';
import { Boss } from './Boss';
import './quest.css';

const PACK_ID = 'chess-demo';
type Screen = { kind: 'map' } | { kind: 'town'; id: string } | { kind: 'boss'; id: string };

export function QuestApp() {
  const pack = chessQuest;
  const sources = useMemo(() => new Map<string, SourceChunk>(chunkMarkdown(chessMd).chunks.map((c) => [c.id, c])), []);
  const [progress, setProgress] = useState<Progress>(() => load(PACK_ID));
  const [screen, setScreen] = useState<Screen>({ kind: 'map' });

  const update = (p: Progress) => { setProgress(p); save(PACK_ID, p); };
  const beaten = (id: string) => progress.bossesBeaten.includes(id);
  const unlocked = (i: number) => i === 0 || beaten(pack.towns[i - 1].id);
  const allBeaten = pack.towns.every((t) => beaten(t.id));
  const masteryOf = (concepts: string[]) =>
    concepts.length ? concepts.reduce((n, c) => n + (progress.mastery[c] ?? 0), 0) / concepts.length : 0;

  if (screen.kind === 'town') {
    const town = pack.towns.find((t) => t.id === screen.id)!;
    return (
      <Town
        town={town}
        sources={sources}
        done={progress.scenesDone}
        onSceneDone={(id) => update({ ...progress, scenesDone: [...new Set([...progress.scenesDone, id])] })}
        onBoss={() => setScreen({ kind: 'boss', id: town.id })}
        onBack={() => setScreen({ kind: 'map' })}
      />
    );
  }

  if (screen.kind === 'boss') {
    const boss = screen.id === 'final' ? pack.finalBoss : pack.towns.find((t) => t.id === screen.id)!.boss;
    return (
      <Boss
        boss={boss}
        progress={progress}
        sources={sources}
        onAnswer={(concept, correct) => setProgress((p) => { const n = scoreAnswer(p, concept, correct); save(PACK_ID, n); return n; })}
        onWin={() => { update({ ...progress, bossesBeaten: [...new Set([...progress.bossesBeaten, screen.id])] }); setScreen({ kind: 'map' }); }}
        onLeave={() => setScreen(screen.id === 'final' ? { kind: 'map' } : { kind: 'town', id: screen.id })}
      />
    );
  }

  return (
    <section className="map">
      <header className="map-head">
        <p className="eyebrow">A quest through · {pack.docTitle}</p>
        <h1>{pack.title}</h1>
      </header>
      <ol className="trail">
        {pack.towns.map((t, i) => {
          const open = unlocked(i);
          const m = masteryOf([...new Set(t.boss.questions.map((q) => q.concept))]);
          return (
            <li key={t.id} className={`stop ${open ? '' : 'is-locked'} ${beaten(t.id) ? 'is-beaten' : ''}`}>
              <button disabled={!open} onClick={() => setScreen({ kind: 'town', id: t.id })}>
                <span className="stop-num">{i + 1}</span>
                <span className="stop-name">{t.name}</span>
                <span className="stop-blurb">{open ? t.blurb : 'Beat the last boss to unlock'}</span>
                {beaten(t.id) && <span className="flag" title={`Mastery ${m.toFixed(1)} / 3`}>⚑</span>}
              </button>
            </li>
          );
        })}
        <li className={`stop final ${allBeaten ? '' : 'is-locked'} ${beaten('final') ? 'is-beaten' : ''}`}>
          <button disabled={!allBeaten} onClick={() => setScreen({ kind: 'boss', id: 'final' })}>
            <span className="stop-num">♛</span>
            <span className="stop-name">{pack.finalBoss.name}</span>
            <span className="stop-blurb">{allBeaten ? pack.finalBoss.taunt : 'Beat every town boss first'}</span>
          </button>
        </li>
      </ol>
      <button className="link reset" onClick={() => update({ scenesDone: [], bossesBeaten: [], mastery: {} })}>Reset progress</button>
    </section>
  );
}
