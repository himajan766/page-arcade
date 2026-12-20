// Home: pick a doc (the chess demo or one you uploaded), then a style. Progress is per doc and shared across styles.
import { useMemo, useState } from 'react';
import chessMd from '../docs/rules-of-chess.md?raw';
import { chunkMarkdown } from './rag/chunk';
import { buildIndex } from './rag/index';
import { parseFile } from './rag/parse';
import { hasKey } from './rag/llm';
import { load, save, type Progress } from './game/progress';
import type { SourceChunk, QuestPack, ShowPack } from './game/types';
import { chessQuest } from './game/demo/chessQuest';
import { chessShow } from './game/demo/chessShow';
import { generateQuest } from './game/generateQuest';
import { generateShow } from './game/generateShow';
import { listDocs, saveDoc, deleteDoc, docId, docTitle, type SavedDoc } from './game/library';
import { QuestApp } from './quest/QuestApp';
import { ShowApp } from './show/ShowApp';
import { KeyField } from './KeyField';
import './quest/quest.css';
import './show/show.css';
import './home.css';

type Style = 'quest' | 'show';
const DEMO: SavedDoc = { id: 'chess-demo', title: 'The Rules of Chess', markdown: chessMd, quest: chessQuest, show: chessShow };
const MAX_CHARS = 60_000; // keeps one generation to a few dollars at most

export default function App() {
  const [docs, setDocs] = useState<SavedDoc[]>(listDocs);
  const [doc, setDoc] = useState<SavedDoc>(DEMO);
  const [style, setStyle] = useState<Style | null>(null);
  const [progress, setRaw] = useState<Progress>(() => load(DEMO.id));
  const [live, setLive] = useState(hasKey());
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  const sources = useMemo(() => new Map<string, SourceChunk>(chunkMarkdown(doc.markdown).chunks.map((c) => [c.id, c])), [doc]);
  const setProgress = (fn: (p: Progress) => Progress) => setRaw((p) => { const n = fn(p); save(doc.id, n); return n; });
  const pick = (d: SavedDoc) => { setDoc(d); setRaw(load(d.id)); setError(''); };
  const store = (d: SavedDoc) => { saveDoc(d); setDocs(listDocs()); setDoc(d); };

  const upload = async (file: File) => {
    setError('');
    try {
      setBusy('Reading the file…');
      const markdown = await parseFile(file);
      if (!markdown.trim()) throw new Error('No text found in that file (a scanned PDF has none).');
      if (markdown.length > MAX_CHARS) throw new Error(`That doc is ${Math.round(markdown.length / 1000)}k characters; the limit is ${MAX_CHARS / 1000}k. Try a shorter one or a single chapter.`);
      const id = docId(markdown);
      const known = listDocs().find((d) => d.id === id);
      const d = known ?? { id, title: docTitle(markdown, file.name), markdown };
      if (!known) store(d);
      pick(d);
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(''); }
  };

  // Open a style, generating its pack first if this doc doesn't have one yet.
  const open = async (s: Style) => {
    if (doc[s]) return setStyle(s);
    setError('');
    try {
      setBusy('Indexing the doc in your browser (the first time also downloads two small search models)…');
      const idx = await buildIndex(doc.markdown);
      setBusy(s === 'quest' ? 'Claude is writing your quest: towns, townsfolk and bosses. This takes a few minutes…' : 'Claude is writing your show: segments, rounds and a final. This takes a few minutes…');
      const pack: QuestPack | ShowPack = s === 'quest' ? await generateQuest(idx, doc.title) : await generateShow(idx, doc.title);
      const empty = 'towns' in pack ? !pack.towns.some((t) => t.boss.questions.length) : !pack.segments.length || !pack.rounds.some((r) => r.questions.length);
      if (empty) throw new Error('nothing passed the grounding check. Try a doc with more explanatory text.');
      store({ ...doc, [s]: pack });
      setStyle(s);
    } catch (e) { setError(`Couldn't build the game: ${(e as Error).message}`); }
    finally { setBusy(''); }
  };

  const shared = { sources, progress, setProgress, onHome: () => setStyle(null) };
  if (style === 'quest' && doc.quest) return <div className="skin skin-quest"><div className="stage"><QuestApp pack={doc.quest} {...shared} /></div></div>;
  if (style === 'show' && doc.show) return <div className="skin skin-show"><div className="stage"><ShowApp pack={doc.show} {...shared} /></div></div>;

  const needs = (s: Style) => !doc[s] && (live ? 'Claude writes this one (a few minutes)' : 'Connect a key below to build this');
  return (
    <main className="skin home">
      <div className="stage">
        <p className="home-eyebrow">Page Arcade · {doc.id === DEMO.id ? 'demo doc' : 'your doc'}: {doc.title}</p>
        <h1>Learn any doc by playing it.</h1>
        <p className="home-sub">Every line is pulled from the doc, and every line shows its source.</p>

        {docs.length > 0 && (
          <div className="doc-list" aria-label="Docs">
            {[DEMO, ...docs].map((d) => (
              <span key={d.id} className={`doc-chip ${d.id === doc.id ? 'is-on' : ''}`}>
                <button onClick={() => pick(d)} disabled={!!busy}>{d.title}</button>
                {d.id !== DEMO.id && <button className="x" aria-label={`Delete ${d.title}`} disabled={!!busy}
                  onClick={() => { deleteDoc(d.id); setDocs(listDocs()); if (d.id === doc.id) pick(DEMO); }}>×</button>}
              </span>
            ))}
          </div>
        )}

        {busy ? <p className="busy" role="status">{busy}</p> : (
          <div className="doors">
            <button className="door door-quest" onClick={() => open('quest')} disabled={!doc.quest && !live}>
              <span className="door-name">Quest</span>
              <span className="door-desc">Travel a map. Learn from townsfolk, then beat each town’s boss.</span>
              {needs('quest') && <span className="door-note">{needs('quest')}</span>}
            </button>
            <button className="door door-show" onClick={() => open('show')} disabled={!doc.show && !live}>
              <span className="door-name">Game show</span>
              <span className="door-desc">Rehearse with the host, then go live against two rivals.</span>
              {needs('show') && <span className="door-note">{needs('show')}</span>}
            </button>
          </div>
        )}
        {error && <p className="home-error" role="alert">{error}</p>}

        <KeyField onChange={setLive} />
        {live && !busy && (
          <label className="upload">
            <span><strong>Play your own doc</strong> · PDF, Markdown or text, up to {MAX_CHARS / 1000}k characters. Generating a style costs up to a couple of dollars on your key.</span>
            <input type="file" accept=".pdf,.md,.txt" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) upload(f); }} />
          </label>
        )}
      </div>
    </main>
  );
}
