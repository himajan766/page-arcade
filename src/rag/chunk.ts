// Section-aware parent/child chunking.
// Parent = one section (context for story writing). Child = a few sentences (for search).

export interface Chunk {
  id: string;        // e.g. "s3.c1"
  parentId: string;  // e.g. "s3"
  section: string;   // heading path, e.g. "The Rules of Chess > Special Moves"
  text: string;
}

export interface Parent {
  id: string;
  section: string;
  text: string;
}

export interface Chunked {
  parents: Parent[];
  chunks: Chunk[];
}

const CHILD_TARGET_CHARS = 450;

export function chunkMarkdown(md: string): Chunked {
  const parents: Parent[] = [];
  const chunks: Chunk[] = [];
  const headings: string[] = [];
  let body: string[] = [];

  const flush = () => {
    const text = body.join('\n').trim();
    body = [];
    if (!text) return;
    const id = `s${parents.length}`;
    const section = headings.filter(Boolean).join(' > ');
    parents.push({ id, section, text });
    splitChild(text).forEach((t, i) =>
      chunks.push({ id: `${id}.c${i}`, parentId: id, section, text: t }),
    );
  };

  for (const line of md.split('\n')) {
    const m = /^(#{1,6})\s+(.*)$/.exec(line);
    if (m) {
      flush();
      const level = m[1].length;
      headings.length = level - 1;
      headings[level - 1] = m[2].trim();
    } else {
      body.push(line);
    }
  }
  flush();
  return { parents, chunks };
}

// Pack sentences into ~CHILD_TARGET_CHARS pieces, overlapping by one sentence.
function splitChild(text: string): string[] {
  const sentences = text.replace(/\s+/g, ' ').match(/[^.!?]+[.!?]+|\S[^.!?]*$/g) ?? [text];
  const out: string[] = [];
  let cur: string[] = [];
  let len = 0;
  for (const s of sentences) {
    if (len + s.length > CHILD_TARGET_CHARS && cur.length) {
      out.push(cur.join('').trim());
      cur = [cur[cur.length - 1]];
      len = cur[0].length;
    }
    cur.push(s);
    len += s.length;
  }
  if (cur.length) out.push(cur.join('').trim());
  return out;
}
