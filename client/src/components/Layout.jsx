import React, { useEffect, useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { api } from '../api.js';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [conversations, setConversations] = useState([]);

  useEffect(() => {
    api.listConversations().then((d) => setConversations(d.conversations)).catch(() => {});
  }, [location.key]);

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">AI Hub</div>

        <Link to="/" className="new-chat-btn">
          + New chat
        </Link>

        <nav className="convo-list">
          {conversations.map((c) => (
            <Link key={c.id} to={`/chat/${c.id}`} className="convo-item">
              <span className="convo-provider">{c.provider}</span>
              <span className="convo-title">{c.title}</span>
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
          <Link to="/settings" className="footer-link">
            ⚙ Settings
          </Link>
          <div className="user-row">
            <span>{user?.name}</span>
            <button onClick={handleLogout} className="link-btn">
              Log out
            </button>
          </div>
        </div>
      </aside>

      <main className="main-panel">
        <Outlet />
      </main>
    </div>
  );
}
