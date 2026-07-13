const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../db');
const { encrypt } = require('../crypto');
const { requireAuth } = require('../middleware/auth');
const { listProviders } = require('../providers');

const router = express.Router();
router.use(requireAuth);

// List every supported provider, and whether the current user has a key saved for it.
router.get('/', (req, res) => {
  const saved = db
    .prepare('SELECT provider, last_four, updated_at FROM api_keys WHERE user_id = ?')
    .all(req.userId);
  const savedMap = Object.fromEntries(saved.map((s) => [s.provider, s]));

  const providers = listProviders().map((p) => ({
    ...p,
    connected: Boolean(savedMap[p.id]),
    lastFour: savedMap[p.id]?.last_four || null,
    updatedAt: savedMap[p.id]?.updated_at || null,
  }));

  res.json({ providers });
});

router.post('/:provider', (req, res) => {
  const { provider } = req.params;
  const { apiKey } = req.body || {};
  if (!apiKey || apiKey.trim().length < 8) {
    return res.status(400).json({ error: 'A valid API key is required' });
  }

  const trimmed = apiKey.trim();
  const encrypted = encrypt(trimmed);
  const lastFour = trimmed.slice(-4);

  const existing = db
    .prepare('SELECT id FROM api_keys WHERE user_id = ? AND provider = ?')
    .get(req.userId, provider);

  if (existing) {
    db.prepare(
      "UPDATE api_keys SET encrypted_key = ?, last_four = ?, updated_at = datetime('now') WHERE id = ?"
    ).run(encrypted, lastFour, existing.id);
  } else {
    db.prepare(
      'INSERT INTO api_keys (id, user_id, provider, encrypted_key, last_four) VALUES (?, ?, ?, ?, ?)'
    ).run(uuidv4(), req.userId, provider, encrypted, lastFour);
  }

  res.json({ ok: true });
});

router.delete('/:provider', (req, res) => {
  db.prepare('DELETE FROM api_keys WHERE user_id = ? AND provider = ?').run(req.userId, req.params.provider);
  res.json({ ok: true });
});

module.exports = router;
