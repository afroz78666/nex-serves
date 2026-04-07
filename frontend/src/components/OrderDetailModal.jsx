import React, { useState } from 'react';
import axios from 'axios';
import ChannelBadge from './ChannelBadge';
import InvoiceModal from './InvoiceModal';

const STATUS_OPTIONS = ['new', 'preparing', 'ready', 'delivered', 'billed'];
const STATUS_LABELS = { new: 'New', preparing: 'Preparing', ready: 'Ready', delivered: 'Delivered', billed: 'Billed' };
const STATUS_ICONS = { new: '🆕', preparing: '🧑‍🍳', ready: '🔔', delivered: '🚚', billed: '💰' };

export default function OrderDetailModal({ order: initialOrder, onClose, onUpdate, isAdmin }) {
  const [order, setOrder] = useState(initialOrder);
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState({ notes: order.notes, specialInstructions: order.specialInstructions, assignedTo: order.assignedTo || '' });
  const [showInvoice, setShowInvoice] = useState(false);
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const updateStatus = async (status) => {
    setLoading(true);
    try {
      const { data } = await axios.patch(`/api/orders/${order.id}/status`, { status });
      setOrder(data);
      if (onUpdate) onUpdate(data);
    } catch {}
    setLoading(false);
  };

  const saveEdit = async () => {
    setLoading(true);
    try {
      const { data } = await axios.patch(`/api/orders/${order.id}`, editData);
      setOrder(data);
      if (onUpdate) onUpdate(data);
      setEditing(false);
    } catch {}
    setLoading(false);
  };

  const loadSuggestions = async () => {
    if (showSuggestions) { setShowSuggestions(false); return; }
    try {
      const { data } = await axios.get(`/api/orders/${order.id}/suggestions`);
      setSuggestions(data);
      setShowSuggestions(true);
    } catch {}
  };

  const statusColor = { new: '#6c63ff', preparing: '#f97316', ready: '#10b981', delivered: '#8b5cf6', billed: '#f59e0b' };
  const total = order.total?.toLocaleString('en-IN');

  return (
    <>
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
          {/* Header */}
          <div className="modal-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: `${statusColor[order.status]}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>
                {STATUS_ICONS[order.status]}
              </div>
              <div>
                <h2 style={{ fontSize: 18, marginBottom: 2 }}>{order.orderNumber}</h2>
                <ChannelBadge channel={order.channel} />
              </div>
            </div>
            <button className="btn btn-secondary btn-sm btn-icon" onClick={onClose}>✕</button>
          </div>

          <div className="modal-body" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
            {/* Left Col */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* Customer Info */}
              <div className="card" style={{ padding: 18 }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 12, fontWeight: 600 }}>Customer</div>
                <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>{order.customerName}</div>
                {order.customerPhone && <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 2 }}>📞 {order.customerPhone}</div>}
                {order.customerEmail && <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 2 }}>📧 {order.customerEmail}</div>}
                {order.tableNumber && <div style={{ fontSize: 14, color: 'var(--brand-warning)', fontWeight: 700, marginTop: 4 }}>🍽️ Table {order.tableNumber}</div>}
                {order.eventDate && <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>📅 Event: {order.eventDate}</div>}
                {order.guestCount > 0 && <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>👥 {order.guestCount} guests</div>}
              </div>

              {/* Status Flow */}
              <div className="card" style={{ padding: 18 }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 12, fontWeight: 600 }}>Order Status</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {STATUS_OPTIONS.map(s => (
                    <button
                      key={s}
                      onClick={() => updateStatus(s)}
                      disabled={loading}
                      style={{
                        padding: '9px 14px',
                        borderRadius: 8,
                        border: `1px solid ${order.status === s ? statusColor[s] + '66' : 'var(--border-subtle)'}`,
                        background: order.status === s ? `${statusColor[s]}18` : 'var(--bg-elevated)',
                        color: order.status === s ? statusColor[s] : 'var(--text-secondary)',
                        cursor: loading ? 'not-allowed' : 'pointer',
                        display: 'flex', alignItems: 'center', gap: 8,
                        fontWeight: order.status === s ? 700 : 500,
                        fontSize: 13,
                        transition: 'all 0.2s',
                        fontFamily: 'Inter, sans-serif',
                      }}
                    >
                      <span>{STATUS_ICONS[s]}</span>
                      <span>{STATUS_LABELS[s]}</span>
                      {order.status === s && <span style={{ marginLeft: 'auto', fontSize: 11 }}>● CURRENT</span>}
                    </button>
                  ))}
                </div>
              </div>

              {/* Smart Suggestions */}
              {order.customerPhone && (
                <div className="card" style={{ padding: 18 }}>
                  <button onClick={loadSuggestions} className="btn btn-secondary w-full" style={{ fontSize: 13 }}>
                    🔮 {showSuggestions ? 'Hide' : 'Show'} Repeat Order Suggestions
                  </button>
                  {showSuggestions && (
                    <div style={{ marginTop: 12 }}>
                      {suggestions.length === 0
                        ? <p style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', padding: '16px' }}>No previous orders found</p>
                        : suggestions.map(s => (
                          <div key={s.id} style={{ padding: '10px', borderRadius: 8, background: 'var(--bg-elevated)', marginBottom: 8, fontSize: 13 }}>
                            <div style={{ fontWeight: 600 }}>{s.orderNumber}</div>
                            <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>{s.items?.length} items • ₹{s.total?.toLocaleString('en-IN')} • {new Date(s.createdAt).toLocaleDateString('en-IN')}</div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Col */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* Items */}
              <div className="card" style={{ padding: 18 }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 12, fontWeight: 600 }}>Order Items</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 200, overflowY: 'auto' }}>
                  {order.items?.map((item, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', background: 'var(--bg-elevated)', borderRadius: 8, fontSize: 13 }}>
                      <span style={{ fontWeight: 500 }}>{item.name} <span style={{ color: 'var(--text-muted)' }}>×{item.qty}</span></span>
                      <span style={{ fontWeight: 600, color: 'var(--brand-secondary)' }}>₹{(item.qty * item.price).toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border-subtle)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>
                    <span>Subtotal</span><span>₹{order.subtotal?.toLocaleString('en-IN')}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--text-muted)', marginBottom: 8 }}>
                    <span>GST 18%</span><span>₹{order.tax?.toLocaleString('en-IN')}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 18, color: 'var(--brand-secondary)' }}>
                    <span>TOTAL</span><span>₹{total}</span>
                  </div>
                </div>
              </div>

              {/* Notes / Edit */}
              {editing ? (
                <div className="card" style={{ padding: 18 }}>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 12, fontWeight: 600 }}>Edit Details</div>
                  <div className="form-group" style={{ marginBottom: 12 }}>
                    <label className="form-label">Special Instructions</label>
                    <textarea className="form-textarea" rows={3} value={editData.specialInstructions} onChange={e => setEditData(p => ({ ...p, specialInstructions: e.target.value }))} />
                  </div>
                  <div className="form-group" style={{ marginBottom: 12 }}>
                    <label className="form-label">Staff Notes</label>
                    <textarea className="form-textarea" rows={2} value={editData.notes} onChange={e => setEditData(p => ({ ...p, notes: e.target.value }))} />
                  </div>
                  <div className="form-group" style={{ marginBottom: 12 }}>
                    <label className="form-label">Assigned To</label>
                    <input className="form-input" value={editData.assignedTo} onChange={e => setEditData(p => ({ ...p, assignedTo: e.target.value }))} placeholder="Staff name or email" />
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-primary btn-sm" onClick={saveEdit} disabled={loading}>💾 Save</button>
                    <button className="btn btn-secondary btn-sm" onClick={() => setEditing(false)}>Cancel</button>
                  </div>
                </div>
              ) : (
                <div className="card" style={{ padding: 18 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', fontWeight: 600 }}>Details</div>
                    {isAdmin && <button className="btn btn-secondary btn-sm" onClick={() => setEditing(true)}>✏️ Edit</button>}
                  </div>
                  {order.specialInstructions && (
                    <div style={{ marginBottom: 10 }}>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Special Instructions</div>
                      <div style={{ fontSize: 13, background: 'var(--bg-elevated)', padding: '8px 12px', borderRadius: 8 }}>{order.specialInstructions}</div>
                    </div>
                  )}
                  {order.notes && (
                    <div style={{ marginBottom: 10 }}>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Staff Notes</div>
                      <div style={{ fontSize: 13, background: 'var(--bg-elevated)', padding: '8px 12px', borderRadius: 8 }}>{order.notes}</div>
                    </div>
                  )}
                  {order.assignedTo && (
                    <div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Assigned To</div>
                      <div style={{ fontSize: 13 }}>👤 {order.assignedTo}</div>
                    </div>
                  )}
                  <div style={{ marginTop: 12, fontSize: 12, color: 'var(--text-muted)' }}>
                    Created: {new Date(order.createdAt).toLocaleString('en-IN')}
                  </div>
                </div>
              )}

              {/* Invoice Button */}
              {(order.status === 'delivered' || order.status === 'billed') && (
                <button className="btn btn-success w-full" onClick={() => setShowInvoice(true)}>
                  🧾 {order.status === 'billed' ? 'View Invoice' : 'Generate Invoice'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {showInvoice && (
        <InvoiceModal
          order={order}
          onClose={() => setShowInvoice(false)}
          onGenerated={(inv) => { setOrder(p => ({ ...p, status: 'billed' })); if (onUpdate) onUpdate({ ...order, status: 'billed' }); }}
        />
      )}
    </>
  );
}
