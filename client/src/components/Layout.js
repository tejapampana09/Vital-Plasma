import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationPanel from './NotificationPanel';
import api from '../services/api';

const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (user) {
      fetchUnreadCount();
    }
  }, [user]);

  const fetchUnreadCount = async () => {
    try {
      const response = await api.get('/notifications/unread-count');
      setUnreadCount(response.data.unreadCount);
    } catch (error) {
      console.error('Error fetching unread count:', error);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const toggleNotifications = () => {
    setShowNotifications(!showNotifications);
    if (!showNotifications) {
      // Refresh count when opening
      fetchUnreadCount();
    }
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
          <div className="notification-container" style={{position: 'relative'}}>
            <button 
              onClick={toggleNotifications} 
              className="nav-item notification-btn"
              style={{
                display: 'inline-flex', 
                alignItems: 'center', 
                gap: '4px', 
                padding: '8px 12px', 
                borderRadius: 'var(--radius-md)', 
                color: 'var(--text-secondary)', 
                fontSize: '0.85rem', 
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                position: 'relative'
              }}
            >
              🔔 Notifications
              {unreadCount > 0 && (
                <span className="notification-badge" style={{
                  background: 'var(--plasma-red)',
                  color: 'white',
                  borderRadius: '50%',
                  padding: '2px 6px',
                  fontSize: '0.7rem',
                  fontWeight: 'bold',
                  position: 'absolute',
                  top: '-5px',
                  right: '-5px',
                  minWidth: '18px',
                  textAlign: 'center'
                }}>
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </button>
            {showNotifications && (
              <div className="notification-dropdown" style={{
                position: 'absolute',
                top: '100%',
                right: '0',
                width: '350px',
                maxHeight: '400px',
                background: 'var(--bg-primary)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
                boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                zIndex: 1000,
                overflow: 'hidden'
              }}>
                <NotificationPanel onUnreadCountChange={fetchUnreadCount} />
              </div>
            )}
          </div>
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
