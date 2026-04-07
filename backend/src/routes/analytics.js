const express = require('express');
const db = require('../data/db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// GET /api/analytics/summary
router.get('/summary', authMiddleware, (req, res) => {
  const orders = db.getOrders();
  const today = new Date().toISOString().split('T')[0];
  const todayOrders = orders.filter(o => o.createdAt.startsWith(today));

  const totalRevenue = orders.filter(o => o.status === 'billed').reduce((s, o) => s + o.total, 0);
  const todayRevenue = todayOrders.filter(o => o.status === 'billed').reduce((s, o) => s + o.total, 0);

  const byStatus = { new: 0, preparing: 0, ready: 0, delivered: 0, billed: 0 };
  orders.forEach(o => { if (byStatus[o.status] !== undefined) byStatus[o.status]++; });

  const byChannel = { phone: 0, whatsapp: 0, email: 0, web: 0, zomato: 0, swiggy: 0, offline: 0 };
  orders.forEach(o => { if (byChannel[o.channel] !== undefined) byChannel[o.channel]++; });

  res.json({
    totalOrders: orders.length,
    todayOrders: todayOrders.length,
    totalRevenue,
    todayRevenue,
    byStatus,
    byChannel,
    pendingOrders: byStatus.new + byStatus.preparing + byStatus.ready,
  });
});

// GET /api/analytics/daily?days=7
router.get('/daily', authMiddleware, (req, res) => {
  const days = parseInt(req.query.days) || 7;
  const orders = db.getOrders();
  const result = [];

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    const dayOrders = orders.filter(o => o.createdAt.startsWith(dateStr));
    result.push({
      date: dateStr,
      label: date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
      orders: dayOrders.length,
      revenue: dayOrders.filter(o => o.status === 'billed').reduce((s, o) => s + o.total, 0),
      phone: dayOrders.filter(o => o.channel === 'phone').length,
      whatsapp: dayOrders.filter(o => o.channel === 'whatsapp').length,
      email: dayOrders.filter(o => o.channel === 'email').length,
      web: dayOrders.filter(o => o.channel === 'web').length,
      zomato: dayOrders.filter(o => o.channel === 'zomato').length,
      swiggy: dayOrders.filter(o => o.channel === 'swiggy').length,
      offline: dayOrders.filter(o => o.channel === 'offline').length,
    });
  }

  res.json(result);
});

// GET /api/analytics/channels
router.get('/channels', authMiddleware, (req, res) => {
  const orders = db.getOrders();
  const channels = ['phone', 'whatsapp', 'email', 'web', 'zomato', 'swiggy', 'offline'];
  const result = channels.map(ch => ({
    channel: ch,
    count: orders.filter(o => o.channel === ch).length,
    revenue: orders.filter(o => o.channel === ch && o.status === 'billed').reduce((s, o) => s + o.total, 0),
  }));
  res.json(result);
});

// GET /api/analytics/top-customers
router.get('/top-customers', authMiddleware, (req, res) => {
  const orders = db.getOrders();
  const map = {};
  orders.forEach(o => {
    if (!map[o.customerPhone]) {
      map[o.customerPhone] = { name: o.customerName, phone: o.customerPhone, orders: 0, revenue: 0 };
    }
    map[o.customerPhone].orders++;
    if (o.status === 'billed') map[o.customerPhone].revenue += o.total;
  });
  const list = Object.values(map).sort((a, b) => b.orders - a.orders).slice(0, 10);
  res.json(list);
});

module.exports = router;
