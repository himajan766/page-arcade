// Build an index from a doc and run hybrid (BM25 + vector) search, fused with reciprocal rank fusion.
import { chunkMarkdown, type Chunk, type Parent } from './chunk';
import { BM25 } from './bm25';
import { embed, dot } from './embed';
import { rerankScores } from './rerank';

export interface DocIndex {
  parents: Parent[];
  chunks: Chunk[];
  vectors: number[][];
  bm25: BM25;
}

export interface Hit {
  chunk: Chunk;
  parent: Parent;
  score: number;
}

// The heading path is prepended so each chunk carries its own context (cheap contextual chunking).
const contextual = (c: Chunk) => `${c.section}: ${c.text}`;

export async function buildIndex(markdown: string): Promise<DocIndex> {
  const { parents, chunks } = chunkMarkdown(markdown);
  const texts = chunks.map(contextual);
  return { parents, chunks, vectors: await embed(texts), bm25: new BM25(texts) };
}

const RRF_K = 60;
const CANDIDATES = 20;

export async function search(idx: DocIndex, query: string, k = 5): Promise<Hit[]> {
  const [qv] = await embed([query]);
  const rank = (scores: number[]) =>
    scores.map((s, i) => [s, i] as const).sort((a, b) => b[0] - a[0]).map(([, i]) => i);

  const fused = new Map<number, number>();
  for (const order of [rank(idx.vectors.map((v) => dot(v, qv))), rank(idx.bm25.scores(query))])
    order.forEach((i, r) => fused.set(i, (fused.get(i) ?? 0) + 1 / (RRF_K + r + 1)));

  // Take the top candidates from fusion, then let the cross-encoder pick the final k.
  const candidates = [...fused.entries()].sort((a, b) => b[1] - a[1]).slice(0, CANDIDATES).map(([i]) => i);
  const scores = await rerankScores(query, candidates.map((i) => contextual(idx.chunks[i])));
  return candidates
    .map((i, j) => ({ i, score: scores[j] }))
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
    .map(({ i, score }) => {
      const chunk = idx.chunks[i];
      return { chunk, parent: idx.parents.find((p) => p.id === chunk.parentId)!, score };
    });
}
