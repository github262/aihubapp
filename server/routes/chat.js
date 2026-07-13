const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../db');
const { decrypt } = require('../crypto');
const { requireAuth } = require('../middleware/auth');
const { getProvider } = require('../providers');

const router = express.Router();
router.use(requireAuth);

router.get('/conversations', (req, res) => {
  const rows = db
    .prepare('SELECT * FROM conversations WHERE user_id = ? ORDER BY created_at DESC')
    .all(req.userId);
  res.json({ conversations: rows });
});

router.get('/conversations/:id/messages', (req, res) => {
  const convo = db
    .prepare('SELECT * FROM conversations WHERE id = ? AND user_id = ?')
    .get(req.params.id, req.userId);
  if (!convo) return res.status(404).json({ error: 'Conversation not found' });

  const messages = db
    .prepare('SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC')
    .all(req.params.id);
  res.json({ conversation: convo, messages });
});

router.delete('/conversations/:id', (req, res) => {
  db.prepare('DELETE FROM conversations WHERE id = ? AND user_id = ?').run(req.params.id, req.userId);
  res.json({ ok: true });
});

// Send a message to a provider. Creates a new conversation if conversationId is omitted.
router.post('/send', async (req, res) => {
  const { provider, model, message, conversationId } = req.body || {};
  if (!provider || !model || !message) {
    return res.status(400).json({ error: 'provider, model, and message are required' });
  }

  const keyRow = db
    .prepare('SELECT encrypted_key FROM api_keys WHERE user_id = ? AND provider = ?')
    .get(req.userId, provider);
  if (!keyRow) {
    return res.status(400).json({ error: `No API key saved for ${provider}. Add one in Settings first.` });
  }

  let convo;
  if (conversationId) {
    convo = db.prepare('SELECT * FROM conversations WHERE id = ? AND user_id = ?').get(conversationId, req.userId);
    if (!convo) return res.status(404).json({ error: 'Conversation not found' });
  } else {
    const id = uuidv4();
    const title = message.slice(0, 60);
    db.prepare('INSERT INTO conversations (id, user_id, provider, model, title) VALUES (?, ?, ?, ?, ?)').run(
      id,
      req.userId,
      provider,
      model,
      title
    );
    convo = db.prepare('SELECT * FROM conversations WHERE id = ?').get(id);
  }

  db.prepare('INSERT INTO messages (id, conversation_id, role, content) VALUES (?, ?, ?, ?)').run(
    uuidv4(),
    convo.id,
    'user',
    message
  );

  const history = db
    .prepare('SELECT role, content FROM messages WHERE conversation_id = ? ORDER BY created_at ASC')
    .all(convo.id);

  try {
    const apiKey = decrypt(keyRow.encrypted_key);
    const adapter = getProvider(provider);
    const reply = await adapter.sendMessage({ apiKey, model, messages: history });

    db.prepare('INSERT INTO messages (id, conversation_id, role, content) VALUES (?, ?, ?, ?)').run(
      uuidv4(),
      convo.id,
      'assistant',
      reply
    );

    res.json({ conversationId: convo.id, reply });
  } catch (err) {
    res.status(502).json({ error: err.message || 'The provider request failed' });
  }
});

module.exports = router;
