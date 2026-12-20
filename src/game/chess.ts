// Tiny chess helpers for the demo's interactive boards. Positions map squares ("e4") to pieces:
// uppercase = white, lowercase = black (K Q R B N P). No check detection: demo positions are chosen to be clear.
export type Position = Record<string, string>;

export const FILES = 'abcdefgh';
export const sq = (f: number, r: number) => (f >= 0 && f < 8 && r >= 0 && r < 8 ? FILES[f] + (r + 1) : null);
const at = (s: string) => [FILES.indexOf(s[0]), Number(s[1]) - 1] as const;
const isWhite = (p: string) => p === p.toUpperCase();

const DIRS: Record<string, [number, number][]> = {
  R: [[1, 0], [-1, 0], [0, 1], [0, -1]],
  B: [[1, 1], [1, -1], [-1, 1], [-1, -1]],
  N: [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]],
};
DIRS.Q = [...DIRS.R, ...DIRS.B];
DIRS.K = DIRS.Q;

// Squares the piece on `from` can move to (including captures).
export function moves(pos: Position, from: string): string[] {
  const p = pos[from];
  if (!p) return [];
  const [f, r] = at(from);
  const kind = p.toUpperCase();
  const enemy = (s: string) => pos[s] !== undefined && isWhite(pos[s]) !== isWhite(p);
  const out: string[] = [];

  if (kind === 'P') {
    const d = isWhite(p) ? 1 : -1;
    const one = sq(f, r + d);
    if (one && !pos[one]) {
      out.push(one);
      const two = sq(f, r + 2 * d);
      if ((isWhite(p) ? r === 1 : r === 6) && two && !pos[two]) out.push(two);
    }
    for (const df of [-1, 1]) { const c = sq(f + df, r + d); if (c && enemy(c)) out.push(c); }
    return out;
  }

  const slide = kind === 'R' || kind === 'B' || kind === 'Q';
  for (const [df, dr] of DIRS[kind]) {
    for (let k = 1; k < 8; k++) {
      const s = sq(f + df * k, r + dr * k);
      if (!s) break;
      if (pos[s]) { if (enemy(s)) out.push(s); break; }
      out.push(s);
      if (!slide) break;
    }
  }
  return out;
}

export const GLYPH: Record<string, string> = {
  K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙',
  k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟',
};

export const START: Position = Object.fromEntries([
  ...'RNBQKBNR'.split('').map((p, i) => [FILES[i] + '1', p]),
  ...FILES.split('').map((f) => [f + '2', 'P']),
  ...FILES.split('').map((f) => [f + '7', 'p']),
  ...'rnbqkbnr'.split('').map((p, i) => [FILES[i] + '8', p]),
]);
