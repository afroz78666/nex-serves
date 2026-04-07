import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ChannelBadge from '../components/ChannelBadge';
import OrderDetailModal from '../components/OrderDetailModal';

export default function AdminPanel() {
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [tab, setTab] = useState('orders');
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [webhookForm, setWebhookForm] = useState({ type: 'whatsapp', from: '', message: '' });
  const [webhookResult, setWebhookResult] = useState(null);
  const [webhookLoading, setWebhookLoading] = useState(false);

  useEffect(() => {
    Promise.all([
      axios.get('/api/orders'),
      axios.get('/api/auth/users'),
    ]).then(([o, u]) => {
      setOrders(o.data);
      setUsers(u.data);
    }).finally(() => setLoading(false));
  }, []);

  const deleteOrder = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this order? This cannot be undone.')) return;
    await axios.delete(`/api/orders/${id}`);
    setOrders(prev => prev.filter(o => o.id !== id));
  };

  const sendWebhook = async (e) => {
    e.preventDefault();
    setWebhookLoading(true);
    setWebhookResult(null);
    try {
      const payload = webhookForm.type === 'whatsapp'
        ? { from: webhookForm.from, message: webhookForm.message }
        : webhookForm.type === 'email'
        ? { from: webhookForm.from, subject: 'Order Request', body: webhookForm.message }
        : { callerPhone: webhookForm.from, transcript: webhookForm.message };
      const { data } = await axios.post(`/api/orders/webhook/${webhookForm.type}`, payload);
      setWebhookResult({ success: true, order: data.order });
      setOrders(prev => [data.order, ...prev]);
    } catch (err) {
      setWebhookResult({ success: false, error: err.response?.data?.error || 'Failed' });
    } finally {
      setWebhookLoading(false);
    }
  };

  const filtered = orders.filter(o => {
    const matchStatus = statusFilter === 'all' || o.status === statusFilter;
    const matchSearch = !search ||
      o.customerName.toLowerCase().includes(search.toLowerCase()) ||
      o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      o.customerPhone.includes(search);
    return matchStatus && matchSearch;
  });

  const STATUS_COLORS = { new: '#6c63ff', 'in-progress': '#f97316', completed: '#10b981', billed: '#f59e0b' };

  const tabs = [
    { key: 'orders', label: '📦 Orders', count: orders.length },
    { key: 'users', label: '👥 Users', count: users.length },
    { key: 'webhooks', label: '🔌 Webhook Simulator' },
    { key: 'api', label: '📚 API Docs' },
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>🛡️ Admin Panel</h1>
        <p>Full control over orders, users, and system integrations</p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 28, borderBottom: '1px solid var(--border-subtle)', paddingBottom: 0 }}>
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            style={{
              padding: '10px 18px',
              background: 'none',
              border: 'none',
              borderBottom: tab === t.key ? '2px solid var(--brand-primary)' : '2px solid transparent',
              color: tab === t.key ? 'var(--text-brand)' : 'var(--text-secondary)',
              cursor: 'pointer',
              fontWeight: tab === t.key ? 700 : 500,
              fontSize: 14,
              display: 'flex', alignItems: 'center', gap: 6,
              marginBottom: -1,
              transition: 'all 0.2s',
              fontFamily: 'Inter, sans-serif',
            }}
          >
            {t.label}
            {t.count !== undefined && <span style={{ background: 'var(--bg-elevated)', borderRadius: 'var(--radius-full)', padding: '1px 7px', fontSize: 11, fontWeight: 700 }}>{t.count}</span>}
          </button>
        ))}
      </div>

      {/* Orders Tab */}
      {tab === 'orders' && (
        <>
          <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
              <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>🔍</span>
              <input className="form-input" style={{ paddingLeft: 36 }} placeholder="Search orders..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <select className="form-select" style={{ width: 160 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
              <option value="all">All Status</option>
              <option value="new">New</option>
              <option value="preparing">Preparing</option>
              <option value="ready">Ready</option>
              <option value="delivered">Delivered</option>
              <option value="billed">Billed</option>
            </select>
            <div style={{ display: 'flex', alignItems: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
              {filtered.length} of {orders.length} orders
            </div>
          </div>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Channel</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(order => (
                  <tr key={order.id} onClick={() => setSelectedOrder(order)}>
                    <td style={{ fontWeight: 700, color: 'var(--text-brand)', fontFamily: 'Outfit' }}>{order.orderNumber}</td>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{order.customerName}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{order.customerPhone || order.customerEmail}</div>
                    </td>
                    <td><ChannelBadge channel={order.channel} /></td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{order.items?.length} items</td>
                    <td style={{ fontWeight: 700, color: '#f59e0b' }}>₹{order.total?.toLocaleString('en-IN')}</td>
                    <td>
                      <span className={`badge badge-${order.status}`}>
                        {order.status}
                      </span>
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{new Date(order.createdAt).toLocaleDateString('en-IN')}</td>
                    <td onClick={e => e.stopPropagation()}>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => setSelectedOrder(order)} title="View">👁️</button>
                        <button className="btn btn-danger btn-sm" onClick={e => deleteOrder(order.id, e)} title="Delete">🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="empty-state">
                <div className="empty-state-icon">📭</div>
                <div className="empty-state-title">No orders found</div>
                <p>Try adjusting your filters</p>
              </div>
            )}
          </div>
        </>
      )}

      {/* Users Tab */}
      {tab === 'users' && (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Avatar</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user.id}>
                  <td>
                    <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg,var(--brand-primary),#a78bfa)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14 }}>
                      {user.name?.[0]?.toUpperCase()}
                    </div>
                  </td>
                  <td style={{ fontWeight: 600 }}>{user.name}</td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{user.email}</td>
                  <td><span className={`badge badge-${user.role}`}>{user.role}</span></td>
                  <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{new Date(user.createdAt).toLocaleDateString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Webhook Simulator Tab */}
      {tab === 'webhooks' && (
        <div style={{ maxWidth: 600 }}>
          <div className="card" style={{ marginBottom: 20 }}>
            <h3 style={{ marginBottom: 16, fontSize: 16 }}>🔌 Simulate Channel Intake</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 20 }}>
              Test how the system parses orders from different channels. Include item names and quantities in messages.
            </p>
            <form onSubmit={sendWebhook} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="form-group">
                <label className="form-label">Channel Type</label>
                <select className="form-select" value={webhookForm.type} onChange={e => setWebhookForm(p => ({ ...p, type: e.target.value }))}>
                  <option value="whatsapp">💬 WhatsApp</option>
                  <option value="email">📧 Email</option>
                  <option value="phone">📞 Phone (Speech-to-Text)</option>
                  <option value="zomato">🛵 Zomato</option>
                  <option value="swiggy">🛵 Swiggy</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">{webhookForm.type === 'email' ? 'From Email' : 'Phone Number'}</label>
                <input className="form-input" placeholder={webhookForm.type === 'email' ? 'client@company.com' : '+91 9876543210'} value={webhookForm.from} onChange={e => setWebhookForm(p => ({ ...p, from: e.target.value }))} required />
              </div>
              <div className="form-group">
                <label className="form-label">Message / Transcript</label>
                <textarea className="form-textarea" rows={5} placeholder="Example: Hi, I need 10x Paneer Butter Masala and 5x Butter Naan for our office event tomorrow." value={webhookForm.message} onChange={e => setWebhookForm(p => ({ ...p, message: e.target.value }))} required />
              </div>
              <button type="submit" className="btn btn-primary" disabled={webhookLoading}>
                {webhookLoading ? '⏳ Sending...' : '📨 Send Webhook'}
              </button>
            </form>

            {webhookResult && (
              <div style={{ marginTop: 20, padding: '14px 16px', background: webhookResult.success ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)', border: `1px solid ${webhookResult.success ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`, borderRadius: 10 }}>
                {webhookResult.success ? (
                  <>
                    <div style={{ color: '#10b981', fontWeight: 700, marginBottom: 8 }}>✅ Order Created Successfully!</div>
                    <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                      <strong>{webhookResult.order.orderNumber}</strong> — {webhookResult.order.customerName}<br />
                      {webhookResult.order.items?.length} items parsed · ₹{webhookResult.order.total?.toLocaleString('en-IN')}
                    </div>
                  </>
                ) : (
                  <div style={{ color: '#ef4444' }}>❌ {webhookResult.error}</div>
                )}
              </div>
            )}
          </div>

          <div className="card" style={{ fontSize: 13 }}>
            <h3 style={{ marginBottom: 12, fontSize: 15 }}>💡 Sample Messages</h3>
            {[
              { type: 'whatsapp', msg: 'Hi, 10x Paneer Butter Masala, 8x Dal Makhani, 20x Butter Naan for Friday lunch.' },
              { type: 'email', msg: 'Please arrange 15x Veg Biryani, 10x Chicken Tikka, 5x Gulab Jamun for our team of 30.' },
              { type: 'phone', msg: 'I need 25 plates of Chicken Biryani with 10 Butter Naan for board meeting tomorrow afternoon.' },
            ].map((s, i) => (
              <div key={i} style={{ padding: '10px 12px', background: 'var(--bg-elevated)', borderRadius: 8, marginBottom: 8, cursor: 'pointer', border: '1px solid var(--border-subtle)' }}
                onClick={() => setWebhookForm({ type: s.type, from: s.type === 'email' ? 'client@corp.com' : '9876543210', message: s.msg })}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4, fontWeight: 600 }}>
                  {s.type === 'whatsapp' ? '💬' : s.type === 'email' ? '📧' : '📞'} {s.type.toUpperCase()} — Click to use
                </div>
                <div style={{ color: 'var(--text-secondary)' }}>{s.msg}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* API Docs Tab */}
      {tab === 'api' && (
        <div style={{ maxWidth: 800 }}>
          {[
            { title: '🔐 Auth', color: '#6c63ff', endpoints: [
              { method: 'POST', path: '/api/auth/register', desc: 'Register a new user. Body: { name, email, password, role }' },
              { method: 'POST', path: '/api/auth/login', desc: 'Login and get JWT token. Body: { email, password }' },
              { method: 'GET', path: '/api/auth/me', desc: 'Get current authenticated user (requires Bearer token)' },
            ]},
            { title: '📦 Orders', color: '#f97316', endpoints: [
              { method: 'GET', path: '/api/orders', desc: 'List all orders. Query: status, channel, search, from, to' },
              { method: 'POST', path: '/api/orders', desc: 'Create new order. Body: { customerName, items[], channel, ... }' },
              { method: 'PATCH', path: '/api/orders/:id/status', desc: 'Update order status. Body: { status }' },
              { method: 'DELETE', path: '/api/orders/:id', desc: 'Delete order (Admin only)' },
              { method: 'GET', path: '/api/orders/:id/suggestions', desc: 'Smart repeat order suggestions from customer history' },
              { method: 'POST', path: '/api/orders/webhook/whatsapp', desc: 'WhatsApp intake. Body: { from, message }' },
              { method: 'POST', path: '/api/orders/webhook/email', desc: 'Email intake. Body: { from, subject, body }' },
              { method: 'POST', path: '/api/orders/webhook/phone', desc: 'Phone/speech intake. Body: { callerPhone, transcript }' },
              { method: 'POST', path: '/api/orders/webhook/zomato', desc: 'Zomato intake. Body: { from, message }' },
              { method: 'POST', path: '/api/orders/webhook/swiggy', desc: 'Swiggy intake. Body: { from, message }' },
            ]},
            { title: '🧾 Invoices', color: '#10b981', endpoints: [
              { method: 'POST', path: '/api/invoices/generate/:orderId', desc: 'Generate invoice for an order (mock Zoho)' },
              { method: 'POST', path: '/api/invoices/:id/send', desc: 'Send invoice via mock Zoho API' },
            ]},
            { title: '📊 Analytics', color: '#f59e0b', endpoints: [
              { method: 'GET', path: '/api/analytics/summary', desc: 'Overall summary: totals, status breakdown, channel breakdown' },
              { method: 'GET', path: '/api/analytics/daily?days=7', desc: 'Daily order and revenue breakdown' },
              { method: 'GET', path: '/api/analytics/top-customers', desc: 'Top customers by order count' },
            ]},
          ].map(group => (
            <div key={group.title} className="card" style={{ marginBottom: 20 }}>
              <h3 style={{ marginBottom: 16, color: group.color }}>{group.title}</h3>
              {group.endpoints.map((ep, i) => (
                <div key={i} style={{ display: 'flex', gap: 12, padding: '10px 0', borderBottom: i < group.endpoints.length - 1 ? '1px solid var(--border-subtle)' : 'none', alignItems: 'flex-start' }}>
                  <span style={{
                    padding: '3px 10px', borderRadius: 6, fontSize: 11, fontWeight: 700, fontFamily: 'monospace', flexShrink: 0,
                    background: ep.method === 'GET' ? 'rgba(16,185,129,0.15)' : ep.method === 'POST' ? 'rgba(108,99,255,0.15)' : ep.method === 'PATCH' ? 'rgba(245,158,11,0.15)' : 'rgba(239,68,68,0.15)',
                    color: ep.method === 'GET' ? '#34d399' : ep.method === 'POST' ? '#a78bfa' : ep.method === 'PATCH' ? '#fbbf24' : '#f87171',
                  }}>{ep.method}</span>
                  <div>
                    <code style={{ fontSize: 13, color: 'var(--text-brand)', fontFamily: 'monospace' }}>{ep.path}</code>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>{ep.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          ))}
          <div className="card">
            <h3 style={{ marginBottom: 12, color: '#06b6d4' }}>🔌 WebSocket Events</h3>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12 }}>Connect to <code style={{ color: 'var(--text-brand)', fontFamily: 'monospace' }}>ws://localhost:4000</code></p>
            {['ORDER_CREATED', 'ORDER_UPDATED', 'ORDER_STATUS_CHANGED', 'ORDER_DELETED', 'ALERT'].map(ev => (
              <div key={ev} style={{ padding: '8px 12px', background: 'var(--bg-elevated)', borderRadius: 8, marginBottom: 6, fontFamily: 'monospace', fontSize: 13, color: 'var(--text-brand)' }}>
                {ev}
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedOrder && (
        <OrderDetailModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onUpdate={(updated) => setOrders(prev => prev.map(o => o.id === updated.id ? updated : o))}
          isAdmin={true}
        />
      )}
    </div>
  );
}
