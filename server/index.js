require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const keysRoutes = require('./routes/keys');
const chatRoutes = require('./routes/chat');

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/keys', keysRoutes);
app.use('/api/chat', chatRoutes);

const PORT = process.env.PORT || 4317;
// Bind to localhost only — this server is not meant to be reachable
// from the network, only from this machine's own Electron/browser client.
app.listen(PORT, '127.0.0.1', () => {
  console.log(`AI Hub backend running at http://localhost:${PORT}`);
});
