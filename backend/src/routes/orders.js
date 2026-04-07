const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../data/db');
const { authMiddleware, requireAdmin } = require('../middleware/auth');
const { broadcast } = require('../services/notifier');

const router = express.Router();

// GET /api/orders
router.get('/', authMiddleware, (req, res) => {
  let orders = db.getOrders();
  const { status, channel, search, from, to } = req.query;
  if (status) orders = orders.filter(o => o.status === status);
  if (channel) orders = orders.filter(o => o.channel === channel);
  if (search) {
    const s = search.toLowerCase();
    orders = orders.filter(o =>
      o.customerName.toLowerCase().includes(s) ||
      o.orderNumber.toLowerCase().includes(s) ||
      o.customerPhone.includes(s)
    );
  }
  if (from) orders = orders.filter(o => new Date(o.createdAt) >= new Date(from));
  if (to) orders = orders.filter(o => new Date(o.createdAt) <= new Date(to));
  orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json(orders);
});

// GET /api/orders/:id
router.get('/:id', authMiddleware, (req, res) => {
  const order = db.getOrderById(req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  res.json(order);
});

// POST /api/orders
router.post('/', authMiddleware, (req, res) => {
  const { customerName, customerPhone, customerEmail, channel, items, specialInstructions, eventDate, guestCount, notes, tableNumber } = req.body;
  if (!customerName || !items || items.length === 0) {
    return res.status(400).json({ error: 'Customer name and items required' });
  }
  if (!customerPhone && channel !== 'offline') {
    return res.status(400).json({ error: 'Customer Phone Number is required' });
  }
  const subtotal = items.reduce((s, i) => s + (i.qty * i.price), 0);
  const tax = Math.round(subtotal * 0.18);
  const total = subtotal + tax;
  const order = db.createOrder({
    id: uuidv4(),
    orderNumber: `ORD-${Date.now().toString().slice(-6)}`,
    customerName,
    customerPhone: customerPhone || '',
    customerEmail: customerEmail || '',
    channel: channel || 'web',
    tableNumber: tableNumber ? parseInt(tableNumber) : null,
    status: 'new',
    items,
    subtotal,
    tax,
    total,
    specialInstructions: specialInstructions || '',
    eventDate: eventDate || '',
    guestCount: guestCount || 0,
    notes: notes || '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    assignedTo: null,
  });
  broadcast({ type: 'ORDER_CREATED', order });
  res.status(201).json(order);
});

// PATCH /api/orders/:id
router.patch('/:id', authMiddleware, (req, res) => {
  const order = db.getOrderById(req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  const updated = db.updateOrder(req.params.id, req.body);
  broadcast({ type: 'ORDER_UPDATED', order: updated });
  res.json(updated);
});

// PATCH /api/orders/:id/status
router.patch('/:id/status', authMiddleware, (req, res) => {
  const { status } = req.body;
  const validStatuses = ['new', 'preparing', 'ready', 'delivered', 'billed'];
  if (!validStatuses.includes(status)) return res.status(400).json({ error: 'Invalid status' });
  const order = db.getOrderById(req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  const updated = db.updateOrder(req.params.id, { status });
  broadcast({ type: 'ORDER_STATUS_CHANGED', order: updated });
  res.json(updated);
});

// DELETE /api/orders/:id (admin only)
router.delete('/:id', authMiddleware, requireAdmin, (req, res) => {
  const order = db.getOrderById(req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  db.deleteOrder(req.params.id);
  broadcast({ type: 'ORDER_DELETED', orderId: req.params.id });
  res.json({ message: 'Order deleted' });
});

// GET /api/orders/:id/suggestions (smart repeat order)
router.get('/:id/suggestions', authMiddleware, (req, res) => {
  const order = db.getOrderById(req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  const previousOrders = db.getOrdersByCustomer(order.customerPhone)
    .filter(o => o.id !== order.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 3);
  res.json(previousOrders);
});

// POST /api/orders/webhook/whatsapp (mock WhatsApp intake)
router.post('/webhook/whatsapp', (req, res) => {
  const { from, message } = req.body;
  const parsed = parseChannelMessage(message, 'whatsapp', from);
  const order = db.createOrder(parsed);
  broadcast({ type: 'ORDER_CREATED', order });
  res.json({ success: true, order });
});

// POST /api/orders/webhook/email (mock Email intake)
router.post('/webhook/email', (req, res) => {
  const { from, subject, body } = req.body;
  const parsed = parseChannelMessage(body, 'email', from, subject);
  const order = db.createOrder(parsed);
  broadcast({ type: 'ORDER_CREATED', order });
  res.json({ success: true, order });
});

// POST /api/orders/webhook/phone (mock Phone/speech-to-text intake)
router.post('/webhook/phone', (req, res) => {
  const { transcript, callerPhone } = req.body;
  const parsed = parseChannelMessage(transcript, 'phone', callerPhone);
  const order = db.createOrder(parsed);
  broadcast({ type: 'ORDER_CREATED', order });
  res.json({ success: true, order });
});

// POST /api/orders/webhook/zomato (mock Zomato intake)
router.post('/webhook/zomato', (req, res) => {
  const { from, message } = req.body;
  const parsed = parseChannelMessage(message, 'zomato', from);
  const order = db.createOrder(parsed);
  broadcast({ type: 'ORDER_CREATED', order });
  res.json({ success: true, order });
});

// POST /api/orders/webhook/swiggy (mock Swiggy intake)
router.post('/webhook/swiggy', (req, res) => {
  const { from, message } = req.body;
  const parsed = parseChannelMessage(message, 'swiggy', from);
  const order = db.createOrder(parsed);
  broadcast({ type: 'ORDER_CREATED', order });
  res.json({ success: true, order });
});

function parseChannelMessage(text, channel, contactId, subject) {
  const menu = db.getMenu();
  const items = [];
  menu.forEach(item => {
    const pattern = new RegExp(`(\\d+)\\s*x?\\s*${item.name}`, 'i');
    const match = text?.match(pattern);
    if (match) {
      items.push({ menuItemId: item.id, name: item.name, qty: parseInt(match[1]), price: item.price });
    }
  });
  if (items.length === 0 && menu.length > 0) {
    items.push({ menuItemId: menu[0].id, name: menu[0].name, qty: 5, price: menu[0].price });
  }
  const subtotal = items.reduce((s, i) => s + i.qty * i.price, 0);
  const tax = Math.round(subtotal * 0.18);
  return {
    id: uuidv4(),
    orderNumber: `ORD-${Date.now().toString().slice(-6)}`,
    customerName: subject || `${channel.toUpperCase()} Customer`,
    customerPhone: channel === 'email' ? '' : (contactId || ''),
    customerEmail: channel === 'email' ? (contactId || '') : '',
    channel,
    status: 'new',
    items,
    subtotal,
    tax,
    total: subtotal + tax,
    specialInstructions: text?.substring(0, 200) || '',
    eventDate: '',
    guestCount: 0,
    notes: `Auto-parsed from ${channel}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    assignedTo: null,
  };
}

module.exports = router;
