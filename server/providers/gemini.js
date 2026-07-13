const fetch = require('node-fetch');

const DEFAULT_MODELS = ['gemini-2.5-pro', 'gemini-2.5-flash'];

async function sendMessage({ apiKey, model, messages }) {
  // Gemini uses "user"/"model" roles and a different content shape.
  const contents = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ contents }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error?.message || `Gemini API error (${res.status})`);
  }
  const parts = data?.candidates?.[0]?.content?.parts || [];
  return parts.map((p) => p.text || '').join('');
}

module.exports = { id: 'gemini', label: 'Gemini (Google)', defaultModels: DEFAULT_MODELS, sendMessage };
