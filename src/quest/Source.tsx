// The signature interaction: tap the seal on any line and the source passage unrolls beneath it like a scroll.
import { useState } from 'react';
import type { SourceChunk } from '../game/types';

export function Sourced({ text, cites, sources, startOpen = false }: { text: string; cites: string[]; sources: Map<string, SourceChunk>; startOpen?: boolean }) {
  const [open, setOpen] = useState(startOpen);
  return (
    <div className="sourced">
      <p>
        {text}
        {cites.length > 0 && (
          <button className={`seal ${open ? 'is-open' : ''}`} onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Show source">
            §
          </button>
        )}
      </p>
      <div className={`scroll ${open ? 'is-open' : ''}`} aria-hidden={!open}>
        <div className="scroll-inner">
          {cites.map((id) => {
            const s = sources.get(id);
            return s ? (
              <blockquote key={id}>
                <cite>{s.section.split(' > ').pop()} · {id}</cite>
                {s.text}
              </blockquote>
            ) : null;
          })}
        </div>
      </div>
    </div>
  );
}
