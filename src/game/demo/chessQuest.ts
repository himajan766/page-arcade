// Demo pack for the rules-of-chess doc. Hand-written to the generator's format so the demo needs no API calls;
// replace with `generateQuest` output once the live pipeline has been run. Every cite is a real chunk ID.
import type { QuestPack } from '../types';
import { lessons } from './chessLessons';

export const chessQuest: QuestPack = {
  title: 'The Sixty-Four Kingdoms',
  docTitle: 'The Rules of Chess',
  towns: [
    {
      id: 'board',
      name: 'Checker Hollow',
      blurb: 'Where every game begins.',
      scenes: [
        {
          id: 'board-1', npc: 'Mapwright Ilse', concept: 'board', clue: 'The 64 squares',
          beats: lessons.board,
        },
        {
          id: 'board-2', npc: 'Herald Tomas', concept: 'setup', clue: 'Battle lines',
          beats: lessons.setup,
        },
      ],
      boss: {
        name: 'The Crooked Board', taunt: 'Set me up wrong and I win before you start.',
        questions: [
          { id: 'b1', concept: 'board', prompt: 'How many squares are on the board?', choices: ['49', '64', '72', '100'], answer: 1, cites: ['s0.c0'] },
          { id: 'b2', concept: 'board', prompt: 'Which corner square should be light?', choices: ['Left-hand corner nearest you', 'Right-hand corner nearest you', 'Either', 'The far corners'], answer: 1, cites: ['s0.c0'] },
          { id: 'b3', concept: 'setup', prompt: 'Where does the queen start?', choices: ['On a corner', 'Next to the knights', 'On the square of her own colour', 'In front of the king'], answer: 2, cites: ['s0.c1'] },
          { id: 'b4', concept: 'setup', prompt: 'Who moves first?', choices: ['Black', 'White', 'Whoever wins a coin toss', 'The younger player'], answer: 1, cites: ['s6.c0'] },
        ],
      },
    },
    {
      id: 'moves',
      name: 'Movers\u2019 Market',
      blurb: 'Every piece walks its own way.',
      scenes: [
        {
          id: 'moves-1', npc: 'King Aldric, slightly nervous', concept: 'royals', clue: 'King & queen',
          beats: lessons.royals,
        },
        {
          id: 'moves-2', npc: 'Brother Bastion, a bishop', concept: 'minors', clue: 'Rook, bishop, knight',
          beats: lessons.minors,
        },
        {
          id: 'moves-3', npc: 'Pip the pawn', concept: 'pawns', clue: 'Pawn steps',
          beats: lessons.pawns,
        },
      ],
      boss: {
        name: 'The Leaping Steed', taunt: 'Catch me if you know how I move.',
        questions: [
          { id: 'm1', concept: 'minors', prompt: 'Which piece can jump over other pieces?', choices: ['Queen', 'Bishop', 'Knight', 'Rook'], answer: 2, cites: ['s1.c1'] },
          { id: 'm2', concept: 'royals', prompt: 'How far can the king move?', choices: ['One square, any direction', 'Two squares straight', 'Any distance diagonally', 'In an L shape'], answer: 0, cites: ['s1.c0'] },
          { id: 'm3', concept: 'minors', prompt: 'Why does a bishop stay on one colour?', choices: ['It moves only diagonally', 'It can\u2019t capture', 'It moves one square', 'Rules forbid switching'], answer: 0, cites: ['s1.c1'] },
          { id: 'm4', concept: 'pawns', prompt: 'How does a pawn capture?', choices: ['Straight forward', 'One square diagonally forward', 'Sideways', 'By jumping'], answer: 1, cites: ['s1.c2'] },
          { id: 'm5', concept: 'royals', prompt: 'Can the queen jump over pieces?', choices: ['Yes, always', 'Only when capturing', 'No', 'Only on her first move'], answer: 2, cites: ['s1.c0'] },
        ],
      },
    },
    {
      id: 'capture',
      name: 'Capture Keep',
      blurb: 'Land on a foe, and they\u2019re gone.',
      scenes: [
        {
          id: 'capture-1', npc: 'Warden Grell', concept: 'capture', clue: 'Taking pieces',
          beats: lessons.capture,
        },
      ],
      boss: {
        name: 'Warden Grell, unmasked', taunt: 'You must take every piece you can! ...Right?',
        questions: [
          { id: 'c1', concept: 'capture', prompt: 'Is capturing compulsory?', choices: ['Yes', 'No', 'Only for pawns', 'Only when in check'], answer: 1, cites: ['s2.c0'] },
          { id: 'c2', concept: 'capture', prompt: 'What happens to a captured piece?', choices: ['It swaps sides', 'It is removed from the board', 'It goes back to its start square', 'It becomes a pawn'], answer: 1, cites: ['s2.c0'] },
          { id: 'c3', concept: 'capture', prompt: 'Can you capture your own piece?', choices: ['Yes', 'Only a pawn', 'Never', 'Once per game'], answer: 2, cites: ['s2.c0'] },
        ],
      },
    },
    {
      id: 'special',
      name: 'The Odd Abbey',
      blurb: 'Three strange rites live here.',
      scenes: [
        {
          id: 'special-1', npc: 'Abbess Castella', concept: 'castling', clue: 'Castling',
          beats: lessons.castling,
        },
        {
          id: 'special-2', npc: 'Novice Passant', concept: 'enpassant', clue: 'En passant',
          beats: lessons.enpassant,
        },
        {
          id: 'special-3', npc: 'Pip the pawn, all grown up', concept: 'promotion', clue: 'Promotion',
          beats: lessons.promotion,
        },
      ],
      boss: {
        name: 'The Abbey Riddler', taunt: 'Three rites. Three ways to stumble.',
        questions: [
          { id: 's1', concept: 'castling', prompt: 'When castling, how far does the king move?', choices: ['One square', 'Two squares toward a rook', 'To the corner', 'Three squares'], answer: 1, cites: ['s3.c0'] },
          { id: 's2', concept: 'castling', prompt: 'Which stops castling?', choices: ['The rook has already moved', 'It is move ten', 'A pawn is on the board', 'Your queen is captured'], answer: 0, cites: ['s3.c0'] },
          { id: 's3', concept: 'enpassant', prompt: 'When must en passant be played?', choices: ['Any time later', 'Immediately on the next move', 'Within three moves', 'Only in the endgame'], answer: 1, cites: ['s3.c1'] },
          { id: 's4', concept: 'promotion', prompt: 'A pawn reaching the far side may NOT become a\u2026', choices: ['Queen', 'Knight', 'King', 'Rook'], answer: 2, cites: ['s3.c1'] },
        ],
      },
    },
    {
      id: 'endgame',
      name: 'Citadel of Endings',
      blurb: 'How games are won, or not.',
      scenes: [
        {
          id: 'endgame-1', npc: 'General Mate', concept: 'check', clue: 'Check & checkmate',
          beats: lessons.check,
        },
        {
          id: 'endgame-2', npc: 'The Twin Envoys', concept: 'draws', clue: 'Draws',
          beats: lessons.draws,
        },
      ],
      boss: {
        name: 'The Stalemate Specter', taunt: 'Win, lose\u2026 or neither?',
        questions: [
          { id: 'e1', concept: 'draws', prompt: 'No legal moves, but not in check. What is it?', choices: ['Checkmate', 'Stalemate', 'Check', 'A loss'], answer: 1, cites: ['s5.c0'] },
          { id: 'e2', concept: 'check', prompt: 'Which is NOT a way out of check?', choices: ['Move the king', 'Block the attack', 'Capture the attacker', 'Pass your turn'], answer: 3, cites: ['s4.c0', 's6.c0'] },
          { id: 'e3', concept: 'draws', prompt: 'How many repetitions of a position make a draw?', choices: ['Two', 'Three', 'Five', 'Fifty'], answer: 1, cites: ['s5.c0'] },
          { id: 'e4', concept: 'check', prompt: 'What ends the game with a winner?', choices: ['Stalemate', 'Check', 'Checkmate', 'Castling'], answer: 2, cites: ['s4.c0'] },
        ],
      },
    },
  ],
  finalBoss: {
    name: 'The Grandmaster of Fog', taunt: 'Everything you learned, all at once.',
    finale: {
      id: 'ff', concept: 'castling', cites: ['s3.c0'],
      prompt: 'Explain how castling works: what do the king and the rook each do?',
      ideas: [
        { label: 'The king moves two squares toward the rook', any: ['two squares', '2 squares', 'two spaces', '2 spaces'] },
        { label: 'The rook jumps to the square the king crossed', any: ['crossed', 'jumps over', 'jump over', 'hops over', 'other side of the king', 'next to the king', 'beside the king'] },
      ],
      model: 'The king moves two squares towards a rook, and that rook jumps over to the square the king just crossed.',
    },
    questions: [
      { id: 'f1', concept: 'pawns', prompt: 'How far may a pawn go on its first move?', choices: ['One square only', 'Up to two squares', 'Any distance', 'One square diagonally'], answer: 1, cites: ['s1.c2'] },
      { id: 'f2', concept: 'castling', prompt: 'In castling, where does the rook land?', choices: ['In the corner', 'On the square the king crossed', 'Next to the queen', 'Anywhere empty'], answer: 1, cites: ['s3.c0'] },
      { id: 'f3', concept: 'minors', prompt: 'The knight moves\u2026', choices: ['Diagonally', 'In an L shape', 'One square any way', 'Straight lines'], answer: 1, cites: ['s1.c1'] },
      { id: 'f4', concept: 'draws', prompt: 'King against king is\u2026', choices: ['A win for white', 'A draw', 'Checkmate', 'Illegal'], answer: 1, cites: ['s5.c0'] },
      { id: 'f5', concept: 'setup', prompt: 'How many pawns does each side start with?', choices: ['Six', 'Eight', 'Ten', 'Sixteen'], answer: 1, cites: ['s0.c0'] },
      { id: 'f6', concept: 'promotion', prompt: 'What do most players promote a pawn to?', choices: ['Knight', 'Rook', 'Queen', 'Bishop'], answer: 2, cites: ['s3.c1'] },
    ],
  },
};
