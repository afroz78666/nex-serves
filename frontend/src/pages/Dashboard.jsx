import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import ChannelBadge from '../components/ChannelBadge';
import OrderDetailModal from '../components/OrderDetailModal';
import { useWs } from '../context/WsContext';
import { useAuth } from '../context/AuthContext';

const COLUMNS = [
  { key: 'new',       label: 'New Orders', icon: '🆕', color: '#6c63ff' },
  { key: 'preparing', label: 'Preparing',  icon: '🧑‍🍳', color: '#f97316' },
  { key: 'ready',     label: 'Ready',      icon: '🔔', color: '#10b981' },
  { key: 'delivered', label: 'Delivered',  icon: '🚚', color: '#8b5cf6' },
  { key: 'billed',    label: 'Billed',     icon: '💰', color: '#f59e0b' },
];

const CHANNELS = ['all', 'phone', 'whatsapp', 'email', 'web', 'zomato', 'swiggy', 'offline'];

function StatCard({ icon, label, value, sub, gradient }) {
  return (
    <div className="stat-card" style={{ '--card-gradient': gradient }}>
      <div className="stat-icon" style={{ background: gradient || 'rgba(108,99,255,0.15)' }}>
        {icon}
      </div>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      {sub && <div className="stat-change">{sub}</div>}
    </div>
  );
}

