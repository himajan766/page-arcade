// In-browser (and Node) embeddings with MiniLM via transformers.js.
import { pipeline, type FeatureExtractionPipeline } from '@huggingface/transformers';

const MODEL = 'Xenova/all-MiniLM-L6-v2';
let extractor: Promise<FeatureExtractionPipeline> | null = null;

export async function embed(texts: string[]): Promise<number[][]> {
  extractor ??= pipeline('feature-extraction', MODEL) as Promise<FeatureExtractionPipeline>;
  const out = await (await extractor)(texts, { pooling: 'mean', normalize: true });
  return out.tolist() as number[][];
}

// Vectors are normalized, so the dot product is cosine similarity.
export function dot(a: number[], b: number[]): number {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
}
