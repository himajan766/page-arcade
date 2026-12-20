// Turn an indexed doc into a ShowPack: one banter segment per concept, two buzzer rounds, and a final question.
// Every cited line is grounding-checked; "guess" lines (a rival being wrong) must be followed by a cited correction.
// Not yet run live; the demo pack in demo/chessShow.ts follows the same format.
import { z } from 'zod';
import { ask } from '../rag/llm';
import { buildConceptMap, learningOrder } from '../rag/grounded';
import { groundBeats, FreeTextZ, validFreeText } from './generateQuest';
import type { DocIndex, Hit } from '../rag/index';
import type { ShowPack, Question, Segment, Beat } from './types';

const HOST = 'Rex Ranko';
const RIVALS = [
  { name: 'Dot', vibe: 'Speed-buzzer, regrets later', accuracy: 0.6, speedMs: 2600 },
  { name: 'Moss', vibe: 'Slow, smug, usually right', accuracy: 0.85, speedMs: 5200 },
];

const QuestionZ = z.object({ concept: z.string(), prompt: z.string(), choices: z.array(z.string()), answer: z.number(), cites: z.array(z.string()) });
const ShowZ = z.object({
  title: z.string(),
  segments: z.array(z.object({
    concept: z.string(), title: z.string(),
    beats: z.array(z.object({
      speaker: z.string(), kind: z.enum(['say', 'reveal', 'check']), text: z.string(), answer: z.string(),
      choices: z.array(z.string()), correct: z.number(), cites: z.array(z.string()), guess: z.boolean(),
    })),
    warmup: QuestionZ,
  })),
  rounds: z.array(z.object({ name: z.string(), questions: z.array(QuestionZ) })),
  final: z.object({ category: z.string(), question: FreeTextZ }),
});

const SYSTEM = `You write a TV quiz show that teaches a document. Use ONLY the passages given.
Cast: host ${HOST}; contestants ${RIVALS[0].name} (${RIVALS[0].vibe}) and ${RIVALS[1].name} (${RIVALS[1].vibe}).
- One segment per concept, 4-7 beats. ONE idea per beat, plain words, at most ~15 words.
  Kinds: "say" (a line), "reveal" (a question to guess before the answer shows), "check" (2-3 option quick check). Put a reveal or check after every 2-3 says.
  Factual beats cite the passage IDs that support them (guess=false). A contestant may make a funny WRONG guess
  (kind "say", guess=true, no cites), and the very next beat must correct it with cites.
  End each segment with a warm-up multiple-choice question.
- Two rounds of 5 multiple-choice questions (round 2 harder), 4 choices, answer = index of the correct one, with cites.
- One final WRITTEN question for wagering, on the trickiest detail: 2-4 key ideas (label + words/phrases a correct answer would use), need = how many ideas pass, a model answer, cites.
- Never state a fact the cited passages do not support.`;

export async function generateShow(idx: DocIndex, docTitle: string): Promise<ShowPack> {
  const concepts = learningOrder(await buildConceptMap(idx));
  const ids = new Set(idx.chunks.map((c) => c.id));
  const hits: Hit[] = idx.chunks.map((chunk) => ({ chunk, parent: idx.parents.find((p) => p.id === chunk.parentId)!, score: 1 }));
  const passages = idx.chunks.map((c) => `[${c.id}] ${c.text}`).join('\n\n');
  const list = concepts.map((c) => `${c.id}: ${c.name} (${c.summary})`).join('\n');
  const s = await ask('strong', ShowZ, SYSTEM, `CONCEPTS:\n${list}\n\nPASSAGES:\n${passages}`);

  const validQ = (q: z.infer<typeof QuestionZ>) =>
    q.choices.length >= 2 && q.answer >= 0 && q.answer < q.choices.length && q.cites.length > 0 && q.cites.every((c) => ids.has(c));

  const segments: Segment[] = [];
  for (const [i, seg] of s.segments.entries()) {
    if (!validQ(seg.warmup)) continue;
    // Ground every factual beat; keep a guess only when the beat right after it survived.
    const grounded = await groundBeats(seg.beats, hits, (b) => (b as { speaker?: string }).speaker);
    const beats: Beat[] = [];
    seg.beats.forEach((b, k) => {
      if (b.guess) { if (grounded[k + 1] && !seg.beats[k + 1].guess) beats.push({ kind: 'say', speaker: b.speaker, text: b.text, cites: [], guess: true }); }
      else if (grounded[k]) beats.push(grounded[k]!);
    });
    if (!beats.length) continue;
    segments.push({ id: `seg${i}`, concept: seg.concept, title: seg.title, beats, warmup: { ...seg.warmup, id: `w${i}` } });
  }

  if (!validFreeText(s.final.question, ids)) throw new Error('Final question failed validation');
  const withId = (q: z.infer<typeof QuestionZ>, id: string): Question => ({ ...q, id });
  return {
    title: s.title, docTitle, host: HOST, rivals: RIVALS, segments,
    rounds: s.rounds.map((r, ri) => ({ name: r.name, questions: r.questions.filter(validQ).map((q, qi) => withId(q, `r${ri}q${qi}`)) })),
    final: { category: s.final.category, question: { ...s.final.question, id: 'final' } },
  };
}
