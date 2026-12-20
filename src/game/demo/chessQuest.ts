// Demo pack for the rules-of-chess doc. Hand-written to the generator's format so the demo needs no API calls;
// replace with `generateQuest` output once the live pipeline has been run. Every cite is a real chunk ID.
import type { QuestPack } from '../types';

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
          lines: [
            { text: 'Welcome, traveller. Our whole realm is 64 squares: eight by eight, light and dark in turn.', cites: ['s0.c0'] },
            { text: 'Lay it so a light square sits in your right-hand corner. Get that wrong and the kingdom starts crooked.', cites: ['s0.c0'] },
            { text: 'Two armies share it, white and black, and each marches out sixteen strong.', cites: ['s0.c0'] },
          ],
          asks: [
            { question: 'What is in each army?', answer: [{ text: 'One king, one queen, two rooks, two bishops, two knights and eight pawns.', cites: ['s0.c1'] }] },
          ],
        },
        {
          id: 'board-2', npc: 'Herald Tomas', concept: 'setup', clue: 'Battle lines',
          lines: [
            { text: 'Rooks hold the corners. Knights stand beside them, then bishops.', cites: ['s0.c1'] },
            { text: 'The queen takes the square of her own colour; the king gets the central square left over.', cites: ['s0.c1'] },
            { text: 'And the pawns? They fill the row in front, a wall of eight.', cites: ['s0.c1'] },
            { text: 'One more rule: white always moves first, then turns alternate. Nobody may pass.', cites: ['s6.c0'] },
          ],
          asks: [
            { question: 'Can I skip my turn?', answer: [{ text: 'No. A move must be made on every turn; a player cannot pass.', cites: ['s6.c0'] }] },
          ],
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
          lines: [
            { text: 'I move one square, any direction. Never onto a square where I\u2019d be attacked.', cites: ['s1.c0'] },
            { text: 'My queen? Any number of squares in a straight line: across, up or diagonal.', cites: ['s1.c0'] },
            { text: 'But even she cannot jump over anyone.', cites: ['s1.c0'] },
          ],
          asks: [
            { question: 'Can the king walk into danger?', answer: [{ text: 'No. The king may never move onto a square where it would be attacked.', cites: ['s1.c0'] }] },
          ],
        },
        {
          id: 'moves-2', npc: 'Brother Bastion, a bishop', concept: 'minors', clue: 'Rook, bishop, knight',
          lines: [
            { text: 'The rook goes straight: any distance, across or up and down.', cites: ['s1.c0'] },
            { text: 'I go diagonally, so I stay on one colour my whole life.', cites: ['s1.c1'] },
            { text: 'That knight over there moves in an L: two one way, one at a right angle.', cites: ['s1.c1'] },
            { text: 'And it\u2019s the only one of us that can jump over other pieces.', cites: ['s1.c1'] },
          ],
          asks: [
            { question: 'Why does a bishop never change colour?', answer: [{ text: 'It only moves diagonally, so it stays on squares of one colour for the whole game.', cites: ['s1.c1'] }] },
          ],
        },
        {
          id: 'moves-3', npc: 'Pip the pawn', concept: 'pawns', clue: 'Pawn steps',
          lines: [
            { text: 'I step forward one square. On my very first move I may go two!', cites: ['s1.c2'] },
            { text: 'But I don\u2019t capture the way I walk. I capture one square diagonally forward.', cites: ['s1.c2'] },
          ],
          asks: [
            { question: 'How does a pawn capture?', answer: [{ text: 'One square diagonally forward, which is different from how it moves.', cites: ['s1.c2'] }] },
          ],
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
          lines: [
            { text: 'To capture, move onto a square held by an enemy. They leave the board.', cites: ['s2.c0'] },
            { text: 'You\u2019re never forced to capture in standard chess. It\u2019s your choice.', cites: ['s2.c0'] },
            { text: 'And you can never capture your own pieces, however tempting.', cites: ['s2.c0'] },
          ],
          asks: [
            { question: 'Do I have to capture if I can?', answer: [{ text: 'No. Capturing is never compulsory in standard chess.', cites: ['s2.c0'] }] },
          ],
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
          lines: [
            { text: 'Castling moves king and rook together. The king steps two squares toward a rook\u2026', cites: ['s3.c0'] },
            { text: '\u2026and the rook jumps to the square the king just crossed.', cites: ['s3.c0'] },
            { text: 'Only if neither has moved, the squares between are empty, and the king isn\u2019t in, through or into check.', cites: ['s3.c0'] },
          ],
          asks: [
            { question: 'Can I castle out of check?', answer: [{ text: 'No. The king must not be in check when castling.', cites: ['s3.c0'] }] },
          ],
        },
        {
          id: 'special-2', npc: 'Novice Passant', concept: 'enpassant', clue: 'En passant',
          lines: [
            { text: 'If a pawn leaps two squares and lands beside one of your pawns\u2026', cites: ['s3.c1'] },
            { text: '\u2026your pawn may capture it as though it had moved only one.', cites: ['s3.c1'] },
            { text: 'But do it at once, on your very next move, or the right is lost.', cites: ['s3.c1'] },
          ],
          asks: [
            { question: 'Can I wait and capture en passant later?', answer: [{ text: 'No. It must be made immediately on the next move or the right is lost.', cites: ['s3.c1'] }] },
          ],
        },
        {
          id: 'special-3', npc: 'Pip the pawn, all grown up', concept: 'promotion', clue: 'Promotion',
          lines: [
            { text: 'I made it to the far side of the board!', cites: ['s3.c1'] },
            { text: 'Now I must become a queen, rook, bishop or knight of my own colour.', cites: ['s3.c1'] },
            { text: 'Most choose a queen. Guess what I chose.', cites: ['s3.c1'] },
          ],
          asks: [
            { question: 'Can a pawn become a king?', answer: [{ text: 'No. It must become a queen, rook, bishop or knight of the same colour.', cites: ['s3.c1'] }] },
          ],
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
          lines: [
            { text: 'A king under attack is in check. You must get out of it next move.', cites: ['s4.c0'] },
            { text: 'Three ways out: move the king, block the attack, or capture the attacker.', cites: ['s4.c0'] },
            { text: 'In check with no legal escape? Checkmate. Whoever delivers it wins.', cites: ['s4.c0'] },
          ],
          asks: [
            { question: 'How do I escape check?', answer: [{ text: 'Move the king, block the attack, or capture the attacking piece.', cites: ['s4.c0'] }] },
          ],
        },
        {
          id: 'endgame-2', npc: 'The Twin Envoys', concept: 'draws', clue: 'Draws',
          lines: [
            { text: 'Not every war has a winner. No legal moves, but not in check? Stalemate: a draw.', cites: ['s5.c0'] },
            { text: 'Players may also simply agree to a draw.', cites: ['s5.c0'] },
            { text: 'Same position three times? Draw. Fifty moves each with no pawn move or capture? Draw.', cites: ['s5.c0'] },
            { text: 'And if no one has enough pieces to checkmate, king against king, it\u2019s a draw too.', cites: ['s5.c0'] },
          ],
          asks: [
            { question: 'What is stalemate?', answer: [{ text: 'When the player to move has no legal moves but their king is not in check. It is a draw.', cites: ['s5.c0'] }] },
          ],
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
