// Turn an indexed doc into a QuestPack: concept map → towns → scenes and boss questions, each grounding-checked.
// Not yet run live; the demo pack in demo/chessQuest.ts follows the same format.
import { z } from 'zod';
import { ask } from '../rag/llm';
import { buildConceptMap, learningOrder, checkGrounding, type Concept } from '../rag/grounded';
import type { DocIndex, Hit } from '../rag/index';
import type { QuestPack, Town, Boss, Beat } from './types';

type RawBeat = { kind: 'say' | 'reveal' | 'check'; text: string; answer: string; choices: string[]; correct: number; cites: string[] };

// Grounding-check each beat as a claim (the line, or prompt + answer) and convert it to a Beat.
// Returns one entry per input, in order: null where the beat failed.
export async function groundBeats(raw: RawBeat[], hits: Hit[], speaker?: (b: RawBeat) => string | undefined): Promise<(Beat | null)[]> {
  const claim = (b: RawBeat) => b.kind === 'say' ? b.text : b.kind === 'reveal' ? `${b.text} ${b.answer}` : `${b.text} ${b.choices[b.correct] ?? ''}`;
  const ok = await checkGrounding(raw.map((b) => ({ text: claim(b), cites: b.cites })), hits);
  return raw.map((b, k): Beat | null => {
    if (!ok[k] || (b.kind === 'check' && !(b.correct >= 0 && b.correct < b.choices.length))) return null;
    const sp = speaker?.(b);
    if (b.kind === 'say') return { kind: 'say', text: b.text, cites: b.cites, speaker: sp };
    if (b.kind === 'reveal') return { kind: 'reveal', prompt: b.text, answer: b.answer, cites: b.cites, speaker: sp };
    return { kind: 'check', prompt: b.text, choices: b.choices, answer: b.correct, cites: b.cites, speaker: sp };
  });
}

const MAX_TOWNS = 6;

// A written question for boss finales and the show's final round.
export const FreeTextZ = z.object({
  concept: z.string(), prompt: z.string(),
  ideas: z.array(z.object({ label: z.string(), any: z.array(z.string()) })),
  need: z.number(), model: z.string(), cites: z.array(z.string()),
});
export const validFreeText = (q: z.infer<typeof FreeTextZ>, ids: Set<string>) =>
  q.ideas.length > 0 && q.need >= 1 && q.need <= q.ideas.length && q.cites.length > 0 && q.cites.every((c) => ids.has(c));
// Generic beats only; visual beats (like the chess board) are doc-specific and hand-authored.
const BeatZ = z.object({
  kind: z.enum(['say', 'reveal', 'check']),
  text: z.string(),                 // say: the line · reveal/check: the prompt
  answer: z.string(),               // reveal: the answer · otherwise ""
  choices: z.array(z.string()),     // check: 2-3 options · otherwise []
  correct: z.number(),              // check: index of the right option · otherwise 0
  cites: z.array(z.string()),
});
const TownZ = z.object({
  name: z.string(),
  blurb: z.string(),
  scenes: z.array(z.object({
    npc: z.string(), concept: z.string(), clue: z.string(),
    beats: z.array(BeatZ),
  })),
  boss: z.object({
    name: z.string(), taunt: z.string(),
    questions: z.array(z.object({ concept: z.string(), prompt: z.string(), choices: z.array(z.string()), answer: z.number(), cites: z.array(z.string()) })),
  }),
});

const SYSTEM = `You write one town of a fantasy RPG that teaches a document. Use ONLY the passages given.
- Scenes: an NPC teaches one concept as 4-7 beats. ONE idea per beat, plain words, at most ~15 words.
  Mix kinds: "say" (a line), "reveal" (a question the player guesses before tapping to see the answer), "check" (2-3 option quick check).
  Put a reveal or check after every 2-3 says. Every beat cites the passage IDs that support it.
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
    const beats = (await groundBeats(s.beats, hits)).filter((b): b is Beat => b !== null);
    if (beats.length) scenes.push({ id: `t${i}-s${j}`, npc: s.npc, concept: s.concept, clue: s.clue, beats });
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
  // Finale: one written question on the trickiest concept, grounding-checked via its model answer.
  const ids = new Set(idx.chunks.map((c) => c.id));
  const hits: Hit[] = idx.chunks.map((chunk) => ({ chunk, parent: idx.parents.find((p) => p.id === chunk.parentId)!, score: 1 }));
  const f = await ask('strong', FreeTextZ,
    'Write one written exam question that tests the trickiest idea in these passages. Give 2-4 key ideas (label + words/phrases a correct answer would use), need = how many ideas pass, a one-sentence model answer, and the passage IDs it rests on. Use ONLY the passages.',
    idx.chunks.map((c) => `[${c.id}] ${c.text}`).join('\n\n'));
  const fOk = validFreeText(f, ids) && (await checkGrounding([{ text: f.model, cites: f.cites }], hits))[0];
  const finalBoss: Boss = {
    name: 'The Final Examiner', taunt: 'All of it, at once.', questions: towns.flatMap((t) => t.boss.questions.slice(0, 2)),
    ...(fOk ? { finale: { ...f, id: 'finale' } } : {}),
  };
  return { title: `The Realm of ${docTitle}`, docTitle, towns, finalBoss };
}
