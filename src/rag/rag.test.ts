import { readFileSync } from 'node:fs';
import { describe, it, expect, beforeAll } from 'vitest';
import { chunkMarkdown } from './chunk';
import { buildIndex, search, type DocIndex } from './index';

const md = readFileSync('docs/rules-of-chess.md', 'utf8');

describe('chunking', () => {
  it('keeps the heading path and links children to parents', () => {
    const { parents, chunks } = chunkMarkdown(md);
    expect(parents.map((p) => p.section)).toContain('The Rules of Chess > Special Moves');
    for (const c of chunks) expect(parents.some((p) => p.id === c.parentId)).toBe(true);
  });
});

describe('hybrid search on the chess doc', () => {
  let idx: DocIndex;
  beforeAll(async () => { idx = await buildIndex(md); }, 120_000);

  // Paraphrased questions a player might ask, and the section that should answer each.
  const cases: [string, string][] = [
    ['which piece can hop over others?', 'How the Pieces Move'],
    ['what happens when a pawn gets to the last row?', 'Special Moves'],
    ['en passant', 'Special Moves'],
    ['no legal moves but not in check', 'Draws'],
    ['who goes first?', 'Who Moves First'],
    ['how many squares on the board', 'The Board and Setup'],
  ];
  it.each(cases)('"%s" → %s', async (q, section) => {
    const [top] = await search(idx, q, 3);
    expect(top.chunk.section).toContain(section);
  });
});
