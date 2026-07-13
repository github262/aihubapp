# AI Hub — Unified Desktop Client for Claude, ChatGPT, Gemini, Grok, and z.ai

A desktop app (Electron + React) that lets multiple local user accounts each
save their own API keys for several AI providers and chat with any of them
from one interface.

## Important: how "login" works here

Consumer chat products (claude.ai, chatgpt.com, gemini.google.com, Grok,
z.ai's chat UI) **do not offer a public login/OAuth flow for third-party
apps** — there is no official "Sign in with Claude" button you can embed.
Automating login to those web UIs with your real account password would
violate each provider's Terms of Service and isn't something this app does.

Instead, this app authenticates against each provider's **official
developer API** using an **API key** you generate from that provider's
developer console. That's the sanctioned, supported way to build a
multi-provider AI client. Where to get a key:

| Provider | Get a key at |
|---|---|
| Claude | https://console.anthropic.com/settings/keys |
| ChatGPT | https://platform.openai.com/api-keys |
| Gemini | https://aistudio.google.com/app/apikey |
| Grok | https://console.x.ai |
| z.ai | https://z.ai (developer/API section — verify current URL, see note below) |

**Note:** API usage is billed separately from any consumer subscription
(ChatGPT Plus, Claude Pro, etc.) — it's pay-per-token via each provider's API
billing, not your $20/month chat subscription.

## What this app actually does

- **App-level login** — real multi-user accounts (email + password, hashed
  with bcrypt, sessions via JWT). Multiple people can create accounts and
  log in/out of this app on the same machine.
- **Per-user API keys** — each account stores its own key per provider,
  encrypted at rest with AES-256-GCM in a local SQLite database. Keys never
  leave your machine except in direct calls to that provider's API.
- **Unified chat UI** — pick a provider + model, chat, and your history is
  saved per conversation.

## Project structure

```
ai-hub-desktop/
├── main.js, preload.js       # Electron shell
├── server/                   # Local Express backend (auth, encryption, provider calls)
│   ├── db/                   # SQLite schema
│   ├── providers/            # One adapter file per AI provider
│   ├── routes/                # auth.js, keys.js, chat.js
│   └── .env.example
└── client/                   # React (Vite) frontend
```

## Setup

Requires Node.js 18+.

```bash
# 1. Install dependencies (root, server, and client)
npm run install:all

# 2. Configure secrets
cp server/.env.example server/.env
# then edit server/.env and fill in JWT_SECRET and ENCRYPTION_KEY.
# Generate strong random values with:
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"   # for JWT_SECRET
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"   # for ENCRYPTION_KEY

# 3. Run in development (backend + frontend + Electron window)
npm run dev
```

On first launch: create an account (Register), then go to **Settings** and
paste in the API key(s) for whichever providers you want to use. Then start
chatting from the main screen, picking a provider/model from the dropdowns.

## Building a distributable app

This starter doesn't include an installer packager yet. To ship a real
`.exe`/`.dmg`/`.AppImage`, add
[electron-builder](https://www.electron.build/) or
[electron-forge](https://www.electronforge.io/):

```bash
npm install --save-dev electron-builder
```

then add a `build` config block to the root `package.json` and a
`"dist": "electron-builder"` script. Happy to wire that up if you want —
just let me know your target OS(es).

## Extending to a new provider

1. Create `server/providers/<name>.js` exporting
   `{ id, label, defaultModels, sendMessage({ apiKey, model, messages }) }`.
2. Register it in `server/providers/index.js`.
3. It'll automatically show up in Settings and the chat provider dropdown —
   no frontend changes needed.

## Known caveats / things to double check before relying on this

- **z.ai's endpoint** in `server/providers/zai.js` is my best current
  understanding of their OpenAI-compatible API host — verify it against
  z.ai's current docs before use, and override via `ZAI_BASE_URL` in
  `.env` if it's changed.
- **Model names** (e.g. `gpt-4o`, `gemini-2.5-pro`, `grok-4`) drift over
  time as providers ship new versions — check each provider's docs
  periodically and update `defaultModels` in the relevant adapter file.
- This is a **starter/scaffold**, not a hardened production app — e.g. there's
  no rate limiting, password reset flow, or account recovery yet. Fine for
  personal/local use; would need hardening before wider distribution.
