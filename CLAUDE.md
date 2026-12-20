# CLAUDE.md — Page Arcade

## Stack
Vite + React + TypeScript. RAG runs in the browser (transformers.js MiniLM embeddings, BM25 + vector hybrid, reranker). Claude by default; OpenAI or Ollama through config.

## Run
`npm install && npm run dev`

## Deploy
Netlify (static). The public demo is pre-generated; live play uses the visitor's own API key.
Site: page-arcade (https://page-arcade.netlify.app). Deploy: `npx netlify-cli deploy --build --prod`.

## Conventions
- Every generated line must cite a chunk ID; no ungrounded content.
- Docs go in `docs/`; one config file covers the theme, provider and quiz length.
- Follow the `karpathy-guidelines` skill.
