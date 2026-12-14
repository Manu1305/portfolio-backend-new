import OpenAI from 'openai';

// fall back to a placeholder so a missing key fails per-request (a clean
// 401 from OpenRouter) instead of crashing the whole app at import time
export const openrouter = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY || 'missing-openrouter-api-key',
  defaultHeaders: {
    'HTTP-Referer': process.env.SITE_URL || 'http://localhost:5173',
    'X-Title': process.env.SITE_NAME || 'Portfolio',
  },
});

// NOT 'openrouter/free' — that's a load-balanced alias across ALL free models,
// including reasoning models (burn their token budget on hidden reasoning
// before ever writing a real answer), coding-agent models, and even a content-
// moderation classifier. Pin to actual general-purpose instruct models.
//
// Free models get withdrawn without notice, so one model is never enough:
// OPENROUTER_MODEL (comma-separated, optional) is tried first, then these.
const DEFAULT_MODELS = [
  'nvidia/nemotron-3.5-super-vl:free',
  'nvidia/nemotron-3.5-lightning:free',
  'google/gemma-4-31b-it:free',
];
// withdrawn by OpenRouter — skipped even if an old env var still names them
const RETIRED_MODELS = new Set(['nvidia/nemotron-nano-9b-v2:free']);

const configuredModels = (process.env.OPENROUTER_MODEL || '')
  .split(',')
  .map((m) => m.trim())
  .filter(Boolean);

// OpenRouter accepts at most 3 entries in `models`
export const OPENROUTER_MODELS = [...new Set([...configuredModels, ...DEFAULT_MODELS])]
  .filter((m) => !RETIRED_MODELS.has(m))
  .slice(0, 3);

// spread into a chat.completions request: primary model + ordered fallbacks
export const modelParams = { model: OPENROUTER_MODELS[0], models: OPENROUTER_MODELS };

// Used by the AI Image Studio — every entry must accept image input. Same rule
// as above: pinned instruct models, not reasoning models and not the free alias.
// Comma-separated: the first is primary, the rest are OpenRouter fallbacks
// (free vision pools get rate-limited upstream often, so one model isn't enough).
export const OPENROUTER_VISION_MODELS = (
  process.env.OPENROUTER_VISION_MODEL ||
  'google/gemma-4-31b-it:free,nvidia/nemotron-3.5-super-vl:free,google/gemma-4-26b-a4b-it:free'
)
  .split(',')
  .map((m) => m.trim())
  .filter(Boolean);
