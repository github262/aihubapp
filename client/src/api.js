const BASE_URL = 'http://localhost:4317/api';

function getToken() {
  return localStorage.getItem('ai_hub_token');
}

async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const api = {
  register: (payload) => request('/auth/register', { method: 'POST', body: payload, auth: false }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload, auth: false }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),

  listProviders: () => request('/keys'),
  saveKey: (provider, apiKey) => request(`/keys/${provider}`, { method: 'POST', body: { apiKey } }),
  deleteKey: (provider) => request(`/keys/${provider}`, { method: 'DELETE' }),

  listConversations: () => request('/chat/conversations'),
  getConversation: (id) => request(`/chat/conversations/${id}/messages`),
  deleteConversation: (id) => request(`/chat/conversations/${id}`, { method: 'DELETE' }),
  sendMessage: (payload) => request('/chat/send', { method: 'POST', body: payload }),
};

export function saveToken(token) {
  localStorage.setItem('ai_hub_token', token);
}

export function clearToken() {
  localStorage.removeItem('ai_hub_token');
}

export function isLoggedIn() {
  return Boolean(getToken());
}
