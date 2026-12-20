// Cross-encoder reranker (runs locally): scores each (query, passage) pair together.
import { AutoTokenizer, AutoModelForSequenceClassification } from '@huggingface/transformers';

const MODEL = 'Xenova/ms-marco-MiniLM-L-6-v2';
let loaded: Promise<[any, any]> | null = null;

export async function rerankScores(query: string, passages: string[]): Promise<number[]> {
  loaded ??= Promise.all([
    AutoTokenizer.from_pretrained(MODEL),
    AutoModelForSequenceClassification.from_pretrained(MODEL),
  ]);
  const [tokenizer, model] = await loaded;
  const inputs = tokenizer(new Array(passages.length).fill(query), { text_pair: passages, padding: true, truncation: true });
  const { logits } = await model(inputs);
  return Array.from(logits.data as Float32Array);
}
