// Home: pick a style. Both styles share one progress record, so mastery carries across.
import { useMemo, useState } from 'react';
import chessMd from '../docs/rules-of-chess.md?raw';
import { chunkMarkdown } from './rag/chunk';
import { load, save, type Progress } from './game/progress';
import type { SourceChunk } from './game/types';
import { QuestApp } from './quest/QuestApp';
import { ShowApp } from './show/ShowApp';
import './quest/quest.css';
import './show/show.css';
import './home.css';
import { KeyField } from './KeyField';

const PACK_ID = 'chess-demo';
type Style = 'home' | 'quest' | 'show';

export default function App() {
  const sources = useMemo(() => new Map<string, SourceChunk>(chunkMarkdown(chessMd).chunks.map((c) => [c.id, c])), []);
  const [progress, setRaw] = useState<Progress>(() => load(PACK_ID));
  const [style, setStyle] = useState<Style>('home');
  const setProgress = (fn: (p: Progress) => Progress) => setRaw((p) => { const n = fn(p); save(PACK_ID, n); return n; });
  const shared = { sources, progress, setProgress, onHome: () => setStyle('home') };

  if (style === 'quest') return <div className="skin skin-quest"><div className="stage"><QuestApp {...shared} /></div></div>;
  if (style === 'show') return <div className="skin skin-show"><div className="stage"><ShowApp {...shared} /></div></div>;

  return (
    <main className="skin home">
      <div className="stage">
        <p className="home-eyebrow">Page Arcade · demo doc: The Rules of Chess</p>
        <h1>Learn any doc by playing it.</h1>
        <p className="home-sub">Every line is pulled from the doc, and every line shows its source.</p>
        <div className="doors">
          <button className="door door-quest" onClick={() => setStyle('quest')}>
            <span className="door-name">Quest</span>
            <span className="door-desc">Travel a map. Learn from townsfolk, then beat each town’s boss.</span>
          </button>
          <button className="door door-show" onClick={() => setStyle('show')}>
            <span className="door-name">Game show</span>
            <span className="door-desc">Rehearse with the host, then go live against two rivals.</span>
          </button>
        </div>
        <KeyField />
      </div>
    </main>
  );
}
