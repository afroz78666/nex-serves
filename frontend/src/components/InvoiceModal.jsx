import React, { useState } from 'react';
import axios from 'axios';

export default function InvoiceModal({ order, onClose, onGenerated }) {
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const generateInvoice = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await axios.post(`/api/invoices/generate/${order.id}`);
      setInvoice(data);
      if (onGenerated) onGenerated(data);
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to generate invoice');
    } finally {
      setLoading(false);
    }
  };

  const sendInvoice = async () => {
    setSending(true);
    try {
      const { data } = await axios.post(`/api/invoices/${invoice.id}/send`);
      setSent(true);
      setInvoice(data.invoice);
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to send invoice');
    } finally {
      setSending(false);
    }
  };

  const printInvoice = () => {
    const printWin = window.open('', '_blank');
    printWin.document.write(`
      <html><head><title>Invoice ${invoice.invoiceNumber}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 40px; color: #111; }
        h1 { color: #6c63ff; } h3 { color: #444; }
        table { width: 100%; border-collapse: collapse; margin: 16px 0; }
        th { background: #f3f4f6; padding: 10px; font-size: 12px; text-align: left; border: 1px solid #e5e7eb; }
        td { padding: 10px; border: 1px solid #e5e7eb; font-size: 13px; }
        .total { font-weight: bold; background: #f9f9ff; }
        .header { display: flex; justify-content: space-between; margin-bottom: 30px; }
        .company { font-size: 22px; font-weight: bold; color: #6c63ff; }
        .badge { display: inline-block; padding: 4px 12px; background: #e0dfff; color: #6c63ff; border-radius: 20px; font-size: 12px; }
      </style></head><body>
      <div class="header">
        <div><div class="company">🍽️ CaterOMS</div><p>Corporate Catering Services</p></div>
        <div style="text-align:right">
          <div style="font-size:20px;font-weight:bold">INVOICE</div>
          <div class="badge">${invoice.invoiceNumber}</div>
          ${invoice.zohoInvoiceId ? `<div style="font-size:11px;color:#666;margin-top:4px">Zoho: ${invoice.zohoInvoiceId}</div>` : ''}
        </div>
      </div>
      <div style="display:flex;gap:40px;margin-bottom:24px">
        <div><h3>Bill To:</h3><p><strong>${invoice.customerName}</strong><br/>${invoice.customerEmail}<br/>${invoice.customerPhone || ''}</p></div>
        <div><h3>Details:</h3><p>Order: <strong>${invoice.orderNumber}</strong><br/>Date: ${new Date(invoice.createdAt).toLocaleDateString('en-IN')}<br/>Due: ${invoice.dueDate}</p></div>
      </div>
      <table>
        <thead><tr><th>Item</th><th>Qty</th><th>Unit Price</th><th>Total</th></tr></thead>
        <tbody>
          ${invoice.items.map(i => `<tr><td>${i.name}</td><td>${i.qty}</td><td>₹${i.price}</td><td>₹${i.qty * i.price}</td></tr>`).join('')}
          <tr class="total"><td colspan="3">Subtotal</td><td>₹${invoice.subtotal}</td></tr>
          <tr class="total"><td colspan="3">GST (18%)</td><td>₹${invoice.tax}</td></tr>
          <tr class="total" style="font-size:15px"><td colspan="3"><strong>TOTAL</strong></td><td><strong>₹${invoice.total}</strong></td></tr>
        </tbody>
      </table>
      <p style="margin-top:24px;color:#666;font-size:13px">Payment due within 15 days. Thank you for your business!</p>
    </body></html>`);
    printWin.document.close();
    printWin.print();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>🧾 Invoice — {order.orderNumber}</h2>
          <button className="btn btn-secondary btn-sm btn-icon" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          {error && (
            <div style={{ padding: '12px 16px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, color: '#ef4444', marginBottom: 16, fontSize: 14 }}>
              {error}
            </div>
          )}

          {!invoice ? (
            <div style={{ textAlign: 'center', padding: '40px 20px' }}>
              <div style={{ fontSize: 64, marginBottom: 16 }}>🧾</div>
              <h3 style={{ marginBottom: 8 }}>Generate Invoice for {order.customerName}</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 8 }}>Order Total: <strong style={{ color: 'var(--brand-secondary)', fontSize: 20 }}>₹{order.total?.toLocaleString('en-IN')}</strong></p>
              <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 24 }}>{order.items?.length} items • {order.guestCount} guests</p>
              <button className="btn btn-primary btn-lg" onClick={generateInvoice} disabled={loading}>
                {loading ? <span className="loading-spinner" style={{ width: 20, height: 20, borderWidth: 2 }} /> : '⚡ Generate Invoice'}
              </button>
            </div>
          ) : (
            <>
              {sent && (
                <div style={{ padding: '12px 16px', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 8, color: '#10b981', marginBottom: 16, fontSize: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                  ✅ Invoice sent via Zoho! ID: {invoice.zohoInvoiceId}
                </div>
              )}

              <div className="invoice-print">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
                  <div>
                    <div style={{ fontSize: 22, fontWeight: 800, color: '#6c63ff', marginBottom: 4 }}>🍽️ CaterOMS</div>
                    <div style={{ fontSize: 13, color: '#666' }}>Corporate Catering Services</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 20, fontWeight: 800 }}>INVOICE</div>
                    <div style={{ display: 'inline-block', padding: '4px 12px', background: '#e0dfff', color: '#6c63ff', borderRadius: 20, fontSize: 13, fontWeight: 700 }}>{invoice.invoiceNumber}</div>
                    {invoice.zohoInvoiceId && <div style={{ fontSize: 11, color: '#888', marginTop: 4 }}>Zoho: {invoice.zohoInvoiceId}</div>}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 40, marginBottom: 24 }}>
                  <div>
                    <div style={{ fontWeight: 700, marginBottom: 6 }}>Bill To:</div>
                    <div style={{ fontWeight: 600 }}>{invoice.customerName}</div>
                    <div style={{ color: '#666', fontSize: 13 }}>{invoice.customerEmail}</div>
                    <div style={{ color: '#666', fontSize: 13 }}>{invoice.customerPhone}</div>
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, marginBottom: 6 }}>Invoice Details:</div>
                    <div style={{ fontSize: 13, color: '#444' }}>Order: <strong>{invoice.orderNumber}</strong></div>
                    <div style={{ fontSize: 13, color: '#444' }}>Date: {new Date(invoice.createdAt).toLocaleDateString('en-IN')}</div>
                    <div style={{ fontSize: 13, color: '#444' }}>Due: <strong>{invoice.dueDate}</strong></div>
                  </div>
                </div>

                <table>
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th>Qty</th>
                      <th style={{ textAlign: 'right' }}>Unit</th>
                      <th style={{ textAlign: 'right' }}>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoice.items?.map((item, i) => (
                      <tr key={i}>
                        <td>{item.name}</td>
                        <td>{item.qty}</td>
                        <td style={{ textAlign: 'right' }}>₹{item.price}</td>
                        <td style={{ textAlign: 'right' }}>₹{(item.qty * item.price).toLocaleString('en-IN')}</td>
                      </tr>
                    ))}
                    <tr className="total-row">
                      <td colSpan={3}>Subtotal</td>
                      <td style={{ textAlign: 'right' }}>₹{invoice.subtotal?.toLocaleString('en-IN')}</td>
                    </tr>
                    <tr className="total-row">
                      <td colSpan={3}>GST (18%)</td>
                      <td style={{ textAlign: 'right' }}>₹{invoice.tax?.toLocaleString('en-IN')}</td>
                    </tr>
                    <tr className="total-row" style={{ fontSize: 15 }}>
                      <td colSpan={3}><strong>GRAND TOTAL</strong></td>
                      <td style={{ textAlign: 'right' }}><strong>₹{invoice.total?.toLocaleString('en-IN')}</strong></td>
                    </tr>
                  </tbody>
                </table>
                <p style={{ marginTop: 20, fontSize: 12, color: '#888' }}>Payment due within 15 days of invoice date. Thank you for your business!</p>
              </div>
            </>
          )}
        </div>
        {invoice && (
          <div className="modal-footer" style={{ gap: 10 }}>
            <button className="btn btn-secondary" onClick={onClose}>Close</button>
            <button className="btn btn-secondary" onClick={printInvoice}>🖨️ Print / PDF</button>
            {!sent && (
              <button className="btn btn-primary" onClick={sendInvoice} disabled={sending}>
                {sending ? '⏳ Sending...' : '📤 Send via Zoho'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