function OrderCard({ order, onClick }) {
  const timeAgo = (date) => {
    const mins = Math.floor((Date.now() - new Date(date)) / 60000);
    if (mins < 60) return `${mins}m ago`;
    if (mins < 1440) return `${Math.floor(mins / 60)}h ago`;
    return `${Math.floor(mins / 1440)}d ago`;
  };

  const isStale = order.status === 'new' && (Date.now() - new Date(order.createdAt)) > 30 * 60 * 1000;

  return (
    <div className={`order-card ${order.status}`} onClick={() => onClick(order)}
      style={isStale ? { borderColor: 'rgba(239,68,68,0.4)', boxShadow: '0 0 0 1px rgba(239,68,68,0.2)' } : {}}>
      {isStale && <div style={{ fontSize: 10, color: '#ef4444', fontWeight: 600, marginBottom: 6, letterSpacing: '0.5px' }}>⚠️ WAITING &gt;30 MIN</div>}
      <div className="order-card-top">
        <div className="order-number">{order.orderNumber}</div>
        <ChannelBadge channel={order.channel} />
      </div>
      <div className="order-customer">{order.customerName}</div>
      <div className="order-meta">
        {order.items?.length} item{order.items?.length !== 1 ? 's' : ''}
        {order.guestCount > 0 && ` · ${order.guestCount} guests`}
        {order.tableNumber && <span style={{ color: 'var(--brand-warning)', fontWeight: 600 }}> · Table {order.tableNumber}</span>}
        {order.eventDate && ` · 📅 ${order.eventDate}`}
      </div>
      <div className="order-footer">
        <div className="order-amount">₹{order.total?.toLocaleString('en-IN')}</div>
        <div className="order-time">{timeAgo(order.createdAt)}</div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [orders, setOrders] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [channelFilter, setChannelFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const { addListener } = useWs();
  const { user } = useAuth();

  const fetchOrders = useCallback(async () => {
    try {
      const [ordersRes, summaryRes] = await Promise.all([
        axios.get('/api/orders'),
        axios.get('/api/analytics/summary'),
      ]);
      setOrders(ordersRes.data);
      setSummary(summaryRes.data);
    } catch {}
    setLoading(false);
  }, []);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  useEffect(() => {
    return addListener((event) => {
      if (['ORDER_CREATED', 'ORDER_UPDATED', 'ORDER_STATUS_CHANGED', 'ORDER_DELETED'].includes(event.type)) {
        fetchOrders();
      }
    });
  }, [addListener, fetchOrders]);

  const handleOrderUpdate = (updated) => {
    setOrders(prev => prev.map(o => o.id === updated.id ? updated : o));
    if (selectedOrder?.id === updated.id) setSelectedOrder(updated);
  };

  const filteredOrders = orders.filter(o => {
    const matchChannel = channelFilter === 'all' || o.channel === channelFilter;
    const matchSearch = !search ||
      o.customerName.toLowerCase().includes(search.toLowerCase()) ||
      o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      o.customerPhone.includes(search);
    return matchChannel && matchSearch;
  });

  const getColumnOrders = (status) => filteredOrders.filter(o => o.status === status);

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-page">
          <div className="loading-spinner" />
          <p>Loading orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <h1>📋 Order Dashboard</h1>
        <p>Real-time view of all catering orders across channels</p>
      </div>

      {/* Stats */}
      {summary && (
        <div className="stats-grid">
          <StatCard icon="📦" label="Total Orders" value={summary.totalOrders} sub={`${summary.todayOrders} today`} gradient="linear-gradient(135deg,#6c63ff,#a78bfa)" />
          <StatCard icon="🆕" label="New Orders" value={summary.byStatus.new} sub={summary.byStatus.new > 0 ? '⚡ Needs attention' : '✅ All clear'} gradient="linear-gradient(135deg,#6c63ff,#818cf8)" />
          <StatCard icon="🧑‍🍳" label="Preparing" value={summary.byStatus.preparing} gradient="linear-gradient(135deg,#f97316,#fb923c)" />
          <StatCard icon="🔔" label="Ready" value={summary.byStatus.ready} gradient="linear-gradient(135deg,#10b981,#34d399)" />
          <StatCard icon="💰" label="Total Revenue" value={`₹${(summary.totalRevenue / 1000).toFixed(1)}K`} sub={`Today: ₹${summary.todayRevenue?.toLocaleString('en-IN')}`} gradient="linear-gradient(135deg,#f59e0b,#fbbf24)" />
          <StatCard icon="📊" label="Pending" value={summary.pendingOrders} sub="New + Prep + Ready" gradient="linear-gradient(135deg,#ef4444,#f87171)" />
        </div>
      )}

      {/* Filters */}
      <div className="filters-bar">
        <div style={{ position: 'relative', flex: 1, maxWidth: 320 }}>
          <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>🔍</span>
          <input
            className="form-input"
            style={{ paddingLeft: 36, borderRadius: 'var(--radius-full)' }}
            placeholder="Search orders, customers..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        {CHANNELS.map(ch => (
          <button
            key={ch}
            className={`filter-chip ${channelFilter === ch ? 'active' : ''}`}
            onClick={() => setChannelFilter(ch)}
          >
            {ch === 'all' ? '🌐 All' : ch === 'phone' ? '📞 Phone' : ch === 'whatsapp' ? '💬 WhatsApp' : ch === 'email' ? '📧 Email' : ch === 'web' ? '🌐 Web' : ch === 'zomato' ? '🛵 Zomato' : ch === 'swiggy' ? '🛵 Swiggy' : '🍽️ Offline'}
            {ch !== 'all' && <span style={{ marginLeft: 4, fontSize: 11, opacity: 0.7 }}>({orders.filter(o => o.channel === ch).length})</span>}
          </button>
        ))}
        <span style={{ color: 'var(--text-muted)', fontSize: 13, marginLeft: 'auto' }}>
          {filteredOrders.length} order{filteredOrders.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Kanban Board */}
      <div className="kanban-board">
        {COLUMNS.map(col => {
          const colOrders = getColumnOrders(col.key);
          return (
            <div key={col.key} className="kanban-column">
              <div className="kanban-col-header" style={{ background: `${col.color}0d`, borderBottom: `2px solid ${col.color}33` }}>
                <div className="kanban-col-title" style={{ color: col.color }}>
                  {col.icon} {col.label}
                </div>
                <span className="kanban-col-count" style={{ color: col.color, borderColor: `${col.color}33` }}>
                  {colOrders.length}
                </span>
              </div>
              <div className="kanban-cards">
                {colOrders.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px 16px', color: 'var(--text-muted)', fontSize: 13 }}>
                    <div style={{ fontSize: 28, marginBottom: 8, opacity: 0.4 }}>📭</div>
                    No orders
                  </div>
                ) : (
                  colOrders.map(order => (
                    <OrderCard key={order.id} order={order} onClick={setSelectedOrder} />
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <OrderDetailModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onUpdate={handleOrderUpdate}
          isAdmin={user?.role === 'admin'}
        />
      )}
    </div>
  );
}
