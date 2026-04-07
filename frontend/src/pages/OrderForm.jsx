import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function OrderForm() {
  const [menu, setMenu] = useState([]);
  const [form, setForm] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    channel: 'web',
    eventDate: '',
    guestCount: '',
    specialInstructions: '',
  });
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);
  const [menuSearch, setMenuSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => { axios.get('/api/menu').then(r => setMenu(r.data)); }, []);

  const categories = ['all', ...new Set(menu.map(m => m.category))];

  const filteredMenu = menu.filter(item => {
    const matchCat = selectedCategory === 'all' || item.category === selectedCategory;
    const matchSearch = item.name.toLowerCase().includes(menuSearch.toLowerCase());
    return matchCat && matchSearch && item.available;
  });

  const addToCart = (item) => {
    setCart(prev => {
      const existing = prev.find(c => c.menuItemId === item.id);
      if (existing) return prev.map(c => c.menuItemId === item.id ? { ...c, qty: c.qty + 1 } : c);
      return [...prev, { menuItemId: item.id, name: item.name, price: item.price, qty: 1 }];
    });
  };

  const updateQty = (menuItemId, qty) => {
    if (qty <= 0) setCart(prev => prev.filter(c => c.menuItemId !== menuItemId));
    else setCart(prev => prev.map(c => c.menuItemId === menuItemId ? { ...c, qty } : c));
  };

  const subtotal = cart.reduce((s, i) => s + i.qty * i.price, 0);
  const tax = Math.round(subtotal * 0.18);
  const total = subtotal + tax;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return setError('Add at least one item to the order');
    setLoading(true);
    setError('');
    try {
      const { data } = await axios.post('/api/orders', {
        ...form,
        guestCount: parseInt(form.guestCount) || 0,
        items: cart,
        channel: form.channel || 'web',
      });
      setSuccess(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create order');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="page-container">
        <div style={{ maxWidth: 500, margin: '80px auto', textAlign: 'center' }}>
          <div style={{ fontSize: 80, marginBottom: 20 }}>🎉</div>
          <h2 style={{ marginBottom: 12 }}>Order Placed Successfully!</h2>
          <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 12, padding: 20, marginBottom: 24 }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: '#10b981', fontFamily: 'Outfit' }}>{success.orderNumber}</div>
            <div style={{ color: 'var(--text-secondary)', marginTop: 6 }}>Total: <strong>₹{success.total?.toLocaleString('en-IN')}</strong></div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>Status: New · Channel: {success.channel}</div>
          </div>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>📋 View Dashboard</button>
            <button className="btn btn-secondary" onClick={() => { setSuccess(null); setCart([]); setForm({ customerName: '', customerPhone: '', customerEmail: '', channel: 'web', eventDate: '', guestCount: '', specialInstructions: '' }); }}>➕ New Order</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>➕ New Order</h1>
        <p>Create an order from any channel — web, phone, WhatsApp or email</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 24, alignItems: 'start' }}>
          {/* Left: Customer + Menu */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {/* Customer Info */}
            <div className="card">
              <h3 style={{ marginBottom: 18, fontSize: 16 }}>👤 Customer Details</h3>
              <div className="grid-2" style={{ gap: 14 }}>
                <div className="form-group">
                  <label className="form-label">Customer Name *</label>
                  <input className="form-input" placeholder="Rahul Sharma" value={form.customerName} required onChange={e => setForm(p => ({ ...p, customerName: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Channel</label>
                  <select className="form-select" value={form.channel} onChange={e => setForm(p => ({ ...p, channel: e.target.value }))}>
                    <option value="web">🌐 Web</option>
                    <option value="phone">📞 Phone</option>
                    <option value="whatsapp">💬 WhatsApp</option>
                    <option value="email">📧 Email</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Phone Number *</label>
                  <input className="form-input" placeholder="+91 9876543210" value={form.customerPhone} required onChange={e => setForm(p => ({ ...p, customerPhone: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input className="form-input" type="email" placeholder="customer@example.com" value={form.customerEmail} onChange={e => setForm(p => ({ ...p, customerEmail: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Event Date</label>
                  <input className="form-input" type="date" value={form.eventDate} onChange={e => setForm(p => ({ ...p, eventDate: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Guest Count</label>
                  <input className="form-input" type="number" min="1" placeholder="e.g. 50" value={form.guestCount} onChange={e => setForm(p => ({ ...p, guestCount: e.target.value }))} />
                </div>
              </div>
              <div className="form-group" style={{ marginTop: 14 }}>
                <label className="form-label">Special Instructions</label>
                <textarea className="form-textarea" rows={2} placeholder="Dietary restrictions, delivery notes, etc..." value={form.specialInstructions} onChange={e => setForm(p => ({ ...p, specialInstructions: e.target.value }))} />
              </div>
            </div>

            {/* Menu */}
            <div className="card">
              <h3 style={{ marginBottom: 16, fontSize: 16 }}>🍽️ Menu Items</h3>
              <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
                <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
                  <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>🔍</span>
                  <input className="form-input" style={{ paddingLeft: 36 }} placeholder="Search menu..." value={menuSearch} onChange={e => setMenuSearch(e.target.value)} />
                </div>
                <select className="form-select" style={{ width: 160 }} value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)}>
                  {categories.map(c => <option key={c} value={c}>{c === 'all' ? 'All Categories' : c}</option>)}
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 10 }}>
                {filteredMenu.map(item => {
                  const inCart = cart.find(c => c.menuItemId === item.id);
                  return (
                    <div
                      key={item.id}
                      style={{
                        padding: '12px', borderRadius: 10,
                        background: inCart ? 'rgba(108,99,255,0.12)' : 'var(--bg-elevated)',
                        border: `1px solid ${inCart ? 'rgba(108,99,255,0.4)' : 'var(--border-subtle)'}`,
                        cursor: 'pointer', transition: 'all 0.2s',
                      }}
                      onClick={() => addToCart(item)}
                    >
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{item.category}</div>
                      <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 6 }}>{item.name}</div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontWeight: 700, color: '#f59e0b', fontSize: 14 }}>₹{item.price}</span>
                        {inCart
                          ? <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <button type="button" style={{ width: 22, height: 22, borderRadius: 6, border: '1px solid var(--border-default)', background: 'var(--bg-surface)', cursor: 'pointer', color: 'var(--text-primary)', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={e => { e.stopPropagation(); updateQty(item.id, inCart.qty - 1); }}>−</button>
                              <span style={{ fontWeight: 700, fontSize: 13 }}>{inCart.qty}</span>
                              <button type="button" style={{ width: 22, height: 22, borderRadius: 6, border: '1px solid var(--border-default)', background: 'var(--bg-surface)', cursor: 'pointer', color: 'var(--text-primary)', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={e => { e.stopPropagation(); updateQty(item.id, inCart.qty + 1); }}>+</button>
                            </div>
                          : <span style={{ fontSize: 11, color: 'var(--text-brand)' }}>+ Add</span>
                        }
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Cart */}
          <div>
            <div className="card" style={{ position: 'sticky', top: 20 }}>
              <h3 style={{ marginBottom: 16, fontSize: 16 }}>🛒 Order Summary</h3>
              {cart.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '32px 16px', color: 'var(--text-muted)' }}>
                  <div style={{ fontSize: 40, marginBottom: 8 }}>🛒</div>
                  <p style={{ fontSize: 13 }}>Add items from the menu</p>
                </div>
              ) : (
                <>
                  <div style={{ maxHeight: 340, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {cart.map(item => (
                      <div key={item.menuItemId} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', background: 'var(--bg-elevated)', borderRadius: 8 }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 600, fontSize: 13 }} className="truncate">{item.name}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>₹{item.price} × {item.qty}</div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <button type="button" className="btn btn-secondary btn-sm btn-icon" style={{ width: 24, height: 24, padding: 0, fontSize: 14 }} onClick={() => updateQty(item.menuItemId, item.qty - 1)}>−</button>
                          <span style={{ fontWeight: 700, fontSize: 14, minWidth: 20, textAlign: 'center' }}>{item.qty}</span>
                          <button type="button" className="btn btn-secondary btn-sm btn-icon" style={{ width: 24, height: 24, padding: 0, fontSize: 14 }} onClick={() => updateQty(item.menuItemId, item.qty + 1)}>+</button>
                        </div>
                        <div style={{ fontWeight: 700, fontSize: 13, color: '#f59e0b', minWidth: 60, textAlign: 'right' }}>₹{item.qty * item.price}</div>
                      </div>
                    ))}
                  </div>

                  <div style={{ borderTop: '1px solid var(--border-subtle)', marginTop: 16, paddingTop: 16 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>
                      <span>Subtotal</span><span>₹{subtotal.toLocaleString('en-IN')}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12 }}>
                      <span>GST (18%)</span><span>₹{tax.toLocaleString('en-IN')}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 22, color: '#f59e0b', fontFamily: 'Outfit' }}>
                      <span>Total</span><span>₹{total.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </>
              )}

              {error && <div style={{ marginTop: 12, padding: '10px 14px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, color: '#ef4444', fontSize: 13 }}>{error}</div>}

              <button type="submit" className="btn btn-primary btn-lg w-full" style={{ marginTop: 20 }} disabled={loading || cart.length === 0}>
                {loading ? '⏳ Placing Order...' : `🚀 Place Order · ₹${total.toLocaleString('en-IN')}`}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
