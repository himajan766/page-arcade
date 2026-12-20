// Demo game-show pack for the rules-of-chess doc. Hand-written to the generator's format (no API calls);
// replace with `generateShow` output once the live pipeline has been run. Concept ids match the quest pack so mastery is shared.
import type { Beat, ShowPack } from '../types';
import { lessons } from './chessLessons';

const H = 'Rex Ranko';
const A = 'Dot';
const B = 'Moss';

// Rivals chime in: a wrong guess from Dot (uncited, marked as a guess) right before the host's cited answer.
const GUESSES: Record<string, { before: number; beat: Beat }[]> = {
  'seg-setup': [{ before: 1, beat: { kind: 'say', speaker: A, text: 'The queen can start wherever she likes, right?', cites: [], guess: true } }],
  'seg-moves': [{ before: 6, beat: { kind: 'say', speaker: A, text: 'The horse can only move forward!', cites: [], guess: true } }],
  'seg-pawns': [{ before: 1, beat: { kind: 'say', speaker: A, text: 'Pawns capture straight ahead, easy.', cites: [], guess: true } }],
  'seg-special': [{ before: 4, beat: { kind: 'say', speaker: A, text: 'Ooh, can I save en passant for later?', cites: [], guess: true } }],
  'seg-endings': [{ before: 3, beat: { kind: 'say', speaker: A, text: 'No moves left means I lose, right?', cites: [], guess: true } }],
};

// Host voices the shared lessons; Moss gets the "reveal" beats; Dot's guesses are slotted in.
function hosted(concepts: string[], seg: string): Beat[] {
  const out: Beat[] = concepts.flatMap((c) => lessons[c]).map((b) => ({ ...b, speaker: b.kind === 'reveal' ? B : H }));
  for (const g of [...(GUESSES[seg] ?? [])].sort((x, y) => y.before - x.before)) out.splice(g.before, 0, g.beat);
  return out;
}

