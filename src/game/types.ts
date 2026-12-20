// A quest pack: everything one playthrough needs, generated once per doc. Every line cites chunk IDs.

export interface Cited {
  text: string;
  cites: string[];
}

// A lesson is a run of small "beats", one idea each. Every beat cites the chunks it teaches.
export type Beat =
  | { kind: 'say'; text: string; cites: string[]; speaker?: string; guess?: boolean } // guess = a deliberately wrong (uncited) game-show guess, corrected next
  | { kind: 'reveal'; prompt: string; answer: string; cites: string[]; speaker?: string } // guess first, tap to reveal
  | { kind: 'check'; prompt: string; choices: string[]; answer: number; cites: string[]; speaker?: string } // instant, no penalty
  // Visual beats (optional, doc-specific: the chess demo uses a board). `task` makes the player do something.
  | { kind: 'board'; text: string; cites: string[]; speaker?: string; position: Record<string, string>; highlight?: string[];
      task?: { type: 'find'; from: string } | { type: 'tapOne'; from: string } | { type: 'pick'; prompt: string; answer: string[] } }
  | { kind: 'steps'; cites: string[]; speaker?: string; frames: { text: string; position: Record<string, string>; highlight?: string[] }[] };

export interface Scene {
  id: string;
  npc: string;         // e.g. "Old Rook, the gatekeeper"
  concept: string;     // concept id this scene teaches
  clue: string;        // clue-card title collected at the end
  beats: Beat[];
}

export interface Question {
  id: string;
  concept: string;
  prompt: string;
  choices: string[];
  answer: number;      // index into choices
  cites: string[];
}

// Free-text question, graded against the cited passage. `ideas` are the key points; each lists words that count as
// naming it (used offline, when there's no API key). Passing needs `need` ideas (default: all).
export interface FreeText {
  id: string;
  concept: string;
  prompt: string;
  ideas: { label: string; any: string[] }[];
  need?: number;
  model: string;       // a model answer, shown after grading
  cites: string[];
}

export interface Boss {
  name: string;
  taunt: string;
  questions: Question[];
  finale?: FreeText;   // a written finishing blow after the last multiple-choice hit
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
  beats: Beat[]; // speaker = host or a contestant name
  warmup: Question;
}

export interface ShowPack {
  title: string;
  docTitle: string;
  host: string;
  rivals: Contestant[];   // the two co-contestants
  segments: Segment[];
  rounds: { name: string; questions: Question[] }[];
  final: { category: string; question: FreeText };
}
