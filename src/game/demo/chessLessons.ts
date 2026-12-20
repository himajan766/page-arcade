// The chess demo's lessons, broken into one-idea beats with a live board wherever a picture beats words.
// Shared by the quest (NPCs say them) and the game show (the host says them). Every beat cites real chunk IDs.
import type { Beat } from '../types';
import { START, moves, type Position } from '../chess';

const only = (keys: string[]): Position => Object.fromEntries(keys.map((k) => [k, START[k]]));
const BACK_RANKS = (files: string) => files.split('').flatMap((f) => [f + '1', f + '8']);

export const lessons: Record<string, Beat[]> = {
  board: [
    { kind: 'say', text: 'Chess is played on a board of 64 squares.', cites: ['s0.c0'] },
    { kind: 'board', text: '8 rows, 8 columns, light and dark in turn.', cites: ['s0.c0'], position: {} },
    { kind: 'reveal', prompt: 'Which corner square should be light?', answer: 'The one on your right, nearest you.', cites: ['s0.c0'] },
    { kind: 'say', text: 'Two players: one plays white, one plays black.', cites: ['s0.c0'] },
  ],

  setup: [
    {
      kind: 'steps', cites: ['s0.c1'],
      frames: [
        { text: 'Each side gets 16 pieces. Let\u2019s set them up.', position: {} },
        { text: 'Rooks go in the corners.', position: only(BACK_RANKS('ah')), highlight: ['a1', 'h1', 'a8', 'h8'] },
        { text: 'Knights stand next to them.', position: only(BACK_RANKS('abgh')), highlight: ['b1', 'g1', 'b8', 'g8'] },
        { text: 'Then the bishops.', position: only(BACK_RANKS('abcfgh')), highlight: ['c1', 'f1', 'c8', 'f8'] },
        { text: 'The queen goes on her own colour: white queen on a light square.', position: only(BACK_RANKS('abcdfgh')), highlight: ['d1', 'd8'] },
        { text: 'The king takes the last middle square.', position: only(BACK_RANKS('abcdefgh')), highlight: ['e1', 'e8'] },
        { text: 'Pawns fill the row in front. Ready!', position: START, highlight: ['a2', 'b2', 'c2', 'd2', 'e2', 'f2', 'g2', 'h2', 'a7', 'b7', 'c7', 'd7', 'e7', 'f7', 'g7', 'h7'] },
      ],
    },
    { kind: 'check', prompt: 'Where does the queen start?', choices: ['In a corner', 'On her own colour', 'Next to the rooks'], answer: 1, cites: ['s0.c1'] },
    { kind: 'say', text: 'White always moves first. Then you take turns.', cites: ['s6.c0'] },
    { kind: 'say', text: 'You can\u2019t skip a turn.', cites: ['s6.c0'] },
  ],

  royals: [
    { kind: 'board', text: 'The king moves one square, in any direction.', cites: ['s1.c0'], position: { e4: 'K' }, task: { type: 'find', from: 'e4' } },
    { kind: 'say', text: 'He may never step onto a square where he\u2019d be attacked.', cites: ['s1.c0'] },
    { kind: 'board', text: 'The queen goes any distance in a straight line: across, up, or diagonal.', cites: ['s1.c0'], position: { d4: 'Q' }, task: { type: 'tapOne', from: 'd4' } },
    { kind: 'board', text: 'But she can\u2019t jump. Her own pawn on d6 blocks the way.', cites: ['s1.c0'], position: { d4: 'Q', d6: 'P' }, highlight: moves({ d4: 'Q', d6: 'P' }, 'd4') },
  ],

  minors: [
    { kind: 'board', text: 'The rook goes straight: across or up and down.', cites: ['s1.c0'], position: { d4: 'R' }, task: { type: 'tapOne', from: 'd4' } },
    { kind: 'board', text: 'The bishop goes diagonally, so it stays on one colour all game.', cites: ['s1.c1'], position: { c1: 'B' }, highlight: moves({ c1: 'B' }, 'c1') },
    { kind: 'board', text: 'The knight moves in an L: two squares one way, then one to the side.', cites: ['s1.c1'], position: { e4: 'N' }, task: { type: 'find', from: 'e4' } },
    { kind: 'board', text: 'It\u2019s the only piece that can jump over others.', cites: ['s1.c1'], position: START, highlight: [...moves(START, 'b1'), ...moves(START, 'g1')] },
  ],

  pawns: [
    { kind: 'board', text: 'A pawn moves forward. On its first move it may go one or two squares.', cites: ['s1.c2'], position: { e2: 'P' }, task: { type: 'find', from: 'e2' } },
    { kind: 'board', text: 'Pawns capture differently: one square diagonally forward.', cites: ['s1.c2'], position: { e4: 'P', e5: 'p', d5: 'p', f5: 'n' }, task: { type: 'find', from: 'e4' } },
    { kind: 'check', prompt: 'The black pawn on e5 is straight ahead. Can white capture it?', choices: ['Yes', 'No, pawns capture diagonally'], answer: 1, cites: ['s1.c2'] },
  ],

  capture: [
    {
      kind: 'steps', cites: ['s2.c0'],
      frames: [
        { text: 'To capture, move onto a square with an enemy piece.', position: { a1: 'R', a5: 'n' }, highlight: ['a5'] },
        { text: 'The enemy piece is removed from the board.', position: { a5: 'R' }, highlight: ['a5'] },
      ],
    },
    { kind: 'reveal', prompt: 'If you can capture, do you have to?', answer: 'No. It\u2019s always your choice.', cites: ['s2.c0'] },
    { kind: 'say', text: 'You can never capture your own pieces.', cites: ['s2.c0'] },
  ],

  castling: [
    {
      kind: 'steps', cites: ['s3.c0'],
      frames: [
        { text: 'Castling moves the king and a rook together.', position: { e1: 'K', h1: 'R' }, highlight: ['e1', 'h1'] },
        { text: 'The king steps two squares toward the rook\u2026', position: { g1: 'K', h1: 'R' }, highlight: ['g1'] },
        { text: '\u2026and the rook hops over to the square the king crossed.', position: { g1: 'K', f1: 'R' }, highlight: ['f1'] },
      ],
    },
    { kind: 'say', text: 'Only if neither piece has moved yet and the squares between are empty.', cites: ['s3.c0'] },
    { kind: 'say', text: 'And not if the king is in check, would pass through an attack, or would land in check.', cites: ['s3.c0'] },
  ],

  enpassant: [
    {
      kind: 'steps', cites: ['s3.c1'],
      frames: [
        { text: 'Your pawn is on e5.', position: { e5: 'P', d7: 'p' }, highlight: ['e5'] },
        { text: 'Black\u2019s pawn jumps two squares and lands right beside yours.', position: { e5: 'P', d5: 'p' }, highlight: ['d5'] },
        { text: 'You may capture it as if it had moved only one square. That\u2019s en passant.', position: { d6: 'P' }, highlight: ['d6'] },
      ],
    },
    { kind: 'say', text: 'Only on your very next move. Wait, and the chance is gone.', cites: ['s3.c1'] },
  ],

  promotion: [
    {
      kind: 'steps', cites: ['s3.c1'],
      frames: [
        { text: 'A pawn that reaches the far side of the board\u2026', position: { e7: 'P' }, highlight: ['e8'] },
        { text: '\u2026must become a queen, rook, bishop or knight. Most pick a queen.', position: { e8: 'Q' }, highlight: ['e8'] },
      ],
    },
    { kind: 'check', prompt: 'Can a pawn become a king?', choices: ['Yes', 'No'], answer: 1, cites: ['s3.c1'] },
  ],

  check: [
    { kind: 'board', text: 'When a king is attacked, it\u2019s in check. Here the white rook attacks the black king.', cites: ['s4.c0'], position: { e8: 'k', e1: 'R', a1: 'K' }, highlight: ['e2', 'e3', 'e4', 'e5', 'e6', 'e7', 'e8'] },
    { kind: 'reveal', prompt: 'What are the 3 ways out of check?', answer: 'Move the king, block the attack, or capture the attacker.', cites: ['s4.c0'] },
    { kind: 'board', text: 'In check with no way out? That\u2019s checkmate, and the game is over.', cites: ['s4.c0'], position: { g8: 'k', f7: 'p', g7: 'p', h7: 'p', e8: 'R', g1: 'K' }, task: { type: 'pick', prompt: 'Tap the piece giving checkmate', answer: ['e8'] } },
  ],

  draws: [
    { kind: 'board', text: 'Black to move. The king isn\u2019t in check, but has no legal move. That\u2019s stalemate: a draw.', cites: ['s5.c0'], position: { a8: 'k', b6: 'Q', c7: 'K' }, highlight: ['a7', 'b8', 'b7'] },
    { kind: 'check', prompt: 'No legal moves, and NOT in check. What is it?', choices: ['Checkmate', 'Stalemate (draw)'], answer: 1, cites: ['s5.c0'] },
    { kind: 'say', text: 'Players can also simply agree to a draw.', cites: ['s5.c0'] },
    { kind: 'say', text: 'Same position three times? Draw. Fifty moves each with no capture or pawn move? Draw.', cites: ['s5.c0'] },
    { kind: 'say', text: 'And if nobody has enough pieces to checkmate, like king against king, it\u2019s a draw.', cites: ['s5.c0'] },
  ],
};
