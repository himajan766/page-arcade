// The model half of RAG: query rewriting, corrective retrieval, grounded answers with a grounding check, and the concept map.
import { z } from 'zod';
import { ask } from './llm';
import { search, type DocIndex, type Hit } from './index';

// Reranker (ms-marco cross-encoder) logit below which a passage counts as off-topic.
export const RELEVANCE_FLOOR = 0;

const fmt = (hits: Hit[]) => hits.map((h) => `[${h.chunk.id}] (${h.chunk.section}) ${h.chunk.text}`).join('\n\n');

// 1. Query rewriting: casual player wording → 2-3 queries in the doc's own language.
export async function rewriteQuery(question: string): Promise<string[]> {
  const { queries } = await ask(
    'cheap',
    z.object({ queries: z.array(z.string()) }),
    'Rewrite a learner\'s question into 2-3 short search queries that use the formal vocabulary a reference document would use. Keep the meaning; do not answer.',
    question,
  );
  return [question, ...queries];
}

// 2. Corrective retrieval: search with every rewrite, keep the best score per chunk, retry once with fresh rewrites if nothing clears the floor.
export async function retrieve(idx: DocIndex, question: string, k = 4): Promise<Hit[]> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const queries = await rewriteQuery(attempt ? `${question} (rephrase differently)` : question);
    const best = new Map<string, Hit>();
    for (const q of queries)
      for (const h of await search(idx, q, k))
        if ((best.get(h.chunk.id)?.score ?? -Infinity) < h.score) best.set(h.chunk.id, h);
    const hits = [...best.values()].filter((h) => h.score >= RELEVANCE_FLOOR).sort((a, b) => b.score - a.score).slice(0, k);
    if (hits.length) return hits;
  }
  return [];
}

// 3. Grounding check: is each claim supported by the passages it cites?
const Verdicts = z.object({ verdicts: z.array(z.object({ index: z.number(), supported: z.boolean() })) });

export async function checkGrounding(claims: { text: string; cites: string[] }[], hits: Hit[]): Promise<boolean[]> {
  const byId = new Map(hits.map((h) => [h.chunk.id, h.chunk.text]));
  const listed = claims
    .map((c, i) => `${i}. CLAIM: ${c.text}\n   CITED: ${c.cites.map((id) => byId.get(id) ?? '(missing)').join(' | ')}`)
    .join('\n');
  const { verdicts } = await ask(
    'cheap',
    Verdicts,
    'For each claim, answer whether the cited text alone fully supports it. Be strict: anything not stated in the cited text is unsupported.',
    listed,
  );
  return claims.map((c, i) =>
    c.cites.length > 0 && c.cites.every((id) => byId.has(id)) && (verdicts.find((v) => v.index === i)?.supported ?? false),
  );
}

// 4. Grounded answer: every sentence cites chunk IDs, unsupported sentences are dropped, nothing retrieved → "not in the doc".
export const NOT_IN_DOC = "The doc doesn't cover that.";
const Answer = z.object({ sentences: z.array(z.object({ text: z.string(), cites: z.array(z.string()) })) });

export interface GroundedAnswer {
  sentences: { text: string; cites: string[] }[];
  dropped: number; // sentences removed by the grounding check
}

export async function groundedAnswer(idx: DocIndex, question: string, voice = 'a friendly guide'): Promise<GroundedAnswer> {
  const hits = await retrieve(idx, question);
  if (!hits.length) return { sentences: [{ text: NOT_IN_DOC, cites: [] }], dropped: 0 };

  const { sentences } = await ask(
    'strong',
    Answer,
    `You are ${voice} in a learning game. Answer only from the passages given, in 1-4 short sentences. Every sentence must cite the IDs of the passages that support it. If the passages do not answer the question, return one sentence: "${NOT_IN_DOC}" with no cites.`,
    `PASSAGES:\n${fmt(hits)}\n\nQUESTION: ${question}`,
  );
  const real = sentences.filter((s) => s.cites.length);
  if (!real.length) return { sentences: [{ text: NOT_IN_DOC, cites: [] }], dropped: 0 };

  const ok = await checkGrounding(real, hits);
  const kept = real.filter((_, i) => ok[i]);
  return { sentences: kept.length ? kept : [{ text: NOT_IN_DOC, cites: [] }], dropped: real.length - kept.length };
}

// 5. Concept map (light GraphRAG): key concepts, the chunks that teach them, and what each builds on. Drives town/segment order.
const ConceptMap = z.object({
  concepts: z.array(z.object({ id: z.string(), name: z.string(), summary: z.string(), chunkIds: z.array(z.string()), dependsOn: z.array(z.string()) })),
});
export type Concept = z.infer<typeof ConceptMap>['concepts'][number];

export async function buildConceptMap(idx: DocIndex): Promise<Concept[]> {
  const passages = idx.chunks.map((c) => `[${c.id}] (${c.section}) ${c.text}`).join('\n\n');
  const { concepts } = await ask(
    'strong',
    ConceptMap,
    'Extract the 6-15 key concepts a learner must master from this document. For each: a short id, a name, a one-sentence summary, the passage IDs that teach it, and the ids of concepts it depends on. Use only the passages.',
    passages,
  );
  const ids = new Set(idx.chunks.map((c) => c.id));
  const known = new Set(concepts.map((c) => c.id));
  // Drop invented passage IDs and dangling dependencies.
  return concepts
    .map((c) => ({ ...c, chunkIds: c.chunkIds.filter((id) => ids.has(id)), dependsOn: c.dependsOn.filter((d) => known.has(d) && d !== c.id) }))
    .filter((c) => c.chunkIds.length);
}

// Order concepts so each comes after what it depends on (cycles broken by input order).
export function learningOrder(concepts: Concept[]): Concept[] {
  const done = new Set<string>();
  const out: Concept[] = [];
  const visit = (c: Concept, path: Set<string>) => {
    if (done.has(c.id) || path.has(c.id)) return;
    path.add(c.id);
    for (const d of c.dependsOn) visit(concepts.find((x) => x.id === d)!, path);
    done.add(c.id);
    out.push(c);
  };
  for (const c of concepts) visit(c, new Set());
  return out;
}
