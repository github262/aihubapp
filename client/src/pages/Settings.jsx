import React, { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Settings() {
  const [providers, setProviders] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [status, setStatus] = useState({});
  const [loading, setLoading] = useState(true);

  async function refresh() {
    const data = await api.listProviders();
    setProviders(data.providers);
    setLoading(false);
  }

  useEffect(() => {
    refresh();
  }, []);

  async function handleSave(providerId) {
    const key = drafts[providerId];
    if (!key) return;
    setStatus((s) => ({ ...s, [providerId]: 'saving' }));
    try {
      await api.saveKey(providerId, key);
      setDrafts((d) => ({ ...d, [providerId]: '' }));
      setStatus((s) => ({ ...s, [providerId]: 'saved' }));
      refresh();
    } catch (err) {
      setStatus((s) => ({ ...s, [providerId]: err.message }));
    }
  }

  async function handleRemove(providerId) {
    await api.deleteKey(providerId);
    refresh();
  }

  if (loading) return <div className="center-screen">Loading…</div>;

  return (
    <div className="settings-page">
      <h1>Connected AI providers</h1>
      <p className="page-subtitle">
        Add your own API key for each provider you want to use. Keys are encrypted (AES-256) before
        being stored locally on this machine and are never sent anywhere except directly to that
        provider's API.
      </p>

      <div className="provider-grid">
        {providers.map((p) => (
          <div key={p.id} className="provider-card">
            <div className="provider-card-header">
              <h3>{p.label}</h3>
              {p.connected ? (
                <span className="badge badge-connected">Connected · ····{p.lastFour}</span>
              ) : (
                <span className="badge badge-disconnected">Not connected</span>
              )}
            </div>

            <div className="provider-card-body">
              <input
                type="password"
                placeholder={p.connected ? 'Enter a new key to replace it' : 'Paste API key'}
                value={drafts[p.id] || ''}
                onChange={(e) => setDrafts((d) => ({ ...d, [p.id]: e.target.value }))}
              />
              <div className="provider-card-actions">
                <button onClick={() => handleSave(p.id)}>Save</button>
                {p.connected && (
                  <button className="danger" onClick={() => handleRemove(p.id)}>
                    Remove
                  </button>
                )}
              </div>
              {status[p.id] && status[p.id] !== 'saving' && status[p.id] !== 'saved' && (
                <div className="auth-error">{status[p.id]}</div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
