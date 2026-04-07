import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const fillDemo = (role) => {
    if (role === 'admin') { setEmail('admin@catering.com'); setPassword('admin123'); }
    else if (role === 'waiter') { setEmail('waiter@nexserve.com'); setPassword('waiter123'); }
    else if (role === 'chef') { setEmail('chef@nexserve.com'); setPassword('chef123'); }
    else { setEmail('manager@nexserve.com'); setPassword('manager123'); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg" />
      {/* Animated particles */}
      {[...Array(6)].map((_, i) => (
        <div key={i} style={{
          position: 'absolute',
          width: 2 + i * 2,
          height: 2 + i * 2,
          borderRadius: '50%',
          background: i % 2 === 0 ? 'var(--brand-primary)' : 'var(--brand-secondary)',
          opacity: 0.3,
          left: `${10 + i * 15}%`,
          top: `${20 + (i * 13) % 60}%`,
          animation: `pulse ${2 + i * 0.5}s infinite`,
        }} />
      ))}

      <div className="auth-card fade-in">
        <div className="auth-logo">
          <div className="auth-logo-icon">🍽️</div>
          <div className="auth-title gradient-text">Welcome Back</div>
          <div className="auth-subtitle">Sign in to your Nex Serve account</div>
        </div>

        {/* Demo credentials */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
          <button type="button" onClick={() => fillDemo('admin')} className="btn btn-secondary btn-sm" style={{ flex: 1, fontSize: 12 }}>
            🛡️ Admin
          </button>
          <button type="button" onClick={() => fillDemo('manager')} className="btn btn-secondary btn-sm" style={{ flex: 1, fontSize: 12 }}>
            👤 Manager
          </button>
          <button type="button" onClick={() => fillDemo('waiter')} className="btn btn-secondary btn-sm" style={{ flex: 1, fontSize: 12 }}>
            🍽️ Waiter
          </button>
          <button type="button" onClick={() => fillDemo('chef')} className="btn btn-secondary btn-sm" style={{ flex: 1, fontSize: 12 }}>
            🧑‍🍳 Chef
          </button>
        </div>

        <div className="auth-divider">or enter credentials</div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {error && (
            <div style={{ padding: '12px 16px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, color: '#ef4444', fontSize: 14 }}>
              {error}
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              id="login-email"
              type="email"
              className="form-input"
              placeholder="admin@catering.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              id="login-password"
              type="password"
              className="form-input"
              placeholder="Enter your password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>

          <button id="login-submit" type="submit" className="btn btn-primary btn-lg w-full" disabled={loading}>
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                <span className="loading-spinner" style={{ width: 20, height: 20, borderWidth: 2 }} /> Signing in...
              </span>
            ) : '🚀 Sign In'}
          </button>
        </form>

        <div className="auth-footer">
          Don't have an account?{' '}
          <Link to="/signup" style={{ color: 'var(--text-brand)', fontWeight: 600 }}>Create one</Link>
        </div>

        <div style={{ marginTop: 24, padding: 16, background: 'var(--bg-elevated)', borderRadius: 10, fontSize: 12, color: 'var(--text-muted)', border: '1px solid var(--border-subtle)' }}>
          <div style={{ fontWeight: 600, marginBottom: 6, color: 'var(--text-secondary)' }}>Demo Accounts</div>
          <div>🛡️ Admin: admin@catering.com / admin123</div>
          <div>👤 Manager: manager@nexserve.com / manager123</div>
          <div>🍽️ Waiter: waiter@nexserve.com / waiter123</div>
          <div>🧑‍🍳 Chef: chef@nexserve.com / chef123</div>
        </div>
      </div>
    </div>
  );
}
