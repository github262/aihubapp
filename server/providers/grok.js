const fetch = require('node-fetch');

const DEFAULT_MODELS = ['grok-4', 'grok-4-fast'];

// xAI's Grok API is OpenAI-compatible.
async function sendMessage({ apiKey, model, messages }) {
  const res = await fetch('https://api.x.ai/v1/chat/completions', {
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
    throw new Error(data?.error?.message || `Grok (xAI) API error (${res.status})`);
  }
  return data.choices?.[0]?.message?.content || '';
}

module.exports = { id: 'grok', label: 'Grok (xAI)', defaultModels: DEFAULT_MODELS, sendMessage };
