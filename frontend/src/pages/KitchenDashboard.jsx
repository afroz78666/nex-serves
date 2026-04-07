import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useWs } from '../context/WsContext';

export default function KitchenDashboard() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addListener } = useWs();

  const fetchOrders = useCallback(async () => {
    try {
      const { data } = await axios.get('/api/orders');
      // Only keep orders that need Chef's attention
      setOrders(data.filter(o => ['new', 'preparing'].includes(o.status)));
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

  const updateStatus = async (id, status) => {
    try {
      await axios.patch(`/api/orders/${id}/status`, { status });
      fetchOrders();
    } catch (err) {
      alert('Failed to update status');
    }
  };

  if (loading) return <div className="page-container"><div className="loading-page"><div className="loading-spinner" /></div></div>;

  return (
    <div className="page-container">
      <div className="page-header" style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: 24, marginBottom: 24 }}>
        <h1>🧑‍🍳 Kitchen Display Screen (KDS)</h1>
        <p>Live active orders needing preparation</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
        {orders.length === 0 ? (
          <div className="empty-state" style={{ gridColumn: '1 / -1' }}>
            <div className="empty-state-icon">✅</div>
            <div className="empty-state-title">Kitchen is clear!</div>
            <p>No active orders require preparation right now.</p>
          </div>
        ) : (
          orders.map(order => (
            <div key={order.id} className="card" style={{ borderLeft: `6px solid ${order.status === 'new' ? 'var(--status-new)' : 'var(--status-preparing)'}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                <span style={{ fontWeight: 800, fontSize: 18, color: 'var(--text-brand)', fontFamily: 'Outfit' }}>{order.orderNumber}</span>
                <span className={`badge badge-${order.status}`}>{order.status}</span>
              </div>
              
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
                <div>⏱️ {new Date(order.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</div>
                {order.tableNumber && <div style={{ color: 'var(--brand-warning)', fontWeight: 700 }}>🍽️ Table {order.tableNumber}</div>}
              </div>

              <div style={{ marginBottom: 16, borderTop: '1px solid var(--border-subtle)', borderBottom: '1px solid var(--border-subtle)', padding: '12px 0' }}>
                {order.items?.map((item, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 15 }}>
                    <span>{item.name}</span>
                    <span style={{ fontWeight: 700, padding: '2px 8px', background: 'var(--bg-elevated)', borderRadius: 6 }}>×{item.qty}</span>
                  </div>
                ))}
              </div>

              {order.specialInstructions && (
                <div style={{ background: 'rgba(239,68,68,0.1)', padding: 12, borderRadius: 8, marginBottom: 16, border: '1px solid rgba(239,68,68,0.2)' }}>
                  <div style={{ fontSize: 11, color: '#ef4444', textTransform: 'uppercase', fontWeight: 700, marginBottom: 4 }}>⚠️ Special Instructions</div>
                  <div style={{ fontSize: 13 }}>{order.specialInstructions}</div>
                </div>
              )}

              <div style={{ display: 'flex', gap: 12 }}>
                {order.status === 'new' && (
                  <button className="btn w-full" style={{ background: 'var(--status-preparing)', color: '#fff', fontSize: 16, padding: '12px' }} onClick={() => updateStatus(order.id, 'preparing')}>
                    Start Preparing
                  </button>
                )}
                {order.status === 'preparing' && (
                  <button className="btn w-full" style={{ background: 'var(--status-ready)', color: '#fff', fontSize: 16, padding: '12px' }} onClick={() => updateStatus(order.id, 'ready')}>
                    Mark as Ready
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
