// Turn an indexed doc into a QuestPack: concept map → towns → scenes and boss questions, each grounding-checked.
// Not yet run live; the demo pack in demo/chessQuest.ts follows the same format.
import { z } from 'zod';
import { ask } from '../rag/llm';
import { buildConceptMap, learningOrder, checkGrounding, type Concept } from '../rag/grounded';
import type { DocIndex, Hit } from '../rag/index';
import type { QuestPack, Town, Boss } from './types';

const MAX_TOWNS = 6;
const CitedZ = z.object({ text: z.string(), cites: z.array(z.string()) });
const TownZ = z.object({
  name: z.string(),
  blurb: z.string(),
  scenes: z.array(z.object({
    npc: z.string(), concept: z.string(), clue: z.string(),
    lines: z.array(CitedZ),
    asks: z.array(z.object({ question: z.string(), answer: z.array(CitedZ) })),
  })),
  boss: z.object({
    name: z.string(), taunt: z.string(),
    questions: z.array(z.object({ concept: z.string(), prompt: z.string(), choices: z.array(z.string()), answer: z.number(), cites: z.array(z.string()) })),
  }),
});

const SYSTEM = `You write one town of a fantasy RPG that teaches a document. Use ONLY the passages given.
- Scenes: an NPC teaches one concept in 2-4 short, playful lines; each line cites the passage IDs that support it. Add 1-2 "asks" the player can pose, answered from the passages.
- Boss: 3-5 multiple-choice questions, 4 choices each, one correct (answer = its index), citing supporting passage IDs. Wrong choices must be plausible but clearly contradicted or absent in the passages.
- Never state a fact the cited passages do not support.`;

// Split ordered concepts into up to MAX_TOWNS consecutive groups.
function groupIntoTowns(concepts: Concept[]): Concept[][] {
  const n = Math.min(MAX_TOWNS, concepts.length);
  const size = Math.ceil(concepts.length / n);
  return Array.from({ length: n }, (_, i) => concepts.slice(i * size, (i + 1) * size)).filter((g) => g.length);
}

async function writeTown(idx: DocIndex, group: Concept[], i: number): Promise<Town> {
  const ids = [...new Set(group.flatMap((c) => c.chunkIds))];
  const hits: Hit[] = ids.map((id) => {
    const chunk = idx.chunks.find((c) => c.id === id)!;
    return { chunk, parent: idx.parents.find((p) => p.id === chunk.parentId)!, score: 1 };
  });
  const passages = hits.map((h) => `[${h.chunk.id}] ${h.chunk.text}`).join('\n\n');
  const concepts = group.map((c) => `${c.id}: ${c.name} (${c.summary})`).join('\n');
  const t = await ask('strong', TownZ, SYSTEM, `CONCEPTS:\n${concepts}\n\nPASSAGES:\n${passages}`);

  // Grounding check every line and answer; drop what fails.
  const scenes = [];
  for (const [j, s] of t.scenes.entries()) {
    const ok = await checkGrounding(s.lines, hits);
    const lines = s.lines.filter((_, k) => ok[k]);
    if (!lines.length) continue;
    const asks = [];
    for (const a of s.asks) if ((await checkGrounding(a.answer, hits)).every(Boolean)) asks.push(a);
    scenes.push({ ...s, id: `t${i}-s${j}`, lines, asks });
  }
  const valid = new Set(ids);
  const boss: Boss = {
    ...t.boss,
    questions: t.boss.questions
      .filter((q) => q.choices.length >= 2 && q.answer >= 0 && q.answer < q.choices.length && q.cites.length && q.cites.every((c) => valid.has(c)))
      .map((q, k) => ({ ...q, id: `t${i}-q${k}` })),
  };
  return { id: `t${i}`, name: t.name, blurb: t.blurb, scenes, boss };
}

export async function generateQuest(idx: DocIndex, docTitle: string): Promise<QuestPack> {
  const groups = groupIntoTowns(learningOrder(await buildConceptMap(idx)));
  const towns = await Promise.all(groups.map((g, i) => writeTown(idx, g, i)));
  // Final boss: two questions from each town's pool.
  const finalBoss: Boss = { name: 'The Final Examiner', taunt: 'All of it, at once.', questions: towns.flatMap((t) => t.boss.questions.slice(0, 2)) };
  return { title: `The Realm of ${docTitle}`, docTitle, towns, finalBoss };
}
