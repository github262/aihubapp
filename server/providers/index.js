const claude = require('./anthropic');
const openai = require('./openai');
const gemini = require('./gemini');
const grok = require('./grok');
const zai = require('./zai');

// To add a new provider: create server/providers/<name>.js exporting
// { id, label, defaultModels, sendMessage }, then register it here.
const PROVIDERS = { claude, openai, gemini, grok, zai };

function getProvider(id) {
  const provider = PROVIDERS[id];
  if (!provider) throw new Error(`Unknown provider: ${id}`);
  return provider;
}

function listProviders() {
  return Object.values(PROVIDERS).map((p) => ({
    id: p.id,
    label: p.label,
    defaultModels: p.defaultModels,
  }));
}

module.exports = { PROVIDERS, getProvider, listProviders };