export const chessShow: ShowPack = {
  title: 'Check, Please!',
  docTitle: 'The Rules of Chess',
  host: H,
  rivals: [
    { name: A, vibe: 'Speed-buzzer, regrets later', accuracy: 0.6, speedMs: 2600 },
    { name: B, vibe: 'Slow, smug, usually right', accuracy: 0.85, speedMs: 5200 },
  ],
  segments: [
    {
      id: 'seg-board', concept: 'board', title: 'Setting the Stage',
      beats: hosted(['board'], 'seg-board'),
      warmup: { id: 'w-board', concept: 'board', prompt: 'Which corner square should be light?', choices: ['Left, nearest you', 'Right, nearest you', 'Doesn\u2019t matter', 'Far right'], answer: 1, cites: ['s0.c0'] },
    },
    {
      id: 'seg-setup', concept: 'setup', title: 'Places, Everyone',
      beats: hosted(['setup'], 'seg-setup'),
      warmup: { id: 'w-setup', concept: 'setup', prompt: 'Where do the rooks start?', choices: ['In the corners', 'Beside the king', 'In front of the pawns', 'In the centre'], answer: 0, cites: ['s0.c1'] },
    },
    {
      id: 'seg-moves', concept: 'minors', title: 'Who Moves How',
      beats: hosted(['royals', 'minors'], 'seg-moves'),
      warmup: { id: 'w-moves', concept: 'minors', prompt: 'Which piece can jump?', choices: ['Bishop', 'Queen', 'Knight', 'King'], answer: 2, cites: ['s1.c1'] },
    },
    {
      id: 'seg-pawns', concept: 'pawns', title: 'Pawn Stars',
      beats: hosted(['pawns', 'promotion'], 'seg-pawns'),
      warmup: { id: 'w-pawns', concept: 'pawns', prompt: 'How does a pawn capture?', choices: ['Straight ahead', 'Diagonally forward', 'Sideways', 'Backwards'], answer: 1, cites: ['s1.c2'] },
    },
    {
      id: 'seg-special', concept: 'castling', title: 'The Weird Rules Round',
      beats: hosted(['castling', 'enpassant'], 'seg-special'),
      warmup: { id: 'w-special', concept: 'enpassant', prompt: 'When must en passant be played?', choices: ['Any time', 'Immediately on the next move', 'Within three moves', 'Endgame only'], answer: 1, cites: ['s3.c1'] },
    },
    {
      id: 'seg-endings', concept: 'draws', title: 'How It Ends',
      beats: hosted(['check', 'draws'], 'seg-endings'),
      warmup: { id: 'w-endings', concept: 'draws', prompt: 'No legal moves, not in check. Result?', choices: ['Loss', 'Win', 'Stalemate (draw)', 'Replay the move'], answer: 2, cites: ['s5.c0'] },
    },
  ],
  rounds: [
    {
      name: 'Round 1 · Opening Moves',
      questions: [
        { id: 'r1a', concept: 'board', prompt: 'How many squares on a chessboard?', choices: ['48', '64', '81', '100'], answer: 1, cites: ['s0.c0'] },
        { id: 'r1b', concept: 'setup', prompt: 'Who moves first?', choices: ['Black', 'White', 'Coin toss', 'Youngest'], answer: 1, cites: ['s6.c0'] },
        { id: 'r1c', concept: 'royals', prompt: 'How far can a king move?', choices: ['One square', 'Two squares', 'Any distance', 'L-shape'], answer: 0, cites: ['s1.c0'] },
        { id: 'r1d', concept: 'pawns', prompt: 'A pawn\u2019s first move can be up to\u2026', choices: ['One square', 'Two squares', 'Three squares', 'Any distance'], answer: 1, cites: ['s1.c2'] },
        { id: 'r1e', concept: 'capture', prompt: 'Is capturing compulsory?', choices: ['Yes', 'No', 'Only pawns', 'Only in check'], answer: 1, cites: ['s2.c0'] },
      ],
    },
    {
      name: 'Round 2 · Double Trouble',
      questions: [
        { id: 'r2a', concept: 'castling', prompt: 'In castling, where does the rook go?', choices: ['The corner', 'The square the king crossed', 'Next to the queen', 'Anywhere'], answer: 1, cites: ['s3.c0'] },
        { id: 'r2b', concept: 'promotion', prompt: 'A promoted pawn can NOT become a\u2026', choices: ['Queen', 'Knight', 'King', 'Bishop'], answer: 2, cites: ['s3.c1'] },
        { id: 'r2c', concept: 'check', prompt: 'Which is NOT a way out of check?', choices: ['Move the king', 'Block', 'Capture the attacker', 'Pass'], answer: 3, cites: ['s4.c0', 's6.c0'] },
        { id: 'r2d', concept: 'draws', prompt: 'How many repetitions make a draw?', choices: ['Two', 'Three', 'Four', 'Fifty'], answer: 1, cites: ['s5.c0'] },
        { id: 'r2e', concept: 'minors', prompt: 'Why does a bishop keep one colour?', choices: ['Moves only diagonally', 'Can\u2019t capture', 'Moves one square', 'Rule says so'], answer: 0, cites: ['s1.c1'] },
      ],
    },
  ],
  final: {
    category: 'Endgames',
    question: {
      id: 'fin', concept: 'draws', cites: ['s5.c0'], need: 2,
      prompt: 'Besides stalemate, name two ways a game of chess can end in a draw.',
      ideas: [
        { label: 'Both players agree', any: ['agree', 'agreement', 'agreed', 'offer'] },
        { label: 'Same position three times', any: ['three times', '3 times', 'threefold', 'repetition', 'repeated', 'repeat'] },
        { label: 'Fifty moves with no pawn move or capture', any: ['fifty', '50'] },
        { label: 'Not enough pieces to checkmate', any: ['enough pieces', 'insufficient', 'king against king', 'king vs king', 'only kings', 'just kings', 'two kings'] },
      ],
      model: 'By agreement; when the same position repeats three times; after fifty moves each with no pawn move or capture; or when neither side has enough pieces to checkmate (like king against king).',
    },
  },
};
