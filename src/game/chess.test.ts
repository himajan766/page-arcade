import { describe, it, expect } from 'vitest';
import { moves, START } from './chess';

const set = (a: string[]) => new Set(a);

describe('moves', () => {
  it('knight in the centre has 8 squares', () => expect(moves({ e4: 'N' }, 'e4')).toHaveLength(8));
  it('knight jumps over the start-position pawns', () => expect(set(moves(START, 'b1'))).toEqual(set(['a3', 'c3'])));
  it('king has 8 squares in the centre', () => expect(moves({ e4: 'K' }, 'e4')).toHaveLength(8));
  it('queen is blocked by her own piece', () => {
    const m = moves({ d4: 'Q', d6: 'P' }, 'd4');
    expect(m).toContain('d5');
    expect(m).not.toContain('d6');
    expect(m).not.toContain('d7');
  });
  it('pawn goes one or two from its start square', () => expect(set(moves({ e2: 'P' }, 'e2'))).toEqual(set(['e3', 'e4'])));
  it('pawn captures diagonally and is blocked ahead', () =>
    expect(set(moves({ e4: 'P', e5: 'p', d5: 'p', f5: 'n' }, 'e4'))).toEqual(set(['d5', 'f5'])));
  it('bishop stays on its colour', () => {
    for (const s of moves({ c1: 'B' }, 'c1')) expect(('abcdefgh'.indexOf(s[0]) + Number(s[1])) % 2).toBe(1); // same colour as c1 (2 + 1 is odd)
  });
});
