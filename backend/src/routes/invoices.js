const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../data/db');
const { authMiddleware, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// GET /api/invoices
router.get('/', authMiddleware, (req, res) => {
  res.json(db.getInvoices());
});

// GET /api/invoices/:orderId
router.get('/order/:orderId', authMiddleware, (req, res) => {
  const invoice = db.getInvoiceByOrderId(req.params.orderId);
  if (!invoice) return res.status(404).json({ error: 'Invoice not found' });
  res.json(invoice);
});

// POST /api/invoices/generate/:orderId
router.post('/generate/:orderId', authMiddleware, (req, res) => {
  const order = db.getOrderById(req.params.orderId);
  if (!order) return res.status(404).json({ error: 'Order not found' });

  const existing = db.getInvoiceByOrderId(order.id);
  if (existing) return res.json(existing);

  const invoice = db.createInvoice({
    id: uuidv4(),
    invoiceNumber: `INV-${Date.now().toString().slice(-7)}`,
    orderId: order.id,
    orderNumber: order.orderNumber,
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    customerPhone: order.customerPhone,
    items: order.items,
    subtotal: order.subtotal,
    tax: order.tax,
    total: order.total,
    status: 'draft',
    zohoInvoiceId: null,
    dueDate: new Date(Date.now() + 86400000 * 15).toISOString().split('T')[0],
    createdAt: new Date().toISOString(),
  });

  // Update order to billed
  db.updateOrder(order.id, { status: 'billed' });

  res.status(201).json(invoice);
});

// POST /api/invoices/:id/send (mock Zoho send)
router.post('/:id/send', authMiddleware, (req, res) => {
  const invoices = db.getInvoices();
  const invoice = invoices.find(i => i.id === req.params.id);
  if (!invoice) return res.status(404).json({ error: 'Invoice not found' });

  // Simulate Zoho API call
  const zohoId = `ZHO-${Math.floor(100000 + Math.random() * 900000)}`;
  const updated = db.updateInvoice(req.params.id, {
    status: 'sent',
    zohoInvoiceId: zohoId,
    sentAt: new Date().toISOString(),
  });

  res.json({
    success: true,
    message: `Invoice sent via mock Zoho (ID: ${zohoId})`,
    invoice: updated,
  });
});

module.exports = router;
