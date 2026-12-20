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

// ---------- Game show ----------

export interface Contestant {
  name: string;
  vibe: string;      // one-line personality shown on their podium
  accuracy: number;  // 0..1 chance a rival answers correctly
  speedMs: number;   // typical buzz time
}

export interface Segment {
  id: string;
  concept: string;
  title: string;
  // speaker = host or a contestant name. guess = a deliberately wrong contestant guess (uncited), always corrected by the next cited line.
  lines: (Cited & { speaker: string; guess?: boolean })[];
  warmup: Question;
}

export interface ShowPack {
  title: string;
  docTitle: string;
  host: string;
  rivals: Contestant[];   // the two co-contestants
  segments: Segment[];
  rounds: { name: string; questions: Question[] }[];
  final: { category: string; question: Question };
}
