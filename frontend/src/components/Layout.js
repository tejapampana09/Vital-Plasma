import React from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="app-layout">
      <header className="top-nav">
        <div className="nav-logo">
          <div className="drop">🩸</div>
          <span>VitalPlasma</span>
        </div>

        <div className="nav-right">
          <a href="/dashboard" className="nav-item" style={{display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '8px 12px', borderRadius: 'var(--radius-md)', color: 'var(--text-secondary)', fontSize: '0.85rem', textDecoration: 'none', transition: 'all 0.2s'}}>
            📊 Dashboard
          </a>
          {user?.role === 'patient' && (
            <a href="/donors" className="nav-item" style={{display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '8px 12px', borderRadius: 'var(--radius-md)', color: 'var(--text-secondary)', fontSize: '0.85rem', textDecoration: 'none', transition: 'all 0.2s'}}>
              🔍 Find Donors
            </a>
          )}
          <a href="/requests" className="nav-item" style={{display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '8px 12px', borderRadius: 'var(--radius-md)', color: 'var(--text-secondary)', fontSize: '0.85rem', textDecoration: 'none', transition: 'all 0.2s'}}>
            🩸 {user?.role === 'donor' ? 'Blood Requests' : 'My Requests'}
          </a>
          {user?.role === 'patient' && (
            <a href="/create-request" className="nav-item" style={{display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '8px 12px', borderRadius: 'var(--radius-md)', color: 'var(--text-secondary)', fontSize: '0.85rem', textDecoration: 'none', transition: 'all 0.2s'}}>
              ➕ Request
            </a>
          )}
          <a href="/chat" className="nav-item" style={{display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '8px 12px', borderRadius: 'var(--radius-md)', color: 'var(--text-secondary)', fontSize: '0.85rem', textDecoration: 'none', transition: 'all 0.2s'}}>
            💬 Chat
          </a>
          <a href="/profile" className="nav-item" style={{display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '8px 12px', borderRadius: 'var(--radius-md)', color: 'var(--text-secondary)', fontSize: '0.85rem', textDecoration: 'none', transition: 'all 0.2s'}}>
            👤 Profile
          </a>
          <button onClick={handleLogout} className="btn btn-outline btn-sm" style={{whiteSpace: 'nowrap'}}>
            Sign Out
          </button>
        </div>
      </header>

      <div style={{flex: 1, paddingBottom: 'var(--bottom-nav-h)'}}>
        <Outlet />
      </div>

      {/* Bottom Navigation for Mobile */}
      <nav className="bottom-nav">
        <a href="/dashboard" className="nav-item">
          <span className="icon">📊</span>
          <span>Dashboard</span>
        </a>
        {user?.role === 'patient' ? (
          <a href="/donors" className="nav-item">
            <span className="icon">🔍</span>
            <span>Donors</span>
          </a>
        ) : (
          <a href="/requests" className="nav-item">
            <span className="icon">🩸</span>
            <span>Requests</span>
          </a>
        )}
        <a href="/chat" className="nav-item">
          <span className="icon">💬</span>
          <span>Chat</span>
        </a>
        <a href="/profile" className="nav-item">
          <span className="icon">👤</span>
          <span>Profile</span>
        </a>
      </nav>
    </div>
  );
};

export default Layout;
