// Claude calls, routed by job: a cheap fast model for retrieval tasks and checks, a strong one for writing.
import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import type { z } from 'zod';

export const MODELS = { cheap: 'claude-haiku-5-5', strong: 'claude-opus-5-5' } as const;
type Tier = keyof typeof MODELS;

let client: Anthropic | null = null;

// In the browser the visitor supplies their own key; in Node the SDK reads ANTHROPIC_API_KEY.
// Kept in memory only: never written to storage, gone on reload.
export function setApiKey(apiKey: string) {
  client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
}

export function clearApiKey() {
  client = null;
}

// Set the key and check it with a free call (listing models). On failure the key is dropped.
export async function connectKey(apiKey: string): Promise<void> {
  setApiKey(apiKey.trim());
  try { await client!.models.list({ limit: 1 }); }
  catch (e) { client = null; throw e; }
}

// True once the visitor has given a key (always true in Node, where the SDK reads the env).
export const hasKey = () => client !== null || typeof window === 'undefined';

function getClient(): Anthropic {
  return (client ??= new Anthropic());
}

// One structured call. Opus gets server-side refusal fallbacks; Haiku has none server-side.
export async function ask<S extends z.ZodType>(
  tier: Tier,
  schema: S,
  system: string,
  user: string,
): Promise<z.infer<S>> {
  const res = await getClient().beta.messages.parse({
    model: MODELS[tier],
    max_tokens: 16000,
    system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }],
    messages: [{ role: 'user', content: user }],
    output_config: { effort: tier === 'cheap' ? 'low' : 'medium', format: betaZodOutputFormat(schema) },
    ...(tier === 'strong' ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const } : {}),
  });
  if (res.stop_reason === 'refusal') throw new Error(`Model declined: ${res.stop_details?.explanation ?? 'no reason given'}`);
  if (!res.parsed_output) throw new Error(`No parsable output (stop_reason: ${res.stop_reason})`);
  return res.parsed_output;
}
