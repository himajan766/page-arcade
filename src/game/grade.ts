// Free-text grading. With a key, Claude Haiku grades against the cited passages; without one, the key ideas are matched by keyword.
import { z } from 'zod';
import { ask, hasKey } from '../rag/llm';
import type { FreeText, SourceChunk } from './types';

export interface Grade {
  ok: boolean;
  hit: string[];     // idea labels the answer got
  missed: string[];
  feedback?: string; // one line from the model
  by: 'claude' | 'offline';
}

const norm = (t: string) => t.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ');

export function gradeOffline(answer: string, q: FreeText): Grade {
  const a = ` ${norm(answer)} `;
  const hit = q.ideas.filter((i) => i.any.some((w) => a.includes(` ${norm(w).trim()}`)));
  return finish(q, hit.map((i) => i.label), 'offline');
}

function finish(q: FreeText, hit: string[], by: Grade['by'], feedback?: string): Grade {
  const missed = q.ideas.map((i) => i.label).filter((l) => !hit.includes(l));
  return { ok: hit.length >= (q.need ?? q.ideas.length), hit, missed, feedback, by };
}

const Verdict = z.object({ hit: z.array(z.string()), feedback: z.string() });

export async function grade(answer: string, q: FreeText, sources: Map<string, SourceChunk>): Promise<Grade> {
  if (!answer.trim()) return finish(q, [], 'offline');
  if (!hasKey()) return gradeOffline(answer, q);
  const passage = q.cites.map((id) => sources.get(id)?.text ?? '').join('\n');
  const v = await ask(
    'cheap',
    Verdict,
    'Grade a learner\'s written answer using ONLY the passage. For each key idea, include its exact label in "hit" if the answer states it correctly (any wording; ignore spelling). An idea stated wrongly is not hit. "feedback": one short, kind sentence.',
    `PASSAGE:\n${passage}\n\nQUESTION: ${q.prompt}\n\nKEY IDEAS:\n${q.ideas.map((i) => `- ${i.label}`).join('\n')}\n\nANSWER: ${answer}`,
  );
  const labels = new Set(q.ideas.map((i) => i.label));
  return finish(q, v.hit.filter((l) => labels.has(l)), 'claude', v.feedback);
}
