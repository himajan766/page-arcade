// Turn an indexed doc into a ShowPack: one banter segment per concept, two buzzer rounds, and a final question.
// Every cited line is grounding-checked; "guess" lines (a rival being wrong) must be followed by a cited correction.
// Not yet run live; the demo pack in demo/chessShow.ts follows the same format.
import { z } from 'zod';
import { ask } from '../rag/llm';
import { buildConceptMap, learningOrder, checkGrounding } from '../rag/grounded';
import type { DocIndex, Hit } from '../rag/index';
import type { ShowPack, Question, Segment } from './types';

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
    lines: z.array(z.object({ speaker: z.string(), text: z.string(), cites: z.array(z.string()), guess: z.boolean() })),
    warmup: QuestionZ,
  })),
  rounds: z.array(z.object({ name: z.string(), questions: z.array(QuestionZ) })),
  final: z.object({ category: z.string(), question: QuestionZ }),
});

const SYSTEM = `You write a TV quiz show that teaches a document. Use ONLY the passages given.
Cast: host ${HOST}; contestants ${RIVALS[0].name} (${RIVALS[0].vibe}) and ${RIVALS[1].name} (${RIVALS[1].vibe}).
- One segment per concept, 3-6 lines of banter. Factual lines cite the passage IDs that support them (guess=false).
  A contestant may make a funny WRONG guess (guess=true, no cites), and the very next line must correct it with cites.
  End each segment with a warm-up multiple-choice question.
- Two rounds of 5 multiple-choice questions (round 2 harder), 4 choices, answer = index of the correct one, with cites.
- One final question for wagering, on the trickiest detail.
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
    const factual = seg.lines.filter((l) => !l.guess);
    const ok = await checkGrounding(factual, hits);
    const passed = new Set(factual.filter((_, k) => ok[k]));
    // Keep guesses only when the next line is a kept correction.
    const lines = seg.lines.filter((l, k) => (l.guess ? passed.has(seg.lines[k + 1]) : passed.has(l)));
    if (!lines.length) continue;
    segments.push({ id: `seg${i}`, concept: seg.concept, title: seg.title, lines, warmup: { ...seg.warmup, id: `w${i}` } });
  }

  const withId = (q: z.infer<typeof QuestionZ>, id: string): Question => ({ ...q, id });
  return {
    title: s.title, docTitle, host: HOST, rivals: RIVALS, segments,
    rounds: s.rounds.map((r, ri) => ({ name: r.name, questions: r.questions.filter(validQ).map((q, qi) => withId(q, `r${ri}q${qi}`)) })),
    final: { category: s.final.category, question: withId(s.final.question, 'final') },
  };
}
