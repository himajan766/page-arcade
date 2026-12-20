import { describe, it, expect } from 'vitest';
import { gradeOffline } from './grade';
import { chessShow } from './demo/chessShow';
import { chessQuest } from './demo/chessQuest';

describe('offline free-text grading', () => {
  const draws = chessShow.final.question;
  const castle = chessQuest.finalBoss.finale!;
  it('passes when enough key ideas are named', () => {
    expect(gradeOffline('If both players agree, or the same position happens three times', draws).ok).toBe(true);
    expect(gradeOffline('King goes 2 squares and the rook jumps over next to the king', castle).ok).toBe(true);
  });
  it('fails and lists what is missing', () => {
    const g = gradeOffline('when you agree', draws);
    expect(g.ok).toBe(false);
    expect(g.missed).toContain('Fifty moves with no pawn move or capture');
    expect(gradeOffline('the king moves two squares', castle).ok).toBe(false);
  });
  it('does not match inside other words', () => {
    expect(gradeOffline('disagree loudly', draws).hit).not.toContain('Both players agree');
  });
});
