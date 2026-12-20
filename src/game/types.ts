// A quest pack: everything one playthrough needs, generated once per doc. Every line cites chunk IDs.

export interface Cited {
  text: string;
  cites: string[];
}

export interface Scene {
  id: string;
  npc: string;         // e.g. "Old Rook, the gatekeeper"
  concept: string;     // concept id this scene teaches
  clue: string;        // clue-card title collected at the end
  lines: Cited[];      // dialogue, one tap per line
  asks: { question: string; answer: Cited[] }[]; // player can interrogate the NPC (pre-generated answers)
}

export interface Question {
  id: string;
  concept: string;
  prompt: string;
  choices: string[];
  answer: number;      // index into choices
  cites: string[];
}

export interface Boss {
  name: string;
  taunt: string;
  questions: Question[];
}

export interface Town {
  id: string;
  name: string;
  blurb: string;
  scenes: Scene[];
  boss: Boss;
}

export interface QuestPack {
  title: string;
  docTitle: string;
  towns: Town[];
  finalBoss: Boss;
}

export interface SourceChunk {
  id: string;
  section: string;
  text: string;
}
