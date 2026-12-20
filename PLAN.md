# PLAN — Page Arcade

## What & why
A revamp of `doc_qa_agent`: learn any doc through a game built only from RAG over that doc, with every line citing its source. A portfolio piece + a forkable template. Full decisions: `brainstorm/page-arcade.md`.

## Theme
One base palette with two skins: RPG (pixel/parchment) and game show (bold, TV studio lights). Its own palette; see the design rules in `me.md`. Signature interaction: a "Show source" button on every line.

## Sections
- Indexing: parse (PDF/Markdown/text) → chunk → embed → concept map → pre-generate content
- Retrieval: hybrid search, reranking, query rewriting, grounding check, corrective RAG
- Quest/RPG: learning (towns + NPCs) and quiz (bosses)
- Game show: learning (segments) and quiz (buzzer + final jeopardy)
- Mastery + saved progress (browser storage)
- Demo: rules of chess, pre-generated

## Build status
- [x] Project created; repo cloned; old Python CLI removed
- [x] Scaffold Vite app (builds; netlify.toml added)
- [x] RAG engine, retrieval part: chunking, MiniLM embeddings, BM25 + vector hybrid (RRF), cross-encoder reranker, PDF parsing; 7/7 tests on the chess doc
- [x] RAG engine, model part (code + offline tests): query rewriting, corrective retrieval, grounded answers + grounding check, concept map; Haiku 5.5 for checks, Opus 5.5 for writing
- [ ] Run the live Claude tests (need credentials)
- [x] Quest/RPG: map → towns (learning: NPC scenes, asks, clue cards) → bosses (quiz: HP, hearts, weakest-first, missed questions return) → final boss; "§" seal unrolls the source; progress + mastery in localStorage. Demo pack hand-written (cites real chunks); `generateQuest` written but not yet run live. Final boss ends with a written finale
- [x] Game show: lobby → rehearsal segments (host + 2 rivals banter, warm-up question) → live show (2 buzzer rounds vs AI rivals, 10s clock, steals, weak topics first and worth double) → final wager. Home screen picks the style; mastery shared across styles. Demo pack hand-written; `generateShow` written but not yet run live
- [x] Demo deployed: https://page-arcade.netlify.app (manual CLI deploy, not auto-deploy from git)

- [x] Lessons reworked into bite-size beats: one idea each, tap-to-reveal, quick checks, interactive chess boards (find-the-moves, step-throughs); deployed
- [x] Free-text finales: final boss and the show's final round take a written answer. Graded by Claude Haiku against the cited passage when a key is set, by key-idea matching offline (demo)
- [x] Key field on the home screen for live play: key held in memory only, checked with a free models call; turns on Claude grading. Generating a pack from your own doc is not in the UI yet
- [x] Upload your own doc (PDF/Markdown/text, ≤60k chars) with a key: indexed in the browser, Claude writes the chosen style on demand; docs + packs saved in localStorage, per-doc progress. Upload + indexing tested in a browser; generation itself still untested against real Claude

## Open questions
- Exact palette and fonts (explore with `impeccable`)
- Renaming the GitHub repo to `page-arcade` (her action, or with her approval)
