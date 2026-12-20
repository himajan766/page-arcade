// Demo game-show pack for the rules-of-chess doc. Hand-written to the generator's format (no API calls);
// replace with `generateShow` output once the live pipeline has been run. Concept ids match the quest pack so mastery is shared.
import type { ShowPack } from '../types';

const H = 'Rex Ranko';
const A = 'Dot';
const B = 'Moss';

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
      lines: [
        { speaker: H, text: 'Good evening! Tonight\u2019s arena: a board of 64 squares, eight by eight, light and dark.', cites: ['s0.c0'] },
        { speaker: A, text: 'Easy. Any way up is fine, right?', cites: [], guess: true },
        { speaker: B, text: 'Wrong, Dot. A light square goes in each player\u2019s right-hand corner.', cites: ['s0.c0'] },
        { speaker: H, text: 'And each side gets sixteen pieces: king, queen, two rooks, two bishops, two knights, eight pawns.', cites: ['s0.c0'] },
        { speaker: H, text: 'White always moves first, turns alternate, and nobody may pass.', cites: ['s6.c0'] },
      ],
      warmup: { id: 'w-board', concept: 'board', prompt: 'Which corner square should be light?', choices: ['Left, nearest you', 'Right, nearest you', 'Doesn\u2019t matter', 'Far right'], answer: 1, cites: ['s0.c0'] },
    },
    {
      id: 'seg-setup', concept: 'setup', title: 'Places, Everyone',
      lines: [
        { speaker: H, text: 'Rooks in the corners, knights beside them, then bishops.', cites: ['s0.c1'] },
        { speaker: A, text: 'And the queen goes\u2026 wherever she likes?', cites: [], guess: true },
        { speaker: B, text: 'On the square of her own colour. The king takes the central square left over.', cites: ['s0.c1'] },
        { speaker: H, text: 'Pawns fill the row in front. That\u2019s your opening line-up!', cites: ['s0.c1'] },
      ],
      warmup: { id: 'w-setup', concept: 'setup', prompt: 'Where do the rooks start?', choices: ['In the corners', 'Beside the king', 'In front of the pawns', 'In the centre'], answer: 0, cites: ['s0.c1'] },
    },
    {
      id: 'seg-moves', concept: 'minors', title: 'Who Moves How',
      lines: [
        { speaker: H, text: 'The king: one square, any direction, never into attack.', cites: ['s1.c0'] },
        { speaker: H, text: 'The queen: any distance in a straight line, across, up or diagonal, no jumping.', cites: ['s1.c0'] },
        { speaker: B, text: 'Rooks go straight. Bishops go diagonal, so they never change colour.', cites: ['s1.c0', 's1.c1'] },
        { speaker: A, text: 'And the horse does the L thing! Two, then one sideways!', cites: ['s1.c1'] },
        { speaker: H, text: 'Correct, and the knight is the only piece that can jump over others.', cites: ['s1.c1'] },
      ],
      warmup: { id: 'w-moves', concept: 'minors', prompt: 'Which piece can jump?', choices: ['Bishop', 'Queen', 'Knight', 'King'], answer: 2, cites: ['s1.c1'] },
    },
    {
      id: 'seg-pawns', concept: 'pawns', title: 'Pawn Stars',
      lines: [
        { speaker: H, text: 'Pawns step forward one square; on the first move, they may go two.', cites: ['s1.c2'] },
        { speaker: A, text: 'And they capture straight ahead!', cites: [], guess: true },
        { speaker: B, text: 'Diagonally forward, Dot. One square.', cites: ['s1.c2'] },
        { speaker: H, text: 'And reach the far side? Promotion: queen, rook, bishop or knight. Most pick a queen.', cites: ['s3.c1'] },
      ],
      warmup: { id: 'w-pawns', concept: 'pawns', prompt: 'How does a pawn capture?', choices: ['Straight ahead', 'Diagonally forward', 'Sideways', 'Backwards'], answer: 1, cites: ['s1.c2'] },
    },
    {
      id: 'seg-special', concept: 'castling', title: 'The Weird Rules Round',
      lines: [
        { speaker: H, text: 'Castling: the king moves two squares toward a rook, and the rook jumps to the square the king crossed.', cites: ['s3.c0'] },
        { speaker: B, text: 'Only if neither has moved, the path is clear, and the king isn\u2019t in, through or into check.', cites: ['s3.c0'] },
        { speaker: H, text: 'En passant: a pawn that leaps two and lands beside yours can be taken as if it moved one.', cites: ['s3.c1'] },
        { speaker: A, text: 'Ooh, can I save that for later?', cites: [], guess: true },
        { speaker: H, text: 'No! Next move only, or the right is lost.', cites: ['s3.c1'] },
      ],
      warmup: { id: 'w-special', concept: 'enpassant', prompt: 'When must en passant be played?', choices: ['Any time', 'Immediately on the next move', 'Within three moves', 'Endgame only'], answer: 1, cites: ['s3.c1'] },
    },
    {
      id: 'seg-endings', concept: 'draws', title: 'How It Ends',
      lines: [
        { speaker: H, text: 'A king under attack is in check: move it, block, or capture the attacker.', cites: ['s4.c0'] },
        { speaker: H, text: 'No escape from check? Checkmate, and the game is won.', cites: ['s4.c0'] },
        { speaker: A, text: 'And if I can\u2019t move at all, I lose?', cites: [], guess: true },
        { speaker: B, text: 'If you\u2019re not in check, it\u2019s stalemate. A draw.', cites: ['s5.c0'] },
        { speaker: H, text: 'Also draws: agreement, threefold repetition, fifty moves without a pawn move or capture, or not enough pieces to mate.', cites: ['s5.c0'] },
      ],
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
    question: { id: 'fin', concept: 'draws', prompt: 'How many consecutive moves by each side, with no pawn move or capture, end the game in a draw?', choices: ['Twenty', 'Thirty', 'Fifty', 'One hundred'], answer: 2, cites: ['s5.c0'] },
  },
};
