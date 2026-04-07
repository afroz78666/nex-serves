import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function WaiterDashboard() {
  const [menu, setMenu] = useState([]);
  const [categories, setCategories] = useState([]);
  const [cart, setCart] = useState([]);
  const [tableNumber, setTableNumber] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    axios.get('/api/menu').then(({ data }) => {
      setMenu(data);
      const cats = ['All', ...new Set(data.map(i => i.category))];
      setCategories(cats);
      setLoading(false);
    });
  }, []);

  const addToCart = (item) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) return prev.map(i => i.id === item.id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { ...item, qty: 1 }];
    });
  };

  const updateQty = (id, delta) => {
    setCart(prev => prev.map(i => {
      if (i.id === id) return { ...i, qty: Math.max(0, i.qty + delta) };
      return i;
    }).filter(i => i.qty > 0));
  };

  const getSubtotal = () => cart.reduce((s, i) => s + i.price * i.qty, 0);

  const placeOrder = async () => {
    if (cart.length === 0) return alert('Cart is empty');
    if (!tableNumber) return alert('Table number is required');
    if (!customerName) return alert('Customer Name is required');

    setSubmitting(true);
    setSuccess('');
    try {
      await axios.post('/api/orders', {
        customerName,
        customerPhone,
        tableNumber: parseInt(tableNumber),
        channel: 'offline', // Using offline for waiter dine-in
        specialInstructions,
        items: cart.map(i => ({ menuItemId: i.id, name: i.name, qty: i.qty, price: i.price }))
      });
      setSuccess(`Order for Table ${tableNumber} placed successfully!`);
      setCart([]);
      setTableNumber('');
      setCustomerName('');
      setCustomerPhone('');
      setSpecialInstructions('');
      setTimeout(() => setSuccess(''), 5000);
    } catch (err) {
      alert('Failed to place order');
    }
    setSubmitting(false);
  };

  if (loading) return <div className="page-container"><div className="loading-spinner" /></div>;

  const filteredMenu = selectedCategory === 'All' ? menu : menu.filter(m => m.category === selectedCategory);

  return (
    <div className="page-container" style={{ display: 'flex', gap: 24, height: '100%', paddingBottom: 0 }}>
      {/* Left: Menu Grid */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div className="page-header" style={{ marginBottom: 16 }}>
          <h1>🍽️ Waiter POS</h1>
          <p>Dine-in Order Entry</p>
        </div>

        {/* Categories */}
        <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 12, marginBottom: 16, flexShrink: 0 }}>
          {categories.map(c => (
            <button key={c} className={`filter-chip ${selectedCategory === c ? 'active' : ''}`} onClick={() => setSelectedCategory(c)}>
              {c}
            </button>
          ))}
        </div>

        {/* Menu Items */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16, overflowY: 'auto', paddingRight: 8, paddingBottom: 32 }}>
          {filteredMenu.map(item => {
            const inCart = cart.find(c => c.id === item.id);
            return (
              <div key={item.id} className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', cursor: 'pointer', transition: 'all 0.1s' }} onClick={() => addToCart(item)}>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>{item.category}</div>
                <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 8, flex: 1 }}>{item.name}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 700, color: 'var(--brand-secondary)' }}>₹{item.price}</span>
                  {inCart ? (
                    <div style={{ background: 'var(--brand-primary)', color: '#fff', padding: '2px 8px', borderRadius: 12, fontSize: 12, fontWeight: 700 }}>
                      {inCart.qty} In Cart
                    </div>
                  ) : (
                    <span style={{ color: 'var(--brand-primary)', fontSize: 20 }}>+</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right: Cart & Checkout */}
      <div style={{ width: 360, background: 'var(--bg-card)', borderLeft: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column', pading: 0, margin: '-32px -32px -32px 0' }}>
        <div style={{ padding: 24, borderBottom: '1px solid var(--border-subtle)', background: 'var(--bg-surface)' }}>
          <h2 style={{ fontSize: 18, marginBottom: 16 }}>Current Order</h2>
          <div className="form-group" style={{ marginBottom: 16 }}>
            <label className="form-label" style={{ color: 'var(--brand-warning)' }}>Table Number *</label>
            <input type="number" className="form-input" style={{ fontSize: 18, fontWeight: 700, padding: 12 }} placeholder="e.g. 5" value={tableNumber} onChange={e => setTableNumber(e.target.value)} />
          </div>
          <div className="form-group" style={{ marginBottom: 16 }}>
            <label className="form-label">Customer Name *</label>
            <input type="text" className="form-input" placeholder="e.g. John Doe" value={customerName} onChange={e => setCustomerName(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Phone Number (Optional)</label>
            <input type="text" className="form-input" placeholder="+91..." value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} />
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
          {cart.length === 0 ? (
            <div className="empty-state" style={{ padding: '40px 0' }}>
              <div className="empty-state-icon" style={{ fontSize: 32 }}>🛒</div>
              <div className="empty-state-title" style={{ fontSize: 15 }}>Cart is empty</div>
              <p>Select items to add</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {cart.map(item => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-elevated)', padding: '12px 16px', borderRadius: 8 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{item.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--brand-secondary)' }}>₹{item.price}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'var(--bg-card)', padding: 4, borderRadius: 6, border: '1px solid var(--border-subtle)' }}>
                    <button style={{ width: 28, height: 28, borderRadius: 4, border: 'none', background: 'var(--bg-hover)', color: 'var(--text-primary)', cursor: 'pointer', fontWeight: 700 }} onClick={() => updateQty(item.id, -1)}>−</button>
                    <span style={{ width: 16, textAlign: 'center', fontWeight: 600, fontSize: 14 }}>{item.qty}</span>
                    <button style={{ width: 28, height: 28, borderRadius: 4, border: 'none', background: 'var(--bg-hover)', color: 'var(--text-primary)', cursor: 'pointer', fontWeight: 700 }} onClick={() => updateQty(item.id, 1)}>+</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {cart.length > 0 && (
            <div className="form-group" style={{ marginTop: 24 }}>
              <label className="form-label">Special Instructions (Kitchen)</label>
              <textarea className="form-textarea" rows={2} placeholder="Less spicy, no onions, etc." value={specialInstructions} onChange={e => setSpecialInstructions(e.target.value)} />
            </div>
          )}
        </div>

        <div style={{ padding: 24, borderTop: '1px solid var(--border-subtle)', background: 'var(--bg-surface)' }}>
          {success && (
            <div style={{ padding: 12, background: 'rgba(16,185,129,0.1)', color: '#10b981', borderRadius: 8, fontSize: 13, marginBottom: 16, textAlign: 'center', fontWeight: 600 }}>
              {success}
            </div>
          )}
          
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, fontSize: 14, color: 'var(--text-secondary)' }}>
            <span>Items: {cart.reduce((s, i) => s + i.qty, 0)}</span>
            <span style={{ fontWeight: 700, fontSize: 20, color: 'var(--brand-secondary)' }}>₹{getSubtotal().toLocaleString('en-IN')}</span>
          </div>

          <button 
            className="btn btn-primary btn-lg w-full" 
            style={{ padding: 16, fontSize: 16, display: 'flex', justifyContent: 'center' }}
            disabled={cart.length === 0 || !tableNumber || !customerName || submitting}
            onClick={placeOrder}
          >
            {submitting ? 'Sending to Kitchen...' : 'Send to Kitchen 👨‍🍳'}
          </button>
        </div>
      </div>
    </div>
  );
}
