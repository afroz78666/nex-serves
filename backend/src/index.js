const express = require('express');
const http = require('http');
const cors = require('cors');
const path = require('path');
const cron = require('node-cron');
const { WebSocketServer } = require('ws');

const authRoutes = require('./routes/auth');
const orderRoutes = require('./routes/orders');
const invoiceRoutes = require('./routes/invoices');
const analyticsRoutes = require('./routes/analytics');
const menuRoutes = require('./routes/menu');
const restaurantRoutes = require('./routes/restaurants');
const { setWss, broadcast } = require('./services/notifier');
const db = require('./data/db');

const app = express();
const server = http.createServer(app);

// WebSocket Server
const wss = new WebSocketServer({ server });
setWss(wss);

wss.on('connection', (ws, req) => {
  console.log('WebSocket client connected');
  ws.send(JSON.stringify({ type: 'CONNECTED', message: 'OMS Live Feed Active' }));
  ws.on('close', () => console.log('WebSocket client disconnected'));
  ws.on('error', err => console.error('WS error:', err.message));
});

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000', 'http://localhost:4173'],
  credentials: true,
}));
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/restaurants', restaurantRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', time: new Date().toISOString(), ws: wss.clients.size + ' clients' });
});

// API Docs
app.get('/api/docs', (req, res) => {
  res.json({
    name: 'Catering OMS API',
    version: '1.0.0',
    endpoints: {
      auth: {
        'POST /api/auth/register': 'Register a new user',
        'POST /api/auth/login': 'Login and get JWT token',
        'GET /api/auth/me': 'Get current user (auth required)',
        'GET /api/auth/users': 'List all users (auth required)',
      },
      orders: {
        'GET /api/orders': 'List orders (filter: status, channel, search, from, to)',
        'GET /api/orders/:id': 'Get order by ID',
        'POST /api/orders': 'Create order',
        'PATCH /api/orders/:id': 'Update order',
        'PATCH /api/orders/:id/status': 'Update order status',
        'DELETE /api/orders/:id': 'Delete order (admin)',
        'GET /api/orders/:id/suggestions': 'Get repeat order suggestions',
        'POST /api/orders/webhook/whatsapp': 'WhatsApp webhook intake',
        'POST /api/orders/webhook/email': 'Email webhook intake',
        'POST /api/orders/webhook/phone': 'Phone/speech webhook intake',
      },
      invoices: {
        'GET /api/invoices': 'List invoices',
        'GET /api/invoices/order/:orderId': 'Get invoice by order ID',
        'POST /api/invoices/generate/:orderId': 'Generate invoice for order',
        'POST /api/invoices/:id/send': 'Send invoice via mock Zoho',
      },
      analytics: {
        'GET /api/analytics/summary': 'Overall summary stats',
        'GET /api/analytics/daily?days=7': 'Daily breakdown',
        'GET /api/analytics/channels': 'Channel breakdown',
        'GET /api/analytics/top-customers': 'Top customers by order count',
      },
      menu: {
        'GET /api/menu': 'List menu items',
        'POST /api/menu': 'Add menu item (admin)',
        'PATCH /api/menu/:id': 'Update menu item (admin)',
      },
    },
    websocket: {
      url: 'ws://localhost:4000',
      events: ['ORDER_CREATED', 'ORDER_UPDATED', 'ORDER_STATUS_CHANGED', 'ORDER_DELETED', 'ALERT'],
    },
  });
});

// Cron: Alert for unprocessed orders > 30 min
cron.schedule('*/5 * * * *', () => {
  const orders = db.getOrders();
  const cutoff = new Date(Date.now() - 30 * 60 * 1000);
  const stale = orders.filter(o => o.status === 'new' && new Date(o.createdAt) < cutoff);
  if (stale.length > 0) {
    broadcast({
      type: 'ALERT',
      message: `⚠️ ${stale.length} unprocessed order(s) waiting for over 30 minutes!`,
      orders: stale.map(o => ({ id: o.id, orderNumber: o.orderNumber, customerName: o.customerName })),
    });
    console.log(`[CRON] Alert: ${stale.length} stale orders`);
  }
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`\n🚀 Catering OMS Backend running on http://localhost:${PORT}`);
  console.log(`📡 WebSocket server on ws://localhost:${PORT}`);
  console.log(`📚 API Docs: http://localhost:${PORT}/api/docs\n`);
});
