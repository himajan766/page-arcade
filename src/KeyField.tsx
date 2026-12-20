// Live play: the visitor's own Anthropic key, held in memory for this tab only.
import { useState } from 'react';
import { connectKey, clearApiKey, hasKey } from './rag/llm';

export function KeyField({ onChange }: { onChange?: (on: boolean) => void }) {
  const [connected, setOn] = useState(hasKey());
  const setConnected = (on: boolean) => { setOn(on); onChange?.(on); };
  const [key, setKey] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const connect = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setError('');
    try { await connectKey(key); setConnected(true); setKey(''); }
    catch (err) {
      const status = (err as { status?: number }).status;
      setError(status === 401 ? 'That key was rejected. Check it and try again.' : `Couldn't reach Claude: ${(err as Error).message}`);
    } finally { setBusy(false); }
  };

  if (connected) return (
    <div className="key-field is-on">
      <p><strong>Live play is on.</strong> Upload a doc below; written answers are graded by Claude.</p>
      <button className="link" onClick={() => { clearApiKey(); setConnected(false); }}>Forget key</button>
    </div>
  );

  return (
    <form className="key-field" onSubmit={connect}>
      <label htmlFor="api-key"><strong>Live play</strong> · add your Anthropic API key to play your own docs and have Claude grade written answers.</label>
      <div className="key-row">
        <input id="api-key" type="password" autoComplete="off" spellCheck={false} placeholder="sk-ant-…" value={key} onChange={(e) => setKey(e.target.value)} disabled={busy} />
        <button className="btn" disabled={busy || !key.trim()}>{busy ? 'Checking…' : 'Connect'}</button>
      </div>
      <p className="key-note">Kept in this tab’s memory only: never saved or sent anywhere but Anthropic. Calls bill your account. Get a key at console.anthropic.com.</p>
      {error && <p className="error" role="alert">{error}</p>}
    </form>
  );
}
