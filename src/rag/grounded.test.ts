// Live tests against Claude. Run when ANTHROPIC_API_KEY is set (in .env) or with LIVE=1 after `ant auth login`. Costs a few cents per run.
import { readFileSync } from 'node:fs';
import { describe, it, expect, beforeAll } from 'vitest';
import { buildIndex, search, type DocIndex } from './index';
import { groundedAnswer, buildConceptMap, learningOrder, NOT_IN_DOC, RELEVANCE_FLOOR, type Concept } from './grounded';

const md = readFileSync('docs/rules-of-chess.md', 'utf8');
let idx: DocIndex;
beforeAll(async () => { idx = await buildIndex(md); }, 120_000);

// Offline: calibrates the relevance floor. On-topic questions clear it; off-topic ones don't.
describe('relevance floor (no API)', () => {
  it('on-topic beats the floor, off-topic does not', async () => {
    const [on] = await search(idx, 'how does the knight move', 1);
    const [off] = await search(idx, 'what is the capital of France', 1);
    expect(on.score).toBeGreaterThan(RELEVANCE_FLOOR);
    expect(off.score).toBeLessThan(RELEVANCE_FLOOR);
  });
});

describe.skipIf(!process.env.ANTHROPIC_API_KEY && !process.env.LIVE)('grounded answers (live Claude)', () => {
  it('answers a casual question with valid citations', async () => {
    const a = await groundedAnswer(idx, 'what happens if my pawn makes it all the way across?');
    const ids = new Set(idx.chunks.map((c) => c.id));
    expect(a.sentences[0].text).not.toBe(NOT_IN_DOC);
    for (const s of a.sentences) for (const id of s.cites) expect(ids.has(id)).toBe(true);
    expect(a.sentences.map((s) => s.text).join(' ').toLowerCase()).toMatch(/queen|promot/);
  }, 120_000);

  it('says "not in the doc" for an off-topic question', async () => {
    const a = await groundedAnswer(idx, 'who won the 1972 world championship?');
    expect(a.sentences[0].text).toBe(NOT_IN_DOC);
  }, 120_000);

  it('builds a concept map whose order respects dependencies', async () => {
    const order = learningOrder(await buildConceptMap(idx));
    expect(order.length).toBeGreaterThanOrEqual(5);
    const pos = new Map(order.map((c: Concept, i) => [c.id, i]));
    for (const c of order) for (const d of c.dependsOn) expect(pos.get(d)!).toBeLessThan(pos.get(c.id)!);
  }, 180_000);
});
