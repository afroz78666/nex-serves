const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../data/db');
const { authMiddleware, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// GET /api/restaurants — list all (public, no auth)
router.get('/', (req, res) => {
  let restaurants = db.getRestaurants();
  const { search, cuisine, active } = req.query;

  if (search) {
    const s = search.toLowerCase();
    restaurants = restaurants.filter(r =>
      r.name.toLowerCase().includes(s) ||
      r.location.toLowerCase().includes(s) ||
      r.cuisine?.some(c => c.toLowerCase().includes(s))
    );
  }
  if (cuisine) {
    restaurants = restaurants.filter(r =>
      r.cuisine?.some(c => c.toLowerCase().includes(cuisine.toLowerCase()))
    );
  }
  if (active !== undefined) {
    restaurants = restaurants.filter(r => r.isActive === (active === 'true'));
  }

  // Return list without full menu for performance
  const list = restaurants.map(({ menu, ...r }) => ({
    ...r,
    menuCount: menu?.length || 0,
  }));

  res.json(list);
});

// GET /api/restaurants/:id — full restaurant with menu
router.get('/:id', (req, res) => {
  const restaurant = db.getRestaurantById(req.params.id)
    || db.getRestaurants().find(r => r.slug === req.params.id);
  if (!restaurant) return res.status(404).json({ error: 'Restaurant not found' });
  res.json(restaurant);
});

// GET /api/restaurants/:id/menu — just the menu
router.get('/:id/menu', (req, res) => {
  const restaurant = db.getRestaurantById(req.params.id)
    || db.getRestaurants().find(r => r.slug === req.params.id);
  if (!restaurant) return res.status(404).json({ error: 'Restaurant not found' });

  let menu = restaurant.menu || [];
  const { category, search, available } = req.query;

  if (category) menu = menu.filter(m => m.category?.toLowerCase() === category.toLowerCase());
  if (search) menu = menu.filter(m => m.name.toLowerCase().includes(search.toLowerCase()));
  if (available !== undefined) menu = menu.filter(m => m.available === (available === 'true'));

  res.json(menu);
});

// POST /api/restaurants — create (admin only)
router.post('/', authMiddleware, requireAdmin, (req, res) => {
  const { name, phone, email, location, website, cuisine, menu, description, openHours, priceRange, rating } = req.body;
  if (!name) return res.status(400).json({ error: 'Restaurant name is required' });

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const restaurant = db.createRestaurant({
    id: uuidv4(),
    slug,
    name,
    phone: phone || '',
    email: email || '',
    location: location || '',
    website: website || '',
    cuisine: cuisine || [],
    description: description || '',
    openHours: openHours || '',
    priceRange: priceRange || '₹₹',
    rating: rating || 0,
    isActive: true,
    menu: (menu || []).map(item => ({ id: uuidv4(), ...item, available: true })),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });
  res.status(201).json(restaurant);
});

// PATCH /api/restaurants/:id — update restaurant info (admin only)
router.patch('/:id', authMiddleware, requireAdmin, (req, res) => {
  const r = db.getRestaurantById(req.params.id);
  if (!r) return res.status(404).json({ error: 'Restaurant not found' });
  const updated = db.updateRestaurant(req.params.id, req.body);
  res.json(updated);
});

// POST /api/restaurants/:id/menu — add menu item (admin only)
router.post('/:id/menu', authMiddleware, requireAdmin, (req, res) => {
  const restaurant = db.getRestaurantById(req.params.id);
  if (!restaurant) return res.status(404).json({ error: 'Restaurant not found' });
  const { name, category, price, description } = req.body;
  if (!name || !price) return res.status(400).json({ error: 'Name and price required' });

  const newItem = { id: uuidv4(), name, category: category || 'Main Course', price: Number(price), description: description || '', available: true };
  const updatedMenu = [...(restaurant.menu || []), newItem];
  db.updateRestaurant(req.params.id, { menu: updatedMenu });
  res.status(201).json(newItem);
});

// PATCH /api/restaurants/:id/menu/:menuId — toggle availability / update item (admin)
router.patch('/:id/menu/:menuId', authMiddleware, requireAdmin, (req, res) => {
  const restaurant = db.getRestaurantById(req.params.id);
  if (!restaurant) return res.status(404).json({ error: 'Restaurant not found' });
  const menu = restaurant.menu || [];
  const idx = menu.findIndex(m => m.id === req.params.menuId);
  if (idx === -1) return res.status(404).json({ error: 'Menu item not found' });
  menu[idx] = { ...menu[idx], ...req.body };
  db.updateRestaurant(req.params.id, { menu });
  res.json(menu[idx]);
});

// DELETE /api/restaurants/:id — soft delete (admin)
router.delete('/:id', authMiddleware, requireAdmin, (req, res) => {
  const r = db.getRestaurantById(req.params.id);
  if (!r) return res.status(404).json({ error: 'Restaurant not found' });
  db.updateRestaurant(req.params.id, { isActive: false });
  res.json({ message: 'Restaurant deactivated' });
});

// GET /api/restaurants/stats/summary — public summary
router.get('/stats/summary', (req, res) => {
  const restaurants = db.getRestaurants();
  const active = restaurants.filter(r => r.isActive);
  const cuisines = [...new Set(active.flatMap(r => r.cuisine || []))];
  const totalItems = active.reduce((s, r) => s + (r.menu?.length || 0), 0);
  res.json({
    total: restaurants.length,
    active: active.length,
    totalMenuItems: totalItems,
    cuisines,
    locations: [...new Set(active.map(r => r.location.split(',')[1]?.trim() || r.location))],
  });
});

module.exports = router;
