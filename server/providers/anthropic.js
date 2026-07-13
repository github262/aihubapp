const fetch = require('node-fetch');

const DEFAULT_MODELS = ['claude-sonnet-5', 'claude-opus-4-8', 'claude-haiku-4-5-20251001'];

async function sendMessage({ apiKey, model, messages }) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model,
      max_tokens: 2048,
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error?.message || `Anthropic API error (${res.status})`);
  }
  const text = (data.content || []).map((b) => b.text || '').join('');
  return text;
}

module.exports = { id: 'claude', label: 'Claude (Anthropic)', defaultModels: DEFAULT_MODELS, sendMessage };
