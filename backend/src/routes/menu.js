const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../data/db');
const { authMiddleware, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/public', (req, res) => {
  res.json(db.getMenu().filter(m => m.available));
});

router.get('/', authMiddleware, (req, res) => {
  res.json(db.getMenu());
});

router.post('/', authMiddleware, requireAdmin, (req, res) => {
  const { name, category, price } = req.body;
  if (!name || !price) return res.status(400).json({ error: 'Name and price required' });
  const item = db.createMenuItem({ id: uuidv4(), name, category: category || 'Other', price: Number(price), available: true });
  res.status(201).json(item);
});

router.patch('/:id', authMiddleware, requireAdmin, (req, res) => {
  const item = db.updateMenuItem(req.params.id, req.body);
  if (!item) return res.status(404).json({ error: 'Item not found' });
  res.json(item);
});

module.exports = router;
