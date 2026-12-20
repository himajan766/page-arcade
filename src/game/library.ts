// Uploaded docs and the games generated from them, saved in this browser so a reload doesn't pay to regenerate.
// Only the doc text and packs are saved; the API key never is.
import type { QuestPack, ShowPack } from './types';

export interface SavedDoc {
  id: string;
  title: string;
  markdown: string;
  quest?: QuestPack;
  show?: ShowPack;
}

const KEY = 'page-arcade:library';

export function listDocs(): SavedDoc[] {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '[]'); } catch { return []; }
}

export function saveDoc(doc: SavedDoc) {
  const rest = listDocs().filter((d) => d.id !== doc.id);
  try { localStorage.setItem(KEY, JSON.stringify([doc, ...rest])); }
  catch { throw new Error('Browser storage is full: delete a saved doc and try again.'); }
}

export function deleteDoc(id: string) {
  localStorage.setItem(KEY, JSON.stringify(listDocs().filter((d) => d.id !== id)));
  localStorage.removeItem(`page-arcade:progress:${id}`);
}

// Stable id from the text (FNV-1a), so uploading the same doc again finds its saved games.
export function docId(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return 'doc-' + (h >>> 0).toString(16);
}

// Title: the first Markdown heading, else the file name without its extension.
export function docTitle(markdown: string, fileName: string): string {
  return markdown.match(/^#\s+(.+)$/m)?.[1].trim() ?? fileName.replace(/\.[^.]+$/, '');
}
