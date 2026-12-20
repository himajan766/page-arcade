// Write-in answer box: type, submit, get a grade. The parent decides what a pass or fail does.
import { useState } from 'react';
import { grade, type Grade } from './grade';
import type { FreeText, SourceChunk } from './types';

export function FreeAnswer({ q, sources, onGraded, cta = 'Submit' }: { q: FreeText; sources: Map<string, SourceChunk>; onGraded: (g: Grade) => void; cta?: string }) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submit = async () => {
    setBusy(true); setError('');
    try { onGraded(await grade(text, q, sources)); }
    catch (e) { setError(`Couldn't grade that: ${(e as Error).message}`); }
    finally { setBusy(false); }
  };
  return (
    <div className="free-answer">
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} placeholder="In your own words…" aria-label="Your answer" disabled={busy} />
      <button className="btn" onClick={submit} disabled={busy || !text.trim()}>{busy ? 'Checking…' : cta}</button>
      {error && <p className="error">{error}</p>}
    </div>
  );
}

// What the grader found, idea by idea.
export function GradeReport({ g, q }: { g: Grade; q: FreeText }) {
  return (
    <div className="grade-report">
      <ul>
        {q.ideas.map((i) => <li key={i.label} className={g.hit.includes(i.label) ? 'is-hit' : 'is-miss'}>{g.hit.includes(i.label) ? '✓' : '✗'} {i.label}</li>)}
      </ul>
      {g.feedback && <p>{g.feedback}</p>}
      <p className="model-answer"><strong>A full answer:</strong> {q.model}</p>
      <p className="graded-by">{g.by === 'claude' ? 'Graded by Claude against the source.' : 'Checked offline for the key ideas (add an API key on the home screen for Claude grading).'}</p>
    </div>
  );
}
