const fetch = require('node-fetch');

const DEFAULT_MODELS = ['gpt-4o', 'gpt-4o-mini', 'o3'];

async function sendMessage({ apiKey, model, messages }) {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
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
    throw new Error(data?.error?.message || `OpenAI API error (${res.status})`);
  }
  return data.choices?.[0]?.message?.content || '';
}

module.exports = { id: 'openai', label: 'ChatGPT (OpenAI)', defaultModels: DEFAULT_MODELS, sendMessage };
