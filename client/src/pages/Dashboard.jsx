import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../api.js';

export default function Dashboard() {
  const { conversationId } = useParams();
  const navigate = useNavigate();

  const [providers, setProviders] = useState([]);
  const [providerId, setProviderId] = useState('claude');
  const [model, setModel] = useState('');
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    api.listProviders().then((d) => {
      setProviders(d.providers);
      if (!conversationId && d.providers.length) {
        setProviderId(d.providers[0].id);
        setModel(d.providers[0].defaultModels[0]);
      }
    });
  }, []);

  useEffect(() => {
    if (!conversationId) {
      setMessages([]);
      return;
    }
    api.getConversation(conversationId).then((d) => {
      setMessages(d.messages);
      setProviderId(d.conversation.provider);
      setModel(d.conversation.model);
    });
  }, [conversationId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const currentProvider = providers.find((p) => p.id === providerId);

  async function handleSend(e) {
    e.preventDefault();
    if (!input.trim() || sending) return;
    if (currentProvider && !currentProvider.connected) {
      setError(`No API key saved for ${currentProvider.label}. Add one in Settings first.`);
      return;
    }

    const userMessage = { role: 'user', content: input };
    setMessages((m) => [...m, userMessage]);
    setInput('');
    setSending(true);
    setError('');

    try {
      const data = await api.sendMessage({
        provider: providerId,
        model,
        message: userMessage.content,
        conversationId: conversationId || undefined,
      });
      setMessages((m) => [...m, { role: 'assistant', content: data.reply }]);
      if (!conversationId) navigate(`/chat/${data.conversationId}`);
    } catch (err) {
      setError(err.message);
      setMessages((m) => m.slice(0, -1)); // roll back the optimistic user message on failure
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="chat-page">
      <div className="chat-toolbar">
        <select
          value={providerId}
          onChange={(e) => {
            setProviderId(e.target.value);
            const p = providers.find((pr) => pr.id === e.target.value);
            if (p) setModel(p.defaultModels[0]);
          }}
          disabled={Boolean(conversationId)}
        >
          {providers.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label} {p.connected ? '' : '(no key)'}
            </option>
          ))}
        </select>

        <select value={model} onChange={(e) => setModel(e.target.value)} disabled={Boolean(conversationId)}>
          {currentProvider?.defaultModels.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>

        {currentProvider && !currentProvider.connected && (
          <Link to="/settings" className="toolbar-warning">
            Add an API key for {currentProvider.label} →
          </Link>
        )}
      </div>

      <div className="message-list">
        {messages.length === 0 && (
          <div className="empty-state">Start a conversation with {currentProvider?.label || 'an AI provider'}.</div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`message message-${m.role}`}>
            <div className="message-role">{m.role === 'user' ? 'You' : currentProvider?.label}</div>
            <div className="message-content">{m.content}</div>
          </div>
        ))}
        {sending && <div className="message message-assistant message-pending">Thinking…</div>}
        <div ref={bottomRef} />
      </div>

      {error && <div className="chat-error">{error}</div>}

      <form className="chat-input-row" onSubmit={handleSend}>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Send a message…"
          rows={2}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSend(e);
            }
          }}
        />
        <button type="submit" disabled={sending || !input.trim()}>
          Send
        </button>
      </form>
    </div>
  );
}
