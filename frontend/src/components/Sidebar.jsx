import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useWs } from '../context/WsContext';

const NAV_ITEMS = [
  { to: '/dashboard', icon: '📋', label: 'Dashboard', roles: ['admin', 'manager'] },
  { to: '/kitchen', icon: '🧑‍🍳', label: 'Kitchen KDS', roles: ['admin', 'manager', 'chef'] },
  { to: '/waiter', icon: '🍽️', label: 'Waiter POS', roles: ['admin', 'manager', 'waiter'] },
  { to: '/orders/new', icon: '➕', label: 'New Order', roles: ['admin', 'manager'] },
  { to: '/voice', icon: '🎙️', label: 'Voice Order', roles: ['admin', 'manager'] },
  { to: '/restaurants', icon: '🏪', label: 'Restaurants', roles: ['admin', 'manager'] },
  { to: '/analytics', icon: '📊', label: 'Analytics', roles: ['admin', 'manager'] },
  { to: '/admin', icon: '🛡️', label: 'Admin Panel', roles: ['admin'] },
];

export default function Sidebar({ orderCount }) {
  const { user, logout } = useAuth();
  const { connected, notifications } = useWs();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const unread = notifications.length;

  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-mark">
          <div className="logo-icon">🍽️</div>
          <span className="gradient-text">Nex Serve</span>
        </div>
        <div className="sidebar-subtitle">AI Restaurant Management</div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-label">Main Menu</div>
        {NAV_ITEMS.map(item => {
          if (item.roles && !item.roles.includes(user?.role)) return null;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
              {item.label === 'Dashboard' && orderCount > 0 && (
                <span className="nav-badge">{orderCount}</span>
              )}
            </NavLink>
          );
        })}

        <div className="nav-section-label" style={{ marginTop: 24 }}>Channels</div>
        {[
          { icon: '📞', label: 'Phone', color: '#06b6d4' },
          { icon: '💬', label: 'WhatsApp', color: '#25d366' },
          { icon: '📧', label: 'Email', color: '#f59e0b' },
          { icon: '🌐', label: 'Web', color: '#8b83ff' },
          { icon: '🛵', label: 'Zomato', color: '#ef4444' },
          { icon: '🛵', label: 'Swiggy', color: '#f97316' },
          { icon: '🍽️', label: 'Offline', color: '#6b7280' },
        ].map(ch => (
          <div key={ch.label} className="nav-item" style={{ cursor: 'default', opacity: 0.7 }}>
            <span className="nav-icon">{ch.icon}</span>
            <span style={{ fontSize: 13 }}>{ch.label}</span>
            <span style={{ marginLeft: 'auto', width: 8, height: 8, borderRadius: '50%', background: ch.color, flexShrink: 0 }} />
          </div>
        ))}

        <div className="nav-section-label" style={{ marginTop: 24 }}>System</div>
        <div className="nav-item" style={{ cursor: 'default' }}>
          <span className="nav-icon">🔌</span>
          <span style={{ fontSize: 13 }}>WebSocket</span>
          <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: connected ? '#10b981' : '#ef4444' }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: connected ? '#10b981' : '#ef4444', animation: connected ? 'pulse 2s infinite' : 'none' }} />
            {connected ? 'Live' : 'Offline'}
          </span>
        </div>
        {unread > 0 && (
          <div className="nav-item" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', cursor: 'default' }}>
            <span className="nav-icon">🔔</span>
            <span style={{ fontSize: 13, color: '#f87171' }}>{unread} Alert{unread > 1 ? 's' : ''}</span>
          </div>
        )}
      </nav>

      <div className="sidebar-footer">
        <div className="user-card">
          <div className="user-avatar">{user?.name?.[0]?.toUpperCase()}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="user-name truncate">{user?.name}</div>
            <div className="user-role">
              <span className={`badge badge-${user?.role}`} style={{ padding: '1px 7px', fontSize: 10 }}>{user?.role}</span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            title="Logout"
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: 18, padding: 4 }}
          >⇠</button>
        </div>
      </div>
    </div>
  );
}
