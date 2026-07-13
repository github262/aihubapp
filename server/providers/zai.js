const fetch = require('node-fetch');

const DEFAULT_MODELS = ['glm-4.6', 'glm-4.5-air'];

// z.ai exposes an OpenAI-compatible chat completions endpoint.
// NOTE: verify this base URL against current z.ai docs before relying on it —
// providers occasionally change API hosts/paths. Override via ZAI_BASE_URL
// in your .env if it differs.
const BASE_URL = process.env.ZAI_BASE_URL || 'https://api.z.ai/api/paas/v4/chat/completions';

async function sendMessage({ apiKey, model, messages }) {
  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error?.message || `z.ai API error (${res.status})`);
  }
  return data.choices?.[0]?.message?.content || '';
}

module.exports = { id: 'zai', label: 'z.ai (Zhipu)', defaultModels: DEFAULT_MODELS, sendMessage };
